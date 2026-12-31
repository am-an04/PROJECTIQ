import { ReportModel } from './report.model';

export class ReportService {
  public async generateReport(analysisData: any, format: 'json' | 'markdown' | 'pdf' = 'json', projectId?: string) {
    let content = '';

    if (format === 'markdown' && analysisData.workflow?.software === false) {
      content = analysisData.workflow.markdown;
    } else if (format === 'markdown') {
      content = `# ProjectIQ Intelligence Report: ${analysisData.project?.title || 'Project Overview'}

${analysisData.project?.assumed?.length?'Suggested fields to review — '+analysisData.project.assumed.join(', '):''}

## 1. Executive Summary
- **Domain**: ${analysisData.requirement?.detectedDomain ?? 'Unspecified'}
- **Complexity**: ${analysisData.requirement?.projectComplexity ?? 'Unspecified'}
- **Estimated Timeline**: ${analysisData.planning?.estimatedWeeks ?? 'Unavailable'} Weeks
- **Estimated Monthly Cost**: ${analysisData.mlPredictions?.isFallback || analysisData.mlPredictions?.estimatedMonthlyCost == null ? 'Unavailable' : '$' + analysisData.mlPredictions.estimatedMonthlyCost}
- **${analysisData.evaluation?.review?'Design coverage':'Overall Quality Score'}**: ${analysisData.evaluation?.overallScore ?? 'Unavailable'}/100
- **${analysisData.evaluation?.review?'Design evidence for portfolio':'Resume Impact Score'}**: ${analysisData.evaluation?.resumeImpactScore ?? 'Unavailable'}/100

### Confirmed requirements
- Success criterion — ${analysisData.requirement?.successCriteria || 'Unspecified'}
- Scope — ${analysisData.requirement?.functionalRequirements?.join(', ') || 'Unspecified'}
- Quality and constraints — ${analysisData.requirement?.nonFunctionalRequirements?.join(', ') || 'Unspecified'}

## 2. Recommended Technology Stack
${analysisData.explanation?.summary ?? ''}
${[...analysisData.explanation?.warnings||[],...analysisData.explanation?.exclusions||[]].map(s=>'- '+s).join('\n')}

${(analysisData.recommendations || []).map((r: any) => `- **${r.category}**: ${r.technology.name} (Match Score: ${r.score})`).join('\n')}

### Rationale and alternatives
${(analysisData.recommendations || []).map((r:any)=>[
  '#### '+r.technology.name, ...(r.reasons||[]), ...(r.compatibility||[]),
  ...(r.comparisons||[]).map((c:any)=>'- '+c.name+' (stack fit '+c.stackScore+'/100). '+c.reason+' '+c.tradeoff)
].join('\n')).join('\n\n')}

## 3. System Architecture
- **Pattern**: ${analysisData.architecture?.architecturalPattern ?? 'Unspecified'}
- **Frontend**: ${analysisData.architecture?.frontendArchitecture ?? 'Unspecified'}
- **Backend**: ${analysisData.architecture?.backendArchitecture ?? 'Unspecified'}
- **Database**: ${analysisData.architecture?.databaseArchitecture ?? 'Unspecified'}

## 4. Key Strengths & Improvements
### Strengths
${(analysisData.evaluation?.strengths || []).map((s: string) => `- ${s}`).join('\n')}

### Areas for Improvement
${(analysisData.evaluation?.improvements || []).map((i: string) => `- ${i}`).join('\n')}
`;
      if (analysisData.workflow?.markdown) content += '\n\n'+analysisData.workflow.markdown;
    } else if (format === 'pdf') {
      // HTML format suitable for PDF conversion
      content = `<!DOCTYPE html><html><head><style>body{font-family:sans-serif;padding:20px;}h1{color:#1e293b;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left;}</style></head><body><h1>ProjectIQ Executive Report</h1><p>Title: ${analysisData.project?.title || 'Project'}</p></body></html>`;
    } else {
      content = JSON.stringify(analysisData, null, 2);
    }

    if(format==='markdown' && analysisData.career?.markdown)content+='\n\n'+analysisData.career.markdown;
    const doc = await ReportModel.create({
      projectId: projectId || undefined,
      format,
      content,
      summary: {
        title: analysisData.project?.title,
        domain: analysisData.requirement?.detectedDomain,
        qualityScore: analysisData.evaluation?.overallScore
      }
    });

    return {
      reportId: doc._id,
      format,
      content,
      createdAt: doc.createdAt
    };
  }
}

export const reportService = new ReportService();
