import { supabase } from '../utils/supabase.js';

/**
 * Build full context for AI from InsureAI Bible + Project Documents
 */
export async function buildProjectContext(projectId) {
    let context = '';

    // Get InsureAI Bible content
    const { data: bibleDocs, error: bibleError } = await supabase
        .from('insureai_bible')
        .select('section, title, content')
        .order('section');

    if (!bibleError && bibleDocs) {
        context += '=== INSUREAI BIBLE (Universal Knowledge Base) ===\n\n';
        for (const doc of bibleDocs) {
            context += `## ${doc.section}: ${doc.title}\n${doc.content}\n\n`;
        }
    }

    // Get project-specific documents
    if (projectId) {
        const { data: projectDocs, error: projectError } = await supabase
            .from('project_documents')
            .select('title, doc_type, content')
            .eq('project_id', projectId);

        if (!projectError && projectDocs) {
            context += '\n=== PROJECT-SPECIFIC DOCUMENTS ===\n\n';
            for (const doc of projectDocs) {
                context += `## ${doc.doc_type?.toUpperCase()}: ${doc.title}\n${doc.content}\n\n`;
            }
        }

        // Get project details
        const { data: project, error: projError } = await supabase
            .from('projects')
            .select('*')
            .eq('id', projectId)
            .single();

        if (!projError && project) {
            context += '\n=== PROJECT DETAILS ===\n';
            context += `Name: ${project.name}\n`;
            context += `Client: ${project.client_name}\n`;
            context += `Description: ${project.description}\n`;
            context += `Insurance Types: ${project.insurance_types?.join(', ')}\n`;
            context += `Channels: ${project.channels?.join(', ')}\n\n`;
        }
    }

    return context;
}

/**
 * Get summary of project for quick context
 */
export async function getProjectSummary(projectId) {
    const { data: project, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single();

    if (error) throw error;
    return project;
}

export default { buildProjectContext, getProjectSummary };
