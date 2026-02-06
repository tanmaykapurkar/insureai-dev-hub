import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const supabase = createClient(
    'https://uzsfgnsawqwctrlmeknm.supabase.co',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV6c2ZnbnNhd3F3Y3RybG1la25tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk3NTQyODksImV4cCI6MjA4NTMzMDI4OX0.ep0qIX_s9eyYex27Cp4C8I46S5FAr-skRgaiUGQXXa8'
);

function extractTextFromHtml(html) {
    html = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
    html = html.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
    html = html.replace(/<[^>]+>/g, ' ');
    html = html.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
    html = html.replace(/\s+/g, ' ').trim();
    return html;
}

function filenameToTitle(filename) {
    return filename.replace(/\.html$/, '').replace(/\.csv$/, '').replace(/\s+[a-f0-9]{32}$/i, '').replace(/[-_]/g, ' ').trim();
}

function getDocType(filename) {
    const lower = filename.toLowerCase();
    if (lower.includes('current state')) return 'current_state';
    if (lower.includes('vision')) return 'vision';
    if (lower.includes('blueprint')) return 'blueprint';
    if (lower.includes('requirements')) return 'requirements';
    if (lower.includes('notes')) return 'notes';
    return 'other';
}

async function importData() {
    console.log('🚀 COMPLETE DATA IMPORT\n');

    // STEP 1: Clean up - delete all existing data
    console.log('🧹 Cleaning up existing data...');
    await supabase.from('project_documents').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('test_cases').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('chat_messages').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('chat_sessions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('projects').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('insureai_bible').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    console.log('  ✅ Cleaned all tables\n');

    // STEP 2: Create projects and get their IDs
    console.log('📁 Creating projects...');
    const projectConfigs = [
        {
            name: 'MyLifeInsurance',
            client_name: 'MyLifeInsurance',
            description: 'Life insurance chatbot for MyLifeInsurance.ie',
            insurance_types: ['life', 'mortgage_protection', 'income_protection', 'serious_illness'],
            channels: ['website', 'whatsapp', 'email'],
            status: 'active',
            folder: 'd:/100x Systems/Insure AI MyLifeInsurance'
        },
        {
            name: 'Easy Life Cover',
            client_name: 'Easy Life Cover',
            description: 'Life protection chatbot for EasyLifeCover.ie',
            insurance_types: ['life', 'mortgage_protection', 'income_protection', 'serious_illness', 'pensions'],
            channels: ['website', 'whatsapp', 'email'],
            status: 'active',
            folder: 'd:/100x Systems/InsureAI Easy Life Cover'
        },
        {
            name: 'MoneySave',
            client_name: 'MoneySave',
            description: 'Health insurance comparison chatbot',
            insurance_types: ['health'],
            channels: ['website', 'whatsapp', 'email'],
            status: 'active',
            folder: 'd:/100x Systems/InsureAI MoneySave'
        }
    ];

    const projectIds = {};

    for (const config of projectConfigs) {
        const { folder, ...projectData } = config;
        const { data, error } = await supabase.from('projects').insert([projectData]).select();

        if (error) {
            console.log(`  ❌ ${config.name}: ${error.message}`);
        } else {
            projectIds[config.name] = data[0].id;
            console.log(`  ✅ ${config.name} (ID: ${data[0].id})`);
        }
    }

    // STEP 3: Import project documents
    console.log('\n📄 Importing project documents...');

    for (const config of projectConfigs) {
        const projectId = projectIds[config.name];
        if (!projectId) continue;

        console.log(`\n  ${config.name}:`);

        try {
            const files = fs.readdirSync(config.folder);

            for (const file of files) {
                if (!file.endsWith('.html')) continue;

                const filePath = path.join(config.folder, file);
                const content = fs.readFileSync(filePath, 'utf-8');
                const text = extractTextFromHtml(content);
                const title = filenameToTitle(file);
                const docType = getDocType(file);

                const { error } = await supabase.from('project_documents').insert([{
                    project_id: projectId,
                    title: title,
                    doc_type: docType,
                    content: text.substring(0, 50000),
                    file_path: filePath
                }]);

                if (error) {
                    console.log(`    ❌ ${title}: ${error.message}`);
                } else {
                    console.log(`    ✅ ${title} (${docType})`);
                }
            }
        } catch (err) {
            console.log(`    ❌ Error reading folder: ${err.message}`);
        }
    }

    // STEP 4: Import InsureAI Bible (complete)
    console.log('\n📚 Importing InsureAI Bible...');
    const biblePath = 'd:/100x Systems/InsureAI Bible';
    let bibleCount = 0;

    async function processFolder(folderPath, section) {
        const items = fs.readdirSync(folderPath);

        for (const item of items) {
            const itemPath = path.join(folderPath, item);
            const stat = fs.statSync(itemPath);

            if (stat.isFile() && item.endsWith('.html')) {
                const content = fs.readFileSync(itemPath, 'utf-8');
                const text = extractTextFromHtml(content);
                const title = filenameToTitle(item);

                const { error } = await supabase.from('insureai_bible').insert([{
                    section: section,
                    title: title,
                    content: text.substring(0, 50000)
                }]);

                if (!error) {
                    bibleCount++;
                    console.log(`  ✅ [${section}] ${title.substring(0, 40)}...`);
                }
            } else if (stat.isDirectory()) {
                await processFolder(itemPath, item);
            }
        }
    }

    await processFolder(biblePath, 'core');

    // STEP 5: Verify
    console.log('\n🔍 VERIFICATION:');
    const { data: projects } = await supabase.from('projects').select('id, name');
    const { data: docs } = await supabase.from('project_documents').select('id');
    const { data: bible } = await supabase.from('insureai_bible').select('id');

    console.log(`  Projects: ${projects?.length || 0}`);
    projects?.forEach(p => console.log(`    - ${p.name}`));
    console.log(`  Project Documents: ${docs?.length || 0}`);
    console.log(`  InsureAI Bible Entries: ${bible?.length || 0}`);

    console.log('\n✨ IMPORT COMPLETE! Open http://localhost:5173');
}

importData().catch(console.error);
