import { ReportModel } from './report.model';

export class ReportService {
  public async generateReport(analysisData: any, format: 'json' | 'markdown' | 'pdf' = 'json', projectId?: string) {
    let content = '';

    if (format === 'markdown') {
      content = `# ProjectIQ Intelligence Report: ${analysisData.project?.title || 'Project Overview'}

## 1. Executive Summary
- **Domain**: ${analysisData.requirement?.detectedDomain || 'Web Development'}
- **Complexity**: ${analysisData.requirement?.projectComplexity || 'Intermediate'}
- **Estimated Timeline**: ${analysisData.planning?.estimatedWeeks || 8} Weeks
- **Estimated Monthly Cost**: $${analysisData.mlPredictions?.estimatedMonthlyCost || 45}
- **Overall Quality Score**: ${analysisData.evaluation?.overallScore || 80}/100
- **Resume Impact Score**: ${analysisData.evaluation?.resumeImpactScore || 85}/100

## 2. Recommended Technology Stack
${(analysisData.recommendations || []).map((r: any) => `- **${r.category}**: ${r.technology.name} (Match Score: ${r.score})`).join('\n')}

## 3. System Architecture
- **Pattern**: ${analysisData.architecture?.architecturalPattern || 'Modular Monolith'}
- **Frontend**: ${analysisData.architecture?.frontendArchitecture || 'React Client'}
- **Backend**: ${analysisData.architecture?.backendArchitecture || 'Express Node.js'}
- **Database**: ${analysisData.architecture?.databaseArchitecture || 'MongoDB'}

## 4. Key Strengths & Improvements
### Strengths
${(analysisData.evaluation?.strengths || []).map((s: string) => `- ${s}`).join('\n')}

### Areas for Improvement
${(analysisData.evaluation?.improvements || []).map((i: string) => `- ${i}`).join('\n')}
`;
    } else if (format === 'pdf') {
      // HTML format suitable for PDF conversion
      content = `<!DOCTYPE html><html><head><style>body{font-family:sans-serif;padding:20px;}h1{color:#1e293b;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left;}</style></head><body><h1>ProjectIQ Executive Report</h1><p>Title: ${analysisData.project?.title || 'Project'}</p></body></html>`;
    } else {
      content = JSON.stringify(analysisData, null, 2);
    }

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
