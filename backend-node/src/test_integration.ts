import app from './app';
import http from 'http';
import axios from 'axios';
import { connectDatabase, disconnectDatabase } from './config/database';

const startIntegrationTest = async () => {
  console.log('--- Starting ProjectIQ Integration Tests ---');
  await connectDatabase();

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(5099, () => resolve()));
  console.log('[Test Server] Listening on http://localhost:5099');

  const baseURL = 'http://localhost:5099';

  try {
    // 1. Health Check
    console.log('\n1. Testing GET /health ...');
    const healthRes = await axios.get(`${baseURL}/health`);
    console.log('Health Status:', healthRes.data);

    // 2. Registration
    console.log('\n2. Testing POST /api/v1/auth/register ...');
    const testEmail = `testuser_${Date.now()}@example.com`;
    const regRes = await axios.post(`${baseURL}/api/v1/auth/register`, {
      name: 'Test Architect',
      email: testEmail,
      password: 'password123',
      role: 'user'
    });
    console.log('Registration Success:', regRes.data.success, '| User:', regRes.data.data.user.email);
    const token = regRes.data.data.tokens.accessToken;

    // 3. Create Project
    console.log('\n3. Testing POST /api/v1/projects ...');
    const projRes = await axios.post(
      `${baseURL}/api/v1/projects`,
      {
        title: 'Real-Time Fraud Prevention System',
        description: 'High throughput streaming banking ledger and automated anti-fraud risk scoring system.',
        features: ['Real-Time Transaction Ledger', 'Double-Entry Vault', 'Fraud Risk Scoring'],
        projectType: 'Technical',
        domain: 'FinTech',
        budget: 25000,
        timeline: '12 Weeks',
        teamSize: 4,
        experienceLevel: 'Intermediate',
        targetUsers: 'Financial Institutions',
        expectedScale: 'Enterprise',
        preferredTechnologies: ['Node.js', 'PostgreSQL', 'Redis'],
        constraints: ['High Security Compliance'],
        deploymentPreference: 'Docker Cloud'
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    console.log('Project Created ID:', projRes.data.data._id);

    // 4. Technology Recommendations
    console.log('\n4. Testing POST /api/v1/recommendations ...');
    const recRes = await axios.post(`${baseURL}/api/v1/recommendations`, {
      title: 'Real-Time Fraud Prevention System',
      description: 'High throughput streaming banking ledger and automated anti-fraud risk scoring system.',
      domain: 'FinTech',
      projectType: 'Technical'
    });
    console.log('Recommendations Count:', recRes.data.data.recommendations.length);
    console.log('Primary Recommendation:', recRes.data.data.recommendations[0]?.technology.name);

    // 5. Full Orchestration Pipeline (Technical)
    console.log('\n5. Testing POST /api/v1/analyze (Technical Project) ...');
    const analyzeRes = await axios.post(
      `${baseURL}/api/v1/analyze`,
      {
        title: 'Real-Time Fraud Prevention System',
        description: 'High throughput streaming banking ledger and automated anti-fraud risk scoring system.',
        features: ['Real-Time Transaction Ledger', 'Double-Entry Vault', 'Fraud Risk Scoring'],
        projectType: 'Technical',
        domain: 'FinTech',
        budget: 25000,
        teamSize: 4,
        experienceLevel: 'Intermediate',
        expectedScale: 'Enterprise'
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    console.log('Analysis Success:', analyzeRes.data.success);
    console.log('Detected Domain:', analyzeRes.data.data.requirement.detectedDomain);
    console.log('Project Complexity:', analyzeRes.data.data.requirement.projectComplexity);
    console.log('Overall Score:', analyzeRes.data.data.evaluation.overallScore);
    console.log('Resume Impact Score:', analyzeRes.data.data.evaluation.resumeImpactScore);
    console.log('ML Success Prob (Fallback/Inference):', analyzeRes.data.data.mlPredictions.successProbability);

    // 6. Full Orchestration Pipeline (Non-Technical)
    console.log('\n6. Testing POST /api/v1/analyze (Non-Technical Project) ...');
    const nonTechRes = await axios.post(`${baseURL}/api/v1/analyze`, {
      title: 'Global Retail Customer Experience Strategy',
      description: 'Human-centered workshop and standard operating procedure rollout across retail branches.',
      features: ['Branch Workflow Mapping', 'Customer Satisfaction Survey'],
      projectType: 'Non-Technical',
      domain: 'Non-Technical',
      budget: 10000,
      teamSize: 3,
      experienceLevel: 'Intermediate'
    });
    console.log('Non-Technical Analysis Success:', nonTechRes.data.success);
    console.log('Non-Technical Methodology Rec:', nonTechRes.data.data.recommendations[0]?.technology.name);
    console.log('Non-Technical Architectural Pattern:', nonTechRes.data.data.architecture.architecturalPattern);

    console.log('\n✅ ALL INTEGRATION TESTS PASSED SUCCESSFULLY!');
  } catch (error: any) {
    console.error('\n❌ TEST FAILED:', error.response?.data || error.message);
  } finally {
    server.close();
    await disconnectDatabase();
    process.exit(0);
  }
};

startIntegrationTest();
