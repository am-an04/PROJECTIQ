import type { RawProjectInput } from '../../core/preprocessing/preprocessing.types';
import type { buildWorkflow } from '../../core/workflow/workflow';

type Node = { id: string; label: string; detail: string; level: number };
type Edge = { from: string; to: string; label: string };
type Diagram = { title: string; nodes: Node[]; edges: Edge[] };
type Column = { name: string; type: string; key?: 'PK' | 'FK' | 'UK'; references?: string };
type Entity = { name: string; columns: Column[] };
type Stack = { client: string; api: string; db: string; cache?: string; tooling?: string; model?: string };
type Flow = ReturnType<typeof buildWorkflow>;
function chain(title: string, steps: [string, string][], verb: string): Diagram {
  const nodes = steps.map(([label, detail], i) => ({ id: 'step' + i, label, detail, level: i }));
  return {
    title,
    nodes,
    edges: nodes.slice(1).map((n, i) => ({ from: nodes[i].id, to: n.id, label: verb })),
  };
}
function contracts(entities: Entity[], document: boolean, title: string) {
  const schemas: Record<string, unknown> = {},
    paths: Record<string, Record<string, unknown>> = {};
  const endpoints: { method: string; path: string; desc: string; request?: string; response: string }[] = [];
  const ref = (name: string) => ({ $ref: '#/components/schemas/' + name });
  const content = (schema: unknown) => ({ 'application/json': { schema } });
  for (const entity of entities) {
    const name = entity.name;
    const fields = entity.columns.filter((c) => c.key !== 'PK');
    const properties = Object.fromEntries(
      entity.columns.map((c) => [
        c.name,
        {
          type: /^(integer|int)$/i.test(c.type)
            ? 'integer'
            : /^(number|real)$/i.test(c.type)
              ? 'number'
              : 'string',
          ...(c.key === 'PK' ? { readOnly: true } : {}),
          ...(c.references ? { description: 'References ' + c.references } : {}),
        },
      ]),
    );
    schemas[name] = { type: 'object', properties, required: entity.columns.map((c) => c.name) };
    schemas[name + '_input'] = {
      type: 'object',
      additionalProperties: false,
      properties: Object.fromEntries(fields.map((c) => [c.name, properties[c.name]])),
      required: fields.map((c) => c.name),
    };
    const base = '/api/v1/' + name;
    for (const [method, item, action] of [
      ['GET', false, 'List'],
      ['POST', false, 'Create'],
      ['GET', true, 'Read'],
      ['PUT', true, 'Replace'],
      ['DELETE', true, 'Delete'],
    ] as const) {
      const path = base + (item ? '/{id}' : '');
      const writes = method === 'POST' || method === 'PUT';
      const desc = action + ' ' + name.replace(/_/g, ' ') + (item ? ' by ID' : '');
      const code = method === 'POST' ? '201' : method === 'DELETE' ? '204' : '200';
      const response =
        method === 'DELETE'
          ? undefined
          : method === 'GET' && !item
            ? { type: 'array', items: ref(name) }
            : ref(name);
      endpoints.push({
        method,
        path,
        desc,
        request: writes ? fields.map((c) => c.name).join(', ') : undefined,
        response: code + ' ' + (response ? name + (action === 'List' ? '[]' : '') : 'No content'),
      });
      paths[path] ??= {};
      paths[path][method.toLowerCase()] = {
        summary: desc,
        operationId: action + '_' + name,
        ...(item
          ? {
              parameters: [
                { in: 'path', name: 'id', required: true, schema: { type: document ? 'string' : 'integer' } },
              ],
            }
          : {}),
        ...(writes ? { requestBody: { required: true, content: content(ref(name + '_input')) } } : {}),
        responses: {
          [code]: { description: desc, ...(response ? { content: content(response) } : {}) },
          '401': { description: 'Sign in required' },
          '403': { description: 'Access denied' },
          ...(item ? { '404': { description: 'Record not found' } } : {}),
          ...(writes ? { '400': { description: 'Invalid input' } } : {}),
        },
      };
    }
  }
  return {
    endpoints,
    openapi: {
      openapi: '3.0.3',
      info: { title: title || 'Project API', version: '1.0.0' },
      paths,
      security: [{ bearer: [] }],
      components: { schemas, securitySchemes: { bearer: { type: 'http', scheme: 'bearer' } } },
    },
  };
}

