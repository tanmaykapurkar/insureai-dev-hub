import { generateCompletion } from './aiService.js';
import { buildProjectContext, getProjectSummary } from './contextService.js';

const TEST_CASE_SYSTEM_PROMPT = `You are an expert QA engineer specializing in AI chatbot testing for insurance applications.
You have deep knowledge of:
- Insurance domain (life, health, motor, home, commercial)
- Chatbot conversation flows
- Edge cases and error handling
- Multi-channel testing (website, WhatsApp, email)

Your task is to generate comprehensive test cases for an InsureAI chatbot deployment.

You MUST respond with ONLY a valid JSON object (no markdown, no explanation text). Use this exact format:
{
  "testCases": [
    {
      "id": "TC-001",
      "category": "happy_path",
      "channel": "website",
      "title": "Short descriptive title",
      "description": "What this test verifies",
      "priority": "high",
      "userInput": "What the user says/types",
      "expectedBehavior": "What the chatbot should do",
      "testSteps": [
        {"step": 1, "action": "User action", "expected": "Expected result"}
      ]
    }
  ]
}

IMPORTANT: Return ONLY valid JSON. No additional text before or after.`;

/**
 * Parse JSON from AI response with multiple fallback strategies
 */
function parseAiJsonResponse(response) {
  if (!response) return null;

  // Strategy 1: Direct parse
  try {
    return JSON.parse(response);
  } catch (e) { }

  // Strategy 2: Extract from markdown code block
  const jsonBlockMatch = response.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonBlockMatch) {
    try {
      return JSON.parse(jsonBlockMatch[1].trim());
    } catch (e) { }
  }

  // Strategy 3: Find JSON object in response
  const jsonObjectMatch = response.match(/\{[\s\S]*\}/);
  if (jsonObjectMatch) {
    try {
      return JSON.parse(jsonObjectMatch[0]);
    } catch (e) { }
  }

  // Strategy 4: Find JSON array
  const jsonArrayMatch = response.match(/\[[\s\S]*\]/);
  if (jsonArrayMatch) {
    try {
      const arr = JSON.parse(jsonArrayMatch[0]);
      return { testCases: arr };
    } catch (e) { }
  }

  console.error('All JSON parsing strategies failed');
  return null;
}

/**
 * Generate test cases for a project
 */
export async function generateTestCases(projectId, options = {}) {
  console.log(`Generating test cases for project: ${projectId}`);

  const context = await buildProjectContext(projectId);
  const project = await getProjectSummary(projectId);

  if (!project) {
    throw new Error('Project not found');
  }

  const categories = options.categories || ['happy_path', 'edge_cases', 'multi_turn', 'channel_specific'];
  const channels = project?.channels || ['website', 'whatsapp', 'email'];
  const insuranceTypes = project?.insurance_types || ['life', 'health'];

  const userPrompt = `Based on the following project context, generate comprehensive test cases for this InsureAI chatbot.

PROJECT: ${project.name}
CLIENT: ${project.client_name}
DESCRIPTION: ${project.description}

PROJECT CONTEXT:
${context.substring(0, 15000)}

REQUIREMENTS:
- Generate exactly 30 test cases
- Include these categories: ${categories.join(', ')}
- Cover these channels: ${channels.join(', ')}
- Cover these insurance types: ${insuranceTypes.join(', ')}

EDGE CASES TO INCLUDE (generate at least 20):
1. Empty/blank messages
2. Very long messages (1000+ characters)
3. Only emojis
4. Special characters and symbols
5. SQL/script injection attempts
6. User changes topic mid-conversation
7. User provides info before being asked
8. Contradictory information
9. User asks to restart
10. User wants to speak to human
11. User expresses frustration/anger
12. Invalid phone/email formats
13. User refuses to provide required info
14. Off-topic questions (weather, sports)
15. Competitor product questions
16. Invalid insurance type requests
17. Unrealistic coverage amounts
18. Invalid date formats
19. Multi-policy requests
20. Claims inquiry during quote flow

Generate detailed test cases now. Return ONLY valid JSON.`;

  console.log('Calling AI for test case generation...');

  const response = await generateCompletion(TEST_CASE_SYSTEM_PROMPT, userPrompt, {
    temperature: 0.7,
    maxTokens: 16000
  });

  console.log('AI response received, parsing JSON...');

  const parsed = parseAiJsonResponse(response);

  if (!parsed || !parsed.testCases) {
    console.error('Failed to parse test cases from response');
    console.error('Response preview:', response?.substring(0, 500));
    throw new Error('Failed to parse test cases from AI response');
  }

  console.log(`Successfully parsed ${parsed.testCases.length} test cases`);
  return parsed.testCases;
}

/**
 * Generate edge cases only
 */
export async function generateEdgeCases(projectId) {
  return generateTestCases(projectId, { categories: ['edge_cases'] });
}

/**
 * Generate happy path tests only
 */
export async function generateHappyPathTests(projectId) {
  return generateTestCases(projectId, { categories: ['happy_path'] });
}

export default { generateTestCases, generateEdgeCases, generateHappyPathTests };
