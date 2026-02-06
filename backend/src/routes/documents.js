import express from 'express';
import { supabase } from '../utils/supabase.js';

const router = express.Router();

// Get all documents for a project
router.get('/project/:projectId', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('project_documents')
            .select('*')
            .eq('project_id', req.params.projectId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get InsureAI Bible documents
router.get('/bible', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('insureai_bible')
            .select('*')
            .order('section', { ascending: true });

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get single document
router.get('/:id', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('project_documents')
            .select('*')
            .eq('id', req.params.id)
            .single();

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create document
router.post('/', async (req, res) => {
    try {
        const { project_id, title, doc_type, content, file_path } = req.body;

        const { data, error } = await supabase
            .from('project_documents')
            .insert([{ project_id, title, doc_type, content, file_path }])
            .select()
            .single();

        if (error) throw error;
        res.status(201).json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update document
router.put('/:id', async (req, res) => {
    try {
        const { title, doc_type, content } = req.body;

        const { data, error } = await supabase
            .from('project_documents')
            .update({ title, doc_type, content })
            .eq('id', req.params.id)
            .select()
            .single();

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete document
router.delete('/:id', async (req, res) => {
    try {
        const { error } = await supabase
            .from('project_documents')
            .delete()
            .eq('id', req.params.id);

        if (error) throw error;
        res.json({ message: 'Document deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