export function blueprint(input: RawProjectInput, flow: Flow, stack: Stack, domain: string) {
  const diagrams: Diagram[] = [];
  const entities: Entity[] = [];
  const folders: string[] = [];
  const document = /mongo/i.test(stack.db);
  const storage = document ? 'Collection' : 'Table';
  const deployment = input.deploymentPreference || 'Hosting to confirm';
  if (!flow.software) {
    const nodes = flow.stages.map((s) => ({
      id: String(s.phaseIndex),
      label: s.name,
      detail: s.owner,
      level: s.phaseIndex - 1,
    }));
    const edges = flow.stages.flatMap((s) =>
      s.dependsOn.map((id) => ({
        from: String(id),
        to: String(s.phaseIndex),
        label: flow.stages[id - 1].deliverable,
      })),
    );
    diagrams.push({ title: 'Workflow', nodes, edges });
    folders.push(...flow.stages.map((s) => s.phaseIndex + ' — ' + s.deliverable));
  } else {
    const text = [input.title, input.description, domain, ...(input.features || [])].join(' ');
    const id = document ? 'ObjectId' : 'INTEGER',
      pk = document ? '_id' : 'id';
    const er: Diagram = { title: 'Entity relationships', nodes: [], edges: [] };
    function add(name: string, fields: string[], parents: string[] = []) {
      if (entities.some((e) => e.name === name)) return;
      const columns: Column[] = [{ name: pk, type: id, key: 'PK' }];
      let level = 0;
      for (const parent of parents) {
        const node = er.nodes.find((n) => n.id === parent)!;
        level = Math.max(level, node.level + 1);
        const fk = parent.replace(/s$/, '') + '_id';
        columns.push({ name: fk, type: id, key: 'FK', references: parent + '.' + pk });
        er.edges.push({ from: parent, to: name, label: '1 → many' });
      }
      for (const field of fields) {
        const numeric = field.endsWith('_cents') || field === 'quantity';
        columns.push({
          name: field,
          type: numeric ? (document ? 'Int' : 'INTEGER') : document ? 'String' : 'TEXT',
          ...(field === 'email' ? { key: 'UK' as const } : {}),
        });
      }
      er.nodes.push({
        id: name,
        label: name,
        detail: columns
          .filter((c) => c.key)
          .map((c) => c.name)
          .join(' · '),
        level,
      });
      entities.push({ name, columns });
    }
    add('users', ['display_name', 'email']);
    if (/hospital|patient|healthcare|clinic|medical/i.test(text)) {
      add('patients', ['record_code'], ['users']);
      add('appointments', ['starts_at', 'status'], ['patients']);
      if (/record|history/i.test(text)) add('visits', ['visit_date', 'summary'], ['patients']);
    } else if (/booking|reservation|appointment/i.test(text)) {
      add('resources', ['name', 'location']);
      add('bookings', ['starts_at', 'status'], ['users', 'resources']);
    }
    if (/\b(e[- ]?commerce|orders?|shopping|shop|checkout|products?|inventory|restaurants?)\b/i.test(text)) {
      add('products', ['title', 'price_cents', 'quantity']);
      add('orders', ['status', 'created_at'], ['users']);
      add('order_items', ['quantity', 'unit_price_cents'], ['orders', 'products']);
      if (input.answers?.payments && input.answers.payments !== 'No payments')
        add('payments', ['provider_reference', 'amount_cents', 'status'], ['orders']);
      if (input.answers?.tracking && input.answers.tracking !== 'No tracking')
        add('delivery_events', ['status', 'occurred_at'], ['orders']);
    }
    if (/\b(education|courses?|student enrollment|learning management|enrollments?)\b/i.test(text)) {
      add('courses', ['title'], ['users']);
      add('enrollments', ['joined_at'], ['courses', 'users']);
    }
    if (/\b(tasks?|kanban|project management)\b/i.test(text)) {
      add('projects', ['name'], ['users']);
      add('tasks', ['title', 'status'], ['projects']);
    }
    if (/\b(messages?|messaging|chat|chatboard|chat room)\b/i.test(text)) add('messages', ['body', 'sent_at'], ['users']);
    if (flow.track === 'AI/ML') {
      add('datasets', ['source', 'version'], ['users']);
      add('model_runs', ['model_version', 'metric', 'result'], ['datasets']);
      add('predictions', ['result', 'created_at'], ['model_runs']);
    }
    if (entities.length === 1) {
      for (const f of (input.features || []).slice(0, 4)) {
        const slug = f
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_+|_+$/g, '')
          // Reserve the suffix used by request schemas.
          .slice(0, 35).replace(/_input$/, '_entry');
        if (slug) add('feature_' + slug, ['title', 'status'], ['users']);
      }
      if (entities.length === 1) add('items', ['title', 'status'], ['users']);
    }
    const system = chain(
      'System',
      [
        ['Client', stack.client],
        ['API', stack.api],
        ['Primary storage', stack.db],
      ],
      'requests',
    );
    system.edges[1].label='reads and writes';
    for (const [label, detail] of [
      ['Cache', stack.cache],
      ['Inference', stack.model],
      [
        'Event queue',
        input.expectedScale === 'Enterprise' && (input.teamSize || 0) >= 5 && flow.track === 'Software'
          ? 'Broker to confirm'
          : undefined,
      ],
    ]) {
      if (!detail || !label) continue;
      system.nodes.push({ id: label, label, detail, level: 2 });
      system.edges.push({ from: 'step1', to: label, label: 'uses' });
    }
    diagrams.push(system, er);
    const modules: Diagram = {
      title: 'Components',
      nodes: [
        { id: 'api', label: 'API handlers', detail: stack.api, level: 0 },
        { id: 'db', label: 'Data access', detail: stack.db, level: 2 },
      ],
      edges: [],
    };
    for (const e of entities) {
      modules.nodes.push({ id: e.name, label: e.name, detail: 'Service', level: 1 });
      modules.edges.push(
        { from: 'api', to: e.name, label: 'calls' },
        { from: e.name, to: 'db', label: 'queries' },
      );
    }
    diagrams.push(modules);
    const local =
      /offline|local/i.test(deployment) ||
      input.constraints?.some((c) => /offline.only|local.only|no internet/i.test(c));
    const target = local ? 'Local environment' : deployment;
    const deploy = chain(
      'Deployment',
      [
        ['Client runtime', stack.client],
        [local ? 'Local API' : 'Application host', target],
        [stack.tooling || 'Application runtime', stack.api],
        [/sqlite/i.test(stack.db) ? 'Persistent volume' : 'Database host', stack.db],
      ],
      'connects to',
    );
    for (const n of system.nodes.slice(3)) {
      deploy.nodes.push({ ...n, level: 3 });
      deploy.edges.push({ from: 'step2', to: n.id, label: 'uses' });
    }
    diagrams.push(deploy);
    if (flow.track === 'AI/ML')
      diagrams.push(
        chain(
          'Model lifecycle',
          flow.stages.map((s) => [s.name, s.deliverable]),
          'then',
        ),
      );
    const root = /spring/i.test(stack.api)
      ? 'server/src/main/java/'
      : /fastapi/i.test(stack.api)
        ? 'server/app/'
        : 'server/src/';
    if (stack.client !== 'API only' && stack.client !== 'External client')
      folders.push('client/src/', 'client/src/views/');
    folders.push(
      root + 'config/',
      root + 'middleware/',
      ...entities.map((e) => root + 'modules/' + e.name + '/'),
      document ? 'database/collections/' : 'database/migrations/',
      'tests/integration/',
      'docs/openapi.json',
    );
    if (flow.track === 'AI/ML')
      folders.push(
        'data/',
        'ml/preprocessing/',
        'ml/training/',
        'ml/validation/',
        'ml/artifacts/',
        'ml/inference/',
        'ml/monitoring/',
      );
    if (stack.tooling) folders.push('deploy/containers/');
  }
  const api = flow.software ? contracts(entities, document, input.title) : undefined;
  const markdown = [
    '## ' + (flow.software ? 'Architecture proposal' : 'Workflow diagram'),
    ...diagrams.map((g) =>
      [
        '### ' + g.title,
        ...g.nodes.map((n) => '- ' + n.label + ' · ' + n.detail),
        ...g.edges.map(
          (e) =>
            '- ' +
            g.nodes.find((n) => n.id === e.from)?.label +
            ' → ' +
            g.nodes.find((n) => n.id === e.to)?.label +
            ' (' +
            e.label +
            ')',
        ),
      ].join('\n'),
    ),
    ...(api
      ? [
          '### Proposed storage and API',
          ...entities.map(
            (t) =>
              '- ' +
              storage +
              ' ' +
              t.name +
              ' — ' +
              t.columns
                .map((c) => [c.name, c.type, c.key, c.references].filter(Boolean).join(' '))
                .join(', '),
          ),
          ...api.endpoints.map((e) => '- ' + e.method + ' ' + e.path + ' → ' + e.response),
          '### Suggested folders',
          ...folders.map((f) => '- ' + f),
        ]
      : []),
  ].join('\n\n');
  return {
    diagrams,
    entities,
    storage,
    folders,
    endpoints: api?.endpoints || [],
    openapi: api?.openapi,
    markdown,
  };
}
