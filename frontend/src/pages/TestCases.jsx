import { useState, useEffect } from 'react'
import { useProject } from '../App'
import {
    TestTube,
    Plus,
    Trash2,
    Filter,
    Download,
    CheckCircle,
    XCircle,
    Clock,
    Loader
} from 'lucide-react'
import { API_BASE } from '../config/api'

export default function TestCases() {
    const { selectedProject } = useProject()
    const [testCases, setTestCases] = useState([])
    const [loading, setLoading] = useState(false)
    const [generating, setGenerating] = useState(false)
    const [filter, setFilter] = useState('all')
    const [generationType, setGenerationType] = useState('all')

    useEffect(() => {
        if (selectedProject) {
            fetchTestCases()
        }
    }, [selectedProject])

    const fetchTestCases = async () => {
        setLoading(true)
        try {
            const res = await fetch(`${API_BASE}/testcases/project/${selectedProject.id}`)
            const data = await res.json()
            setTestCases(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error('Failed to fetch test cases:', error)
        } finally {
            setLoading(false)
        }
    }

    const generateTestCases = async () => {
        setGenerating(true)
        try {
            const res = await fetch(`${API_BASE}/testcases/generate/${selectedProject.id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: generationType })
            })
            const data = await res.json()
            if (data.testCases) {
                setTestCases(prev => [...data.testCases, ...prev])
            }
        } catch (error) {
            console.error('Failed to generate test cases:', error)
        } finally {
            setGenerating(false)
        }
    }

    const updateStatus = async (id, status) => {
        try {
            await fetch(`${API_BASE}/testcases/${id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            })
            setTestCases(prev => prev.map(tc =>
                tc.id === id ? { ...tc, status } : tc
            ))
        } catch (error) {
            console.error('Failed to update status:', error)
        }
    }

    const deleteTestCase = async (id) => {
        try {
            await fetch(`${API_BASE}/testcases/${id}`, { method: 'DELETE' })
            setTestCases(prev => prev.filter(tc => tc.id !== id))
        } catch (error) {
            console.error('Failed to delete test case:', error)
        }
    }

    const exportTestCases = () => {
        const dataStr = JSON.stringify(filteredCases, null, 2)
        const blob = new Blob([dataStr], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `test-cases-${selectedProject?.name || 'export'}.json`
        a.click()
    }

    const filteredCases = testCases.filter(tc => {
        if (filter === 'all') return true
        if (filter === 'edge_case' || filter === 'happy_path' || filter === 'multi_turn') {
            return tc.category === filter
        }
        return tc.status === filter
    })

    const statusIcon = (status) => {
        switch (status) {
            case 'passed': return <CheckCircle size={16} color="var(--success)" />
            case 'failed': return <XCircle size={16} color="var(--error)" />
            default: return <Clock size={16} color="var(--text-muted)" />
        }
    }

    if (!selectedProject) {
        return (
            <div className="empty-state">
                <TestTube />
                <h3>No Project Selected</h3>
                <p>Please select a project from the sidebar</p>
            </div>
        )
    }

    return (
        <div className="test-cases">
            <header className="page-header">
                <h1>Test Cases</h1>
                <p>Generate and manage comprehensive chatbot test cases</p>
            </header>

            {/* Actions Bar */}
            <div className="card" style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                    <select
                        value={generationType}
                        onChange={e => setGenerationType(e.target.value)}
                        style={{ width: 180 }}
                    >
                        <option value="all">All Test Types</option>
                        <option value="edge_cases">Edge Cases Only</option>
                        <option value="happy_path">Happy Path Only</option>
                    </select>

                    <button
                        className="btn btn-primary"
                        onClick={generateTestCases}
                        disabled={generating}
                    >
                        {generating ? (
                            <><Loader size={18} className="spin" /> Generating...</>
                        ) : (
                            <><Plus size={18} /> Generate Test Cases</>
                        )}
                    </button>

                    <div style={{ flex: 1 }} />

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Filter size={16} color="var(--text-muted)" />
                        <select value={filter} onChange={e => setFilter(e.target.value)} style={{ width: 150 }}>
                            <option value="all">All ({testCases.length})</option>
                            <option value="edge_case">Edge Cases</option>
                            <option value="happy_path">Happy Path</option>
                            <option value="multi_turn">Multi-Turn</option>
                            <option value="pending">Pending</option>
                            <option value="passed">Passed</option>
                            <option value="failed">Failed</option>
                        </select>
                    </div>

                    <button className="btn btn-secondary btn-sm" onClick={exportTestCases}>
                        <Download size={16} /> Export
                    </button>
                </div>
            </div>

            {/* Test Cases List */}
            {loading ? (
                <div className="loading-screen">
                    <Loader className="loading-icon spin" />
                    <p>Loading test cases...</p>
                </div>
            ) : filteredCases.length === 0 ? (
                <div className="card">
                    <div className="empty-state">
                        <TestTube />
                        <h3>No Test Cases Yet</h3>
                        <p>Click "Generate Test Cases" to create comprehensive tests for your chatbot</p>
                    </div>
                </div>
            ) : (
                <div className="test-cases-list">
                    {filteredCases.map(tc => (
                        <div key={tc.id} className="test-case-card">
                            <div className="test-case-header">
                                <div className="test-case-meta">
                                    <span className={`badge badge-${tc.category === 'edge_case' ? 'warning' : 'info'}`}>
                                        {tc.category?.replace('_', ' ')}
                                    </span>
                                    <span className="badge badge-info">{tc.channel}</span>
                                    <span className={`badge badge-${tc.priority === 'high' ? 'error' : tc.priority === 'medium' ? 'warning' : 'success'}`}>
                                        {tc.priority}
                                    </span>
                                </div>
                                <div className="test-case-actions">
                                    {statusIcon(tc.status)}
                                    <select
                                        value={tc.status}
                                        onChange={e => updateStatus(tc.id, e.target.value)}
                                        className="status-select"
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="passed">Passed</option>
                                        <option value="failed">Failed</option>
                                    </select>
                                    <button className="icon-btn" onClick={() => deleteTestCase(tc.id)}>
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>

                            <h3>{tc.title}</h3>
                            <p className="test-description">{tc.description}</p>

                            <div className="test-case-details">
                                <div className="test-detail">
                                    <span className="detail-label">User Input:</span>
                                    <span className="detail-value">{tc.user_message}</span>
                                </div>
                                <div className="test-detail">
                                    <span className="detail-label">Expected:</span>
                                    <span className="detail-value">{tc.expected_behavior}</span>
                                </div>
                            </div>

                            {tc.test_steps && tc.test_steps.length > 0 && (
                                <div className="test-steps">
                                    <span className="detail-label">Steps:</span>
                                    <ol>
                                        {tc.test_steps.map((step, idx) => (
                                            <li key={idx}>
                                                <strong>{step.action}</strong> → {step.expected}
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            <style>{`
        .test-cases-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .test-case-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 20px;
        }
        .test-case-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }
        .test-case-meta {
          display: flex;
          gap: 8px;
        }
        .test-case-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .test-case-card h3 {
          font-size: 16px;
          margin-bottom: 8px;
        }
        .test-description {
          color: var(--text-secondary);
          font-size: 14px;
          margin-bottom: 16px;
        }
        .test-case-details {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 12px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-sm);
        }
        .test-detail {
          display: flex;
          gap: 12px;
        }
        .detail-label {
          font-size: 12px;
          color: var(--text-muted);
          min-width: 80px;
        }
        .detail-value {
          font-size: 14px;
        }
        .test-steps {
          margin-top: 12px;
          padding: 12px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-sm);
        }
        .test-steps ol {
          margin-top: 8px;
          padding-left: 20px;
        }
        .test-steps li {
          margin-bottom: 4px;
          font-size: 13px;
        }
        .status-select {
          width: 100px;
          padding: 4px 8px;
          font-size: 12px;
        }
        .icon-btn {
          background: none;
          border: none;
          padding: 6px;
          cursor: pointer;
          color: var(--text-muted);
          border-radius: 4px;
        }
        .icon-btn:hover {
          background: var(--bg-hover);
          color: var(--error);
        }
        .spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    )
}
