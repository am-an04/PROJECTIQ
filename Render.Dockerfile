FROM node:24-bookworm-slim AS frontend
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY src ./src
COPY public ./public
COPY index.html vite.config.ts postcss.config.js tailwind.config.js tsconfig*.json ./
RUN npm run build

FROM node:24-bookworm-slim AS api
WORKDIR /app
COPY backend-node/package*.json ./
RUN npm ci
COPY backend-node/tsconfig.json ./
COPY backend-node/src ./src
RUN npm run build && npm prune --omit=dev

FROM python:3.12-slim-bookworm
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends libgomp1 libstdc++6 ca-certificates && rm -rf /var/lib/apt/lists/*
COPY backend-python/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY --from=api /usr/local/bin/node /usr/local/bin/node
COPY --from=api /app/node_modules ./node_modules
COPY --from=api /app/dist ./dist
COPY --from=frontend /app/dist ./web
COPY backend-python/*.py ./ml/
COPY backend-python/models/bin ./ml/models/bin
COPY backend-python/models/phase12 ./ml/models/phase12
COPY scripts/render-start.sh ./
ENV NODE_ENV=production SERVE_WEB=true TRUST_PROXY_HOPS=1 ML_SERVICE_URL=http://127.0.0.1:8000 \
    PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 MKL_NUM_THREADS=1 \
    MALLOC_ARENA_MAX=2 JWT_EXPIRES_IN=1h
USER 10001:10001
RUN node --version && python -c "import uvicorn, sklearn, xgboost"
EXPOSE 10000
CMD ["bash","render-start.sh"]
