import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

/**
 * Generate a completion using GPT
 */
export async function generateCompletion(systemPrompt, userMessage, options = {}) {
    try {
        const model = options.model || process.env.OPENAI_MODEL || 'gpt-4o';

        // Build request - use max_completion_tokens for newer models
        const request = {
            model: model,
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userMessage }
            ],
            temperature: options.temperature || 0.7
        };

        // GPT-5.x uses max_completion_tokens, older models use max_tokens
        if (model.startsWith('gpt-5') || model.startsWith('o1') || model.startsWith('o3')) {
            request.max_completion_tokens = options.maxTokens || 16000;
        } else {
            request.max_tokens = options.maxTokens || 4000;
        }

        const response = await openai.chat.completions.create(request);
        return response.choices[0].message.content;
    } catch (error) {
        console.error('OpenAI API Error:', error.message);
        throw error;
    }
}

/**
 * Generate a chat completion with conversation history
 */
export async function generateChatCompletion(systemPrompt, messages, options = {}) {
    try {
        const model = options.model || process.env.OPENAI_MODEL || 'gpt-4o';

        const formattedMessages = [
            { role: 'system', content: systemPrompt },
            ...messages.map(m => ({ role: m.role, content: m.content }))
        ];

        const request = {
            model: model,
            messages: formattedMessages,
            temperature: options.temperature || 0.7
        };

        // GPT-5.x uses max_completion_tokens
        if (model.startsWith('gpt-5') || model.startsWith('o1') || model.startsWith('o3')) {
            request.max_completion_tokens = options.maxTokens || 16000;
        } else {
            request.max_tokens = options.maxTokens || 4000;
        }

        const response = await openai.chat.completions.create(request);
        return response.choices[0].message.content;
    } catch (error) {
        console.error('OpenAI API Error:', error.message);
        throw error;
    }
}

/**
 * Parse JSON from AI response
 */
export function parseJsonResponse(response) {
    try {
        // Try to extract JSON from markdown code blocks
        const jsonMatch = response.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[1].trim());
        }
        // Try direct parse
        return JSON.parse(response);
    } catch (error) {
        console.error('Failed to parse JSON response:', error);
        return null;
    }
}

export default { generateCompletion, generateChatCompletion, parseJsonResponse };
