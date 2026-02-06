import express from 'express';
import { supabase } from '../utils/supabase.js';
import { generateChatCompletion } from '../services/aiService.js';
import { buildProjectContext } from '../services/contextService.js';

const router = express.Router();

const DEVELOPER_CHAT_SYSTEM_PROMPT = `You are an expert AI assistant for InsureAI developers. You have complete knowledge of:

1. **InsureAI Platform**: The universal architecture, n8n workflows, Supabase integration, and all system components
2. **Insurance Domain**: Life, health, motor, home, commercial insurance - terminology, processes, regulations
3. **n8n Development**: Workflow creation, AI agents, webhooks, tool configuration, debugging
4. **Chatbot Development**: System prompts, conversation flows, edge case handling, testing strategies
5. **Project-Specific Context**: You have access to all documents for the selected project

Your role is to help developers:
- Understand the project requirements
- Debug issues with chatbots and workflows
- Suggest implementation approaches
- Answer questions about insurance domain
- Provide code examples and configurations

Be concise, technical, and practical. Include code snippets when helpful.
Use markdown formatting for clarity.`;

// Create new chat session
router.post('/session', async (req, res) => {
    try {
        const { project_id } = req.body;

        const { data, error } = await supabase
            .from('chat_sessions')
            .insert([{ project_id }])
            .select()
            .single();

        if (error) throw error;
        res.status(201).json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get chat history for a session
router.get('/session/:sessionId', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('chat_messages')
            .select('*')
            .eq('session_id', req.params.sessionId)
            .order('created_at', { ascending: true });

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Send message and get AI response
router.post('/message', async (req, res) => {
    try {
        const { session_id, project_id, message, history = [] } = req.body;

        // Save user message
        await supabase.from('chat_messages').insert([{
            session_id,
            role: 'user',
            content: message
        }]);

        // Build context
        const projectContext = await buildProjectContext(project_id);

        // Build full system prompt with context
        const fullSystemPrompt = `${DEVELOPER_CHAT_SYSTEM_PROMPT}

=== PROJECT KNOWLEDGE BASE ===
${projectContext}
=== END KNOWLEDGE BASE ===

Answer the developer's question using the above context. If the question is about something not in the context, use your general knowledge but indicate that.`;

        // Get AI response
        const aiResponse = await generateChatCompletion(
            fullSystemPrompt,
            [...history, { role: 'user', content: message }],
            { temperature: 0.7 }
        );

        // Save AI response
        const { data: savedMessage, error } = await supabase
            .from('chat_messages')
            .insert([{
                session_id,
                role: 'assistant',
                content: aiResponse
            }])
            .select()
            .single();

        if (error) throw error;

        res.json({
            message: aiResponse,
            saved: savedMessage
        });
    } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Quick question (no session, just context)
router.post('/quick', async (req, res) => {
    try {
        const { project_id, question } = req.body;

        const projectContext = await buildProjectContext(project_id);

        const fullSystemPrompt = `${DEVELOPER_CHAT_SYSTEM_PROMPT}

=== PROJECT KNOWLEDGE BASE ===
${projectContext}
=== END KNOWLEDGE BASE ===`;

        const aiResponse = await generateChatCompletion(
            fullSystemPrompt,
            [{ role: 'user', content: question }],
            { temperature: 0.7 }
        );

        res.json({ answer: aiResponse });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
