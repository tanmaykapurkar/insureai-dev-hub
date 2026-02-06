import express from 'express';
import { generateCompletion, parseJsonResponse } from '../services/aiService.js';
import { buildProjectContext, getProjectSummary } from '../services/contextService.js';

const router = express.Router();

const ROADMAP_SYSTEM_PROMPT = `You are a senior technical project manager specializing in AI chatbot deployments for insurance companies.

Your task is to create a detailed implementation roadmap for an InsureAI project.

ALWAYS respond with valid JSON in this format:
{
  "roadmap": {
    "title": "Project Roadmap: [Project Name]",
    "totalDuration": "X weeks",
    "phases": [
      {
        "phase": 1,
        "name": "Phase Name",
        "duration": "X days/weeks",
        "description": "What this phase accomplishes",
        "tasks": [
          {
            "id": "T1.1",
            "title": "Task title",
            "description": "Task details",
            "priority": "high|medium|low",
            "estimatedHours": 4,
            "dependencies": [],
            "skills": ["n8n", "supabase", etc]
          }
        ],
        "deliverables": ["List of deliverables"],
        "milestones": ["Key milestones"]
      }
    ],
    "criticalPath": ["Phase names in critical order"],
    "risks": [
      {
        "risk": "Risk description",
        "mitigation": "How to mitigate",
        "impact": "high|medium|low"
      }
    ]
  }
}`;

// Generate roadmap for a project
router.post('/generate/:projectId', async (req, res) => {
    try {
        const context = await buildProjectContext(req.params.projectId);
        const project = await getProjectSummary(req.params.projectId);

        const userPrompt = `Create a detailed implementation roadmap for this InsureAI project.

PROJECT CONTEXT:
${context}

PROJECT DETAILS:
- Name: ${project?.name || 'InsureAI Deployment'}
- Client: ${project?.client_name || 'Insurance Broker'}
- Insurance Types: ${project?.insurance_types?.join(', ') || 'life, health'}
- Channels: ${project?.channels?.join(', ') || 'website, whatsapp'}

The roadmap should cover:
1. Foundation Setup (Database, n8n instance, credentials)
2. Core Chatbot Development (System prompt, conversation flow)
3. Channel Integration (Website widget, WhatsApp, Email)
4. Lead Management (Capture, scoring, CRM integration)
5. Testing & QA (Test cases, edge cases, UAT)
6. Deployment & Handover

Make the roadmap practical and actionable for a developer team.`;

        const response = await generateCompletion(ROADMAP_SYSTEM_PROMPT, userPrompt, {
            temperature: 0.7,
            maxTokens: 6000
        });

        const parsed = parseJsonResponse(response);
        res.json(parsed?.roadmap || { error: 'Failed to generate roadmap' });
    } catch (error) {
        console.error('Roadmap generation error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get quick start guide
router.get('/quickstart/:projectId', async (req, res) => {
    try {
        const project = await getProjectSummary(req.params.projectId);

        const quickStart = {
            title: `Quick Start: ${project?.name || 'InsureAI Project'}`,
            steps: [
                {
                    step: 1,
                    title: 'Set Up Database',
                    description: 'Create Supabase project and run the schema',
                    commands: [
                        'Create new Supabase project',
                        'Run database schema SQL',
                        'Copy API keys to .env'
                    ]
                },
                {
                    step: 2,
                    title: 'Configure n8n',
                    description: 'Set up n8n instance and credentials',
                    commands: [
                        'Install n8n locally or use cloud',
                        'Add Supabase credentials',
                        'Add OpenAI credentials',
                        'Add WhatsApp credentials (if needed)'
                    ]
                },
                {
                    step: 3,
                    title: 'Import Base Workflow',
                    description: 'Import the chatbot workflow template',
                    commands: [
                        'Import workflow JSON',
                        'Update webhook URLs',
                        'Test with sample message'
                    ]
                },
                {
                    step: 4,
                    title: 'Customize System Prompt',
                    description: 'Update the chatbot personality and rules',
                    commands: [
                        'Review client requirements',
                        'Update system prompt in workflow',
                        'Add client-specific knowledge'
                    ]
                },
                {
                    step: 5,
                    title: 'Test & Validate',
                    description: 'Run through test cases',
                    commands: [
                        'Generate test cases in Developer Hub',
                        'Run through happy path tests',
                        'Verify edge case handling'
                    ]
                }
            ]
        };

        res.json(quickStart);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
