import { useState, useEffect } from 'react'
import { useProject } from '../App'
import {
    FileText,
    Plus,
    Trash2,
    Edit2,
    Save,
    X,
    Book,
    File,
    FolderOpen
} from 'lucide-react'
import { API_BASE } from '../config/api'

export default function Documents() {
    const { selectedProject } = useProject()
    const [projectDocs, setProjectDocs] = useState([])
    const [bibleDocs, setBibleDocs] = useState([])
    const [selectedDoc, setSelectedDoc] = useState(null)
    const [showAddDoc, setShowAddDoc] = useState(false)
    const [editing, setEditing] = useState(false)
    const [newDoc, setNewDoc] = useState({ title: '', doc_type: 'current_state', content: '' })
    const [activeTab, setActiveTab] = useState('project')

    useEffect(() => {
        fetchBibleDocs()
        if (selectedProject) {
            fetchProjectDocs()
        }
    }, [selectedProject])

    const fetchProjectDocs = async () => {
        try {
            const res = await fetch(`${API_BASE}/documents/project/${selectedProject.id}`)
            const data = await res.json()
            setProjectDocs(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error('Failed to fetch project docs:', error)
        }
    }

    const fetchBibleDocs = async () => {
        try {
            const res = await fetch(`${API_BASE}/documents/bible`)
            const data = await res.json()
            setBibleDocs(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error('Failed to fetch bible docs:', error)
        }
    }

    const addDocument = async (e) => {
        e.preventDefault()
        try {
            await fetch(`${API_BASE}/documents`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...newDoc, project_id: selectedProject.id })
            })
            fetchProjectDocs()
            setShowAddDoc(false)
            setNewDoc({ title: '', doc_type: 'current_state', content: '' })
        } catch (error) {
            console.error('Failed to add document:', error)
        }
    }

    const updateDocument = async () => {
        try {
            await fetch(`${API_BASE}/documents/${selectedDoc.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: selectedDoc.title,
                    doc_type: selectedDoc.doc_type,
                    content: selectedDoc.content
                })
            })
            fetchProjectDocs()
            setEditing(false)
        } catch (error) {
            console.error('Failed to update document:', error)
        }
    }

    const deleteDocument = async (id) => {
        if (!confirm('Delete this document?')) return
        try {
            await fetch(`${API_BASE}/documents/${id}`, { method: 'DELETE' })
            fetchProjectDocs()
            if (selectedDoc?.id === id) setSelectedDoc(null)
        } catch (error) {
            console.error('Failed to delete document:', error)
        }
    }

    const docTypes = [
        { value: 'current_state', label: 'Current State Analysis' },
        { value: 'vision', label: 'Vision Document' },
        { value: 'blueprint', label: 'Blueprint' },
        { value: 'system_prompt', label: 'System Prompt' },
        { value: 'workflow', label: 'Workflow Config' },
        { value: 'other', label: 'Other' }
    ]

    const getDocTypeLabel = (type) => docTypes.find(t => t.value === type)?.label || type

    if (!selectedProject) {
        return (
            <div className="empty-state">
                <FileText />
                <h3>No Project Selected</h3>
                <p>Please select a project from the sidebar</p>
            </div>
        )
    }

    return (
        <div className="documents-page">
            <header className="page-header">
                <h1>Documents</h1>
                <p>Project documentation and InsureAI Bible</p>
            </header>

            <div className="documents-layout">
                {/* Sidebar */}
                <div className="docs-sidebar">
                    {/* Tabs */}
                    <div className="docs-tabs">
                        <button
                            className={`docs-tab ${activeTab === 'project' ? 'active' : ''}`}
                            onClick={() => setActiveTab('project')}
                        >
                            <FolderOpen size={16} /> Project
                        </button>
                        <button
                            className={`docs-tab ${activeTab === 'bible' ? 'active' : ''}`}
                            onClick={() => setActiveTab('bible')}
                        >
                            <Book size={16} /> Bible
                        </button>
                    </div>

                    {/* Document List */}
                    <div className="docs-list">
                        {activeTab === 'project' && (
                            <>
                                <button className="add-doc-btn" onClick={() => setShowAddDoc(true)}>
                                    <Plus size={16} /> Add Document
                                </button>
                                {projectDocs.length === 0 ? (
                                    <p className="no-docs">No documents yet</p>
                                ) : (
                                    projectDocs.map(doc => (
                                        <div
                                            key={doc.id}
                                            className={`doc-item ${selectedDoc?.id === doc.id ? 'active' : ''}`}
                                            onClick={() => { setSelectedDoc(doc); setEditing(false); }}
                                        >
                                            <File size={16} />
                                            <div className="doc-item-info">
                                                <span className="doc-title">{doc.title}</span>
                                                <span className="doc-type">{getDocTypeLabel(doc.doc_type)}</span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </>
                        )}

                        {activeTab === 'bible' && (
                            bibleDocs.map(doc => (
                                <div
                                    key={doc.id}
                                    className={`doc-item ${selectedDoc?.id === doc.id ? 'active' : ''}`}
                                    onClick={() => { setSelectedDoc(doc); setEditing(false); }}
                                >
                                    <Book size={16} />
                                    <div className="doc-item-info">
                                        <span className="doc-title">{doc.title}</span>
                                        <span className="doc-type">{doc.section}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Content Viewer */}
                <div className="docs-content">
                    {!selectedDoc ? (
                        <div className="empty-state">
                            <FileText size={48} />
                            <h3>Select a Document</h3>
                            <p>Choose a document from the sidebar to view its contents</p>
                        </div>
                    ) : (
                        <div className="doc-viewer">
                            <div className="doc-header">
                                {editing ? (
                                    <input
                                        type="text"
                                        value={selectedDoc.title}
                                        onChange={e => setSelectedDoc(prev => ({ ...prev, title: e.target.value }))}
                                        className="doc-title-input"
                                    />
                                ) : (
                                    <h2>{selectedDoc.title}</h2>
                                )}

                                <div className="doc-actions">
                                    {activeTab === 'project' && (
                                        <>
                                            {editing ? (
                                                <>
                                                    <button className="btn btn-primary btn-sm" onClick={updateDocument}>
                                                        <Save size={16} /> Save
                                                    </button>
                                                    <button className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>
                                                        <X size={16} /> Cancel
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
                                                        <Edit2 size={16} /> Edit
                                                    </button>
                                                    <button
                                                        className="btn btn-secondary btn-sm"
                                                        onClick={() => deleteDocument(selectedDoc.id)}
                                                        style={{ color: 'var(--error)' }}
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>

                            <div className="doc-meta">
                                <span className="badge badge-info">
                                    {getDocTypeLabel(selectedDoc.doc_type || selectedDoc.section)}
                                </span>
                            </div>

                            {editing ? (
                                <textarea
                                    value={selectedDoc.content}
                                    onChange={e => setSelectedDoc(prev => ({ ...prev, content: e.target.value }))}
                                    className="doc-content-editor"
                                />
                            ) : (
                                <div className="doc-content">
                                    {selectedDoc.content}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Add Document Modal */}
            {showAddDoc && (
                <div className="modal-overlay" onClick={() => setShowAddDoc(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <h2>Add Document</h2>
                        <form onSubmit={addDocument}>
                            <div className="form-group">
                                <label>Title</label>
                                <input
                                    type="text"
                                    value={newDoc.title}
                                    onChange={e => setNewDoc(prev => ({ ...prev, title: e.target.value }))}
                                    placeholder="Document title"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Type</label>
                                <select
                                    value={newDoc.doc_type}
                                    onChange={e => setNewDoc(prev => ({ ...prev, doc_type: e.target.value }))}
                                >
                                    {docTypes.map(t => (
                                        <option key={t.value} value={t.value}>{t.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Content</label>
                                <textarea
                                    value={newDoc.content}
                                    onChange={e => setNewDoc(prev => ({ ...prev, content: e.target.value }))}
                                    placeholder="Paste document content here..."
                                    style={{ minHeight: 200 }}
                                    required
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowAddDoc(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Add Document
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
        .documents-layout {
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 24px;
          height: calc(100vh - 180px);
        }
        .docs-sidebar {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .docs-tabs {
          display: flex;
          border-bottom: 1px solid var(--border);
        }
        .docs-tab {
          flex: 1;
          padding: 12px;
          background: none;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 13px;
          transition: all 0.2s;
        }
        .docs-tab:hover {
          background: var(--bg-hover);
        }
        .docs-tab.active {
          color: var(--accent);
          background: var(--accent-subtle);
        }
        .docs-list {
          flex: 1;
          overflow-y: auto;
          padding: 12px;
        }
        .add-doc-btn {
          width: 100%;
          padding: 10px;
          background: var(--bg-tertiary);
          border: 1px dashed var(--border);
          border-radius: var(--radius-sm);
          color: var(--text-secondary);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 13px;
          margin-bottom: 12px;
          transition: all 0.2s;
        }
        .add-doc-btn:hover {
          border-color: var(--accent);
          color: var(--accent);
        }
        .no-docs {
          text-align: center;
          color: var(--text-muted);
          padding: 20px;
          font-size: 13px;
        }
        .doc-item {
          display: flex;
          gap: 10px;
          padding: 10px;
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: background 0.2s;
          margin-bottom: 4px;
        }
        .doc-item:hover {
          background: var(--bg-hover);
        }
        .doc-item.active {
          background: var(--accent-subtle);
        }
        .doc-item svg {
          color: var(--text-muted);
          flex-shrink: 0;
          margin-top: 2px;
        }
        .doc-item-info {
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .doc-title {
          font-size: 13px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .doc-type {
          font-size: 11px;
          color: var(--text-muted);
        }
        .docs-content {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .doc-viewer {
          display: flex;
          flex-direction: column;
          height: 100%;
        }
        .doc-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-bottom: 1px solid var(--border);
        }
        .doc-header h2 {
          font-size: 18px;
        }
        .doc-title-input {
          font-size: 18px;
          font-weight: 600;
          background: var(--bg-tertiary);
          flex: 1;
          margin-right: 16px;
        }
        .doc-actions {
          display: flex;
          gap: 8px;
        }
        .doc-meta {
          padding: 12px 20px;
          border-bottom: 1px solid var(--border);
        }
        .doc-content {
          flex: 1;
          padding: 20px;
          overflow-y: auto;
          white-space: pre-wrap;
          font-size: 14px;
          line-height: 1.7;
        }
        .doc-content-editor {
          flex: 1;
          margin: 20px;
          padding: 16px;
          min-height: 400px;
          font-family: monospace;
          font-size: 13px;
          line-height: 1.6;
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
          max-width: 600px;
          max-height: 80vh;
          overflow-y: auto;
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
