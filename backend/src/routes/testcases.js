import express from 'express';
import { supabase } from '../utils/supabase.js';
import { generateTestCases, generateEdgeCases, generateHappyPathTests } from '../services/testGenerator.js';

const router = express.Router();

// Get all test cases for a project
router.get('/project/:projectId', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('test_cases')
            .select('*')
            .eq('project_id', req.params.projectId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Generate new test cases for a project
router.post('/generate/:projectId', async (req, res) => {
    try {
        const { type } = req.body; // 'all', 'edge_cases', 'happy_path'
        let testCases;

        if (type === 'edge_cases') {
            testCases = await generateEdgeCases(req.params.projectId);
        } else if (type === 'happy_path') {
            testCases = await generateHappyPathTests(req.params.projectId);
        } else {
            testCases = await generateTestCases(req.params.projectId);
        }

        // Save to database
        const testCasesToInsert = testCases.map(tc => ({
            project_id: req.params.projectId,
            category: tc.category,
            channel: tc.channel,
            title: tc.title,
            description: tc.description,
            user_message: tc.userInput,
            expected_behavior: tc.expectedBehavior,
            test_steps: tc.testSteps,
            priority: tc.priority
        }));

        const { data, error } = await supabase
            .from('test_cases')
            .insert(testCasesToInsert)
            .select();

        if (error) throw error;

        res.status(201).json({
            message: `Generated ${testCases.length} test cases`,
            testCases: data
        });
    } catch (error) {
        console.error('Test generation error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Update test case status
router.patch('/:id/status', async (req, res) => {
    try {
        const { status } = req.body; // 'pending', 'passed', 'failed'

        const { data, error } = await supabase
            .from('test_cases')
            .update({ status })
            .eq('id', req.params.id)
            .select()
            .single();

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete test case
router.delete('/:id', async (req, res) => {
    try {
        const { error } = await supabase
            .from('test_cases')
            .delete()
            .eq('id', req.params.id);

        if (error) throw error;
        res.json({ message: 'Test case deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete all test cases for a project
router.delete('/project/:projectId', async (req, res) => {
    try {
        const { error } = await supabase
            .from('test_cases')
            .delete()
            .eq('project_id', req.params.projectId);

        if (error) throw error;
        res.json({ message: 'All test cases deleted for project' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
