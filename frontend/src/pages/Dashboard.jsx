import { useState, useEffect } from 'react'
import { useProject } from '../App'
import {
    TestTube,
    MessageSquare,
    Map,
    FileText,
    Plus,
    ArrowRight,
    AlertCircle
} from 'lucide-react'
import { API_BASE } from '../config/api'

export default function Dashboard() {
    const { selectedProject, projects, fetchProjects } = useProject()
    const [stats, setStats] = useState({ testCases: 0, documents: 0 })
    const [showNewProject, setShowNewProject] = useState(false)
    const [newProject, setNewProject] = useState({
        name: '',
        client_name: '',
        description: '',
        insurance_types: [],
        channels: []
    })
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        if (selectedProject) {
            fetchStats()
        }
    }, [selectedProject])

    const fetchStats = async () => {
        try {
            const [testRes, docRes] = await Promise.all([
                fetch(`${API_BASE}/testcases/project/${selectedProject.id}`),
                fetch(`${API_BASE}/documents/project/${selectedProject.id}`)
            ])
            const tests = await testRes.json()
            const docs = await docRes.json()
            setStats({
                testCases: Array.isArray(tests) ? tests.length : 0,
                documents: Array.isArray(docs) ? docs.length : 0
            })
        } catch (error) {
            console.error('Failed to fetch stats:', error)
        }
    }

    const createProject = async (e) => {
        e.preventDefault()
        setSaving(true)
        try {
            await fetch(`${API_BASE}/projects`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newProject)
            })
            fetchProjects()
            setShowNewProject(false)
            setNewProject({ name: '', client_name: '', description: '', insurance_types: [], channels: [] })
        } catch (error) {
            console.error('Failed to create project:', error)
        } finally {
            setSaving(false)
        }
    }

    const insuranceOptions = ['life', 'health', 'motor', 'home', 'commercial']
    const channelOptions = ['website', 'whatsapp', 'email']

    const toggleOption = (field, value) => {
        setNewProject(prev => ({
            ...prev,
            [field]: prev[field].includes(value)
                ? prev[field].filter(v => v !== value)
                : [...prev[field], value]
        }))
    }

    return (
        <div className="dashboard">
            <header className="page-header">
                <h1>Dashboard</h1>
                <p>Welcome to InsureAI Developer Hub</p>
            </header>

            {!selectedProject ? (
                <div className="card">
                    <div className="empty-state">
                        <AlertCircle />
                        <h3>No Project Selected</h3>
                        <p>Create a new project or select one from the sidebar to get started.</p>
                        <button className="btn btn-primary" onClick={() => setShowNewProject(true)}>
                            <Plus size={18} /> Create New Project
                        </button>
                    </div>
                </div>
            ) : (
                <>
                    {/* Project Info */}
                    <div className="card" style={{ marginBottom: 24 }}>
                        <div className="card-header">
                            <h2 className="card-title">{selectedProject.name}</h2>
                            <span className="badge badge-success">Active</span>
                        </div>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
                            {selectedProject.description || 'No description provided'}
                        </p>
                        <div style={{ display: 'flex', gap: 16 }}>
                            <div>
                                <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Client</span>
                                <p>{selectedProject.client_name || 'N/A'}</p>
                            </div>
                            <div>
                                <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Insurance Types</span>
                                <p>{selectedProject.insurance_types?.join(', ') || 'N/A'}</p>
                            </div>
                            <div>
                                <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Channels</span>
                                <p>{selectedProject.channels?.join(', ') || 'N/A'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-4" style={{ marginBottom: 24 }}>
                        <div className="stat-card">
                            <TestTube color="var(--accent)" />
                            <span className="stat-value">{stats.testCases}</span>
                            <span className="stat-label">Test Cases</span>
                        </div>
                        <div className="stat-card">
                            <FileText color="var(--success)" />
                            <span className="stat-value">{stats.documents}</span>
                            <span className="stat-label">Documents</span>
                        </div>
                        <div className="stat-card">
                            <MessageSquare color="var(--warning)" />
                            <span className="stat-value">Ready</span>
                            <span className="stat-label">Dev Chat</span>
                        </div>
                        <div className="stat-card">
                            <Map color="#a855f7" />
                            <span className="stat-value">Ready</span>
                            <span className="stat-label">Roadmap</span>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <h2 style={{ marginBottom: 16 }}>Quick Actions</h2>
                    <div className="grid grid-3">
                        <a href="/test-cases" className="card action-card">
                            <TestTube color="var(--accent)" size={24} />
                            <h3>Generate Test Cases</h3>
                            <p>Create 30+ edge cases and happy path tests</p>
                            <ArrowRight size={20} />
                        </a>
                        <a href="/chat" className="card action-card">
                            <MessageSquare color="var(--success)" size={24} />
                            <h3>Ask a Question</h3>
                            <p>Get help with implementation or debugging</p>
                            <ArrowRight size={20} />
                        </a>
                        <a href="/roadmap" className="card action-card">
                            <Map color="#a855f7" size={24} />
                            <h3>View Roadmap</h3>
                            <p>Generate implementation phases</p>
                            <ArrowRight size={20} />
                        </a>
                    </div>
                </>
            )}

            {/* New Project Modal */}
            {showNewProject && (
                <div className="modal-overlay" onClick={() => setShowNewProject(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <h2>Create New Project</h2>
                        <form onSubmit={createProject}>
                            <div className="form-group">
                                <label>Project Name *</label>
                                <input
                                    type="text"
                                    value={newProject.name}
                                    onChange={e => setNewProject(prev => ({ ...prev, name: e.target.value }))}
                                    placeholder="e.g., MyLifeInsurance Chatbot"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Client Name</label>
                                <input
                                    type="text"
                                    value={newProject.client_name}
                                    onChange={e => setNewProject(prev => ({ ...prev, client_name: e.target.value }))}
                                    placeholder="e.g., Easy Life Cover"
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    value={newProject.description}
                                    onChange={e => setNewProject(prev => ({ ...prev, description: e.target.value }))}
                                    placeholder="Brief description of the project..."
                                />
                            </div>
                            <div className="form-group">
                                <label>Insurance Types</label>
                                <div className="checkbox-group">
                                    {insuranceOptions.map(type => (
                                        <label key={type} className="checkbox-label">
                                            <input
                                                type="checkbox"
                                                checked={newProject.insurance_types.includes(type)}
                                                onChange={() => toggleOption('insurance_types', type)}
                                            />
                                            {type}
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Channels</label>
                                <div className="checkbox-group">
                                    {channelOptions.map(channel => (
                                        <label key={channel} className="checkbox-label">
                                            <input
                                                type="checkbox"
                                                checked={newProject.channels.includes(channel)}
                                                onChange={() => toggleOption('channels', channel)}
                                            />
                                            {channel}
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowNewProject(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>
                                    {saving ? 'Creating...' : 'Create Project'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
        .action-card {
          display: flex;
          flex-direction: column;
          gap: 12px;
          text-decoration: none;
          color: var(--text-primary);
          transition: transform 0.2s, border-color 0.2s;
        }
        .action-card:hover {
          transform: translateY(-2px);
          border-color: var(--accent);
        }
        .action-card h3 {
          font-size: 16px;
          font-weight: 600;
        }
        .action-card p {
          color: var(--text-secondary);
          font-size: 14px;
          flex: 1;
        }
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 200;
        }
        .modal {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 32px;
          width: 100%;
          max-width: 500px;
        }
        .modal h2 {
          margin-bottom: 24px;
        }
        .form-group {
          margin-bottom: 20px;
        }
        .form-group label {
          display: block;
          margin-bottom: 8px;
          font-size: 14px;
          color: var(--text-secondary);
        }
        .checkbox-group {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }
        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 14px;
          text-transform: capitalize;
          cursor: pointer;
        }
        .checkbox-label input {
          width: auto;
        }
        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 24px;
        }
      `}</style>
        </div>
    )
}
