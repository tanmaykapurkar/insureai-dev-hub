-- InsureAI Developer Hub Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    client_name TEXT,
    description TEXT,
    insurance_types TEXT[], -- ['life', 'health', 'motor', 'home', 'commercial']
    channels TEXT[], -- ['website', 'whatsapp', 'email']
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Project documents
CREATE TABLE IF NOT EXISTS project_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    doc_type TEXT, -- 'current_state', 'vision', 'blueprint', 'system_prompt', 'workflow'
    content TEXT NOT NULL,
    file_path TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Generated test cases
CREATE TABLE IF NOT EXISTS test_cases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    category TEXT, -- 'happy_path', 'edge_case', 'multi_turn', 'channel_specific'
    channel TEXT, -- 'website', 'whatsapp', 'email'
    title TEXT NOT NULL,
    description TEXT,
    user_message TEXT NOT NULL,
    expected_behavior TEXT,
    test_steps JSONB,
    priority TEXT DEFAULT 'medium', -- 'high', 'medium', 'low'
    status TEXT DEFAULT 'pending', -- 'pending', 'passed', 'failed'
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- InsureAI Bible (universal knowledge base)
CREATE TABLE IF NOT EXISTS insureai_bible (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    section TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chat sessions for developer Q&A
CREATE TABLE IF NOT EXISTS chat_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chat messages
CREATE TABLE IF NOT EXISTS chat_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE,
    role TEXT NOT NULL, -- 'user', 'assistant'
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_project_documents_project_id ON project_documents(project_id);
CREATE INDEX IF NOT EXISTS idx_test_cases_project_id ON test_cases(project_id);
CREATE INDEX IF NOT EXISTS idx_test_cases_category ON test_cases(category);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id ON chat_messages(session_id);

-- Sample InsureAI Bible entries
INSERT INTO insureai_bible (section, title, content) VALUES 
('overview', 'What is InsureAI', 'InsureAI is an AI-powered chatbot system for insurance brokers that automates lead capture, qualification, and conversion. It works across multiple channels (website, WhatsApp, email) to engage prospects 24/7, qualify leads with intelligent scoring, and hand off hot leads to brokers.'),
('architecture', 'Technology Stack', 'InsureAI is built on: n8n for workflow automation, Supabase (PostgreSQL) for data storage, OpenAI/Claude for AI conversations, and custom integrations for WhatsApp Business API and email.'),
('lead_management', 'Lead Scoring', 'Leads are scored 1-10 based on: renewal timing (+3 for 30 days), clear insurance need (+2), decision maker status (+2), budget confirmation (+2), and engagement quality (+1). HOT leads score 8-10, WARM 5-7, COLD 1-4.'),
('channels', 'Multi-Channel Support', 'InsureAI supports: Website chat widget (JavaScript embed), WhatsApp Business API (via webhook), Email parsing and response (IMAP/SMTP or provider APIs).'),
('conversation', 'Conversation Flow', 'The standard flow is: Greeting > Insurance Type > Current Situation > Renewal Date > Contact Info > Quote/Handoff. The bot should be conversational, not form-like.')
ON CONFLICT DO NOTHING;

-- RLS Policies (optional, enable if needed)
-- ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE project_documents ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE test_cases ENABLE ROW LEVEL SECURITY;
