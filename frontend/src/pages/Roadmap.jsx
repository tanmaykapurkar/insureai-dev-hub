import { useState } from 'react'
import { useProject } from '../App'
import {
  Map,
  Loader,
  CheckCircle,
  Clock,
  AlertTriangle,
  Download,
  RefreshCw
} from 'lucide-react'
import { API_BASE } from '../config/api'

export default function Roadmap() {
  const { selectedProject } = useProject()
  const [roadmap, setRoadmap] = useState(null)
  const [quickStart, setQuickStart] = useState(null)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('roadmap')

  const generateRoadmap = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/roadmap/generate/${selectedProject.id}`, {
        method: 'POST'
      })
      const data = await res.json()
      setRoadmap(data)
    } catch (error) {
      console.error('Failed to generate roadmap:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchQuickStart = async () => {
    try {
      const res = await fetch(`${API_BASE}/roadmap/quickstart/${selectedProject.id}`)
      const data = await res.json()
      setQuickStart(data)
    } catch (error) {
      console.error('Failed to fetch quick start:', error)
    }
  }

  const exportRoadmap = () => {
    const content = JSON.stringify(roadmap, null, 2)
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `roadmap-${selectedProject?.name || 'export'}.json`
    a.click()
  }

  if (!selectedProject) {
    return (
      <div className="empty-state">
        <Map />
        <h3>No Project Selected</h3>
        <p>Please select a project from the sidebar</p>
      </div>
    )
  }

  return (
    <div className="roadmap-page">
      <header className="page-header">
        <h1>Project Roadmap</h1>
        <p>Implementation phases and quick start guide for {selectedProject.name}</p>
      </header>

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: 24 }}>
        <button
          className={`tab ${activeTab === 'roadmap' ? 'active' : ''}`}
          onClick={() => setActiveTab('roadmap')}
        >
          Full Roadmap
        </button>
        <button
          className={`tab ${activeTab === 'quickstart' ? 'active' : ''}`}
          onClick={() => { setActiveTab('quickstart'); fetchQuickStart(); }}
        >
          Quick Start
        </button>
      </div>

      {activeTab === 'roadmap' && (
        <>
          {/* Generate Button */}
          {!roadmap && (
            <div className="card" style={{ textAlign: 'center', padding: 48 }}>
              <Map size={48} color="var(--accent)" style={{ marginBottom: 16 }} />
              <h2 style={{ marginBottom: 8 }}>Generate Implementation Roadmap</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
                AI will create a detailed phase-by-phase implementation plan based on your project context
              </p>
              <button className="btn btn-primary" onClick={generateRoadmap} disabled={loading}>
                {loading ? (
                  <><Loader size={18} className="spin" /> Generating Roadmap...</>
                ) : (
                  <><Map size={18} /> Generate Roadmap</>
                )}
              </button>
            </div>
          )}

          {/* Roadmap Display */}
          {roadmap && (
            <div className="roadmap-content">
              <div className="roadmap-header card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h2>{roadmap.title}</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>
                      Estimated Duration: {roadmap.totalDuration}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-secondary btn-sm" onClick={generateRoadmap}>
                      <RefreshCw size={16} /> Regenerate
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={exportRoadmap}>
                      <Download size={16} /> Export
                    </button>
                  </div>
                </div>
              </div>

              {/* Phases */}
              <div className="phases">
                {roadmap.phases?.map((phase, idx) => (
                  <div key={idx} className="phase-card card">
                    <div className="phase-header">
                      <div className="phase-number">Phase {phase.phase}</div>
                      <div className="phase-info">
                        <h3>{phase.name}</h3>
                        <span className="phase-duration">{phase.duration}</span>
                      </div>
                    </div>

                    <p className="phase-description">{phase.description}</p>

                    <div className="phase-tasks">
                      <h4>Tasks</h4>
                      <ul>
                        {phase.tasks?.map((task, tIdx) => (
                          <li key={tIdx} className="task-item">
                            <Clock size={14} />
                            <div>
                              <strong>{task.title}</strong>
                              <span className="task-meta">{task.estimatedHours}h • {task.priority}</span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {phase.deliverables && (
                      <div className="phase-deliverables">
                        <h4>Deliverables</h4>
                        <ul>
                          {phase.deliverables.map((d, dIdx) => (
                            <li key={dIdx}><CheckCircle size={14} /> {d}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Risks */}
              {roadmap.risks && roadmap.risks.length > 0 && (
                <div className="card risks-section">
                  <h3><AlertTriangle size={20} /> Risks & Mitigations</h3>
                  <div className="risks-list">
                    {roadmap.risks.map((risk, idx) => (
                      <div key={idx} className="risk-item">
                        <div className={`risk-impact badge badge-${risk.impact === 'high' ? 'error' : risk.impact === 'medium' ? 'warning' : 'success'}`}>
                          {risk.impact}
                        </div>
                        <div className="risk-content">
                          <strong>{risk.risk}</strong>
                          <p>{risk.mitigation}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {activeTab === 'quickstart' && (
        <div className="quickstart-content">
          {quickStart ? (
            <div className="card">
              <h2>{quickStart.title}</h2>
              <div className="quickstart-steps">
                {quickStart.steps?.map((step, idx) => (
                  <div key={idx} className="quickstart-step">
                    <div className="step-number">{step.step}</div>
                    <div className="step-content">
                      <h3>{step.title}</h3>
                      <p>{step.description}</p>
                      <ul>
                        {step.commands?.map((cmd, cIdx) => (
                          <li key={cIdx}><code>{cmd}</code></li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: 48 }}>
              <Loader className="spin" size={32} color="var(--accent)" />
              <p style={{ marginTop: 16 }}>Loading quick start guide...</p>
            </div>
          )}
        </div>
      )}

      <style>{`
        .tabs {
          display: flex;
          gap: 8px;
        }
        .tab {
          padding: 10px 20px;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 0.2s;
        }
        .tab:hover {
          background: var(--bg-hover);
        }
        .tab.active {
          background: var(--accent-subtle);
          border-color: var(--accent);
          color: var(--accent);
        }
        .spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .roadmap-header {
          margin-bottom: 24px;
        }
        .phases {
          display: flex;
          flex-direction: column;
          gap: 20px;
          margin-bottom: 24px;
        }
        .phase-card {
          position: relative;
        }
        .phase-header {
          display: flex;
          gap: 16px;
          align-items: flex-start;
          margin-bottom: 16px;
        }
        .phase-number {
          background: var(--accent);
          color: white;
          padding: 8px 14px;
          border-radius: var(--radius-sm);
          font-weight: 600;
          font-size: 13px;
        }
        .phase-info h3 {
          margin-bottom: 4px;
        }
        .phase-duration {
          font-size: 13px;
          color: var(--text-muted);
        }
        .phase-description {
          color: var(--text-secondary);
          margin-bottom: 20px;
        }
        .phase-tasks, .phase-deliverables {
          margin-bottom: 16px;
        }
        .phase-tasks h4, .phase-deliverables h4 {
          font-size: 13px;
          color: var(--text-muted);
          margin-bottom: 10px;
        }
        .phase-tasks ul, .phase-deliverables ul {
          list-style: none;
          padding: 0;
        }
        .task-item {
          display: flex;
          gap: 10px;
          padding: 10px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-sm);
          margin-bottom: 8px;
        }
        .task-item svg {
          margin-top: 2px;
          color: var(--text-muted);
        }
        .task-meta {
          display: block;
          font-size: 12px;
          color: var(--text-muted);
        }
        .phase-deliverables li {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 0;
          font-size: 14px;
        }
        .phase-deliverables svg {
          color: var(--success);
        }
        .risks-section {
          margin-top: 24px;
        }
        .risks-section h3 {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 16px;
          color: var(--warning);
        }
        .risks-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .risk-item {
          display: flex;
          gap: 12px;
          padding: 12px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-sm);
        }
        .risk-content p {
          color: var(--text-secondary);
          font-size: 13px;
          margin-top: 4px;
        }
        .quickstart-steps {
          display: flex;
          flex-direction: column;
          gap: 20px;
          margin-top: 24px;
        }
        .quickstart-step {
          display: flex;
          gap: 16px;
        }
        .step-number {
          width: 32px;
          height: 32px;
          background: var(--accent);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          flex-shrink: 0;
        }
        .step-content h3 {
          margin-bottom: 6px;
        }
        .step-content p {
          color: var(--text-secondary);
          font-size: 14px;
          margin-bottom: 12px;
        }
        .step-content ul {
          list-style: none;
          padding: 0;
        }
        .step-content li {
          padding: 6px 0;
        }
        .step-content code {
          background: var(--bg-tertiary);
          padding: 4px 10px;
          border-radius: 4px;
          font-size: 13px;
        }
      `}</style>
    </div>
  )
}
