import { useState, useEffect, createContext, useContext } from 'react'
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom'
import {
  LayoutDashboard,
  TestTube,
  MessageSquare,
  Map,
  FileText,
  FolderOpen,
  ChevronDown,
  Sparkles
} from 'lucide-react'
import Dashboard from './pages/Dashboard'
import TestCases from './pages/TestCases'
import Chat from './pages/Chat'
import Roadmap from './pages/Roadmap'
import Documents from './pages/Documents'
import { API_BASE } from './config/api'
import './App.css'

// Context for selected project
const ProjectContext = createContext()
export const useProject = () => useContext(ProjectContext)

function App() {
  const [projects, setProjects] = useState([])
  const [selectedProject, setSelectedProject] = useState(null)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      const res = await fetch(`${API_BASE}/projects`)
      const data = await res.json()
      setProjects(data)
      if (data.length > 0 && !selectedProject) {
        setSelectedProject(data[0])
      }
    } catch (error) {
      console.error('Failed to fetch projects:', error)
    } finally {
      setLoading(false)
    }
  }

  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/test-cases', icon: TestTube, label: 'Test Cases' },
    { path: '/chat', icon: MessageSquare, label: 'Dev Chat' },
    { path: '/roadmap', icon: Map, label: 'Roadmap' },
    { path: '/documents', icon: FileText, label: 'Documents' },
  ]

  return (
    <ProjectContext.Provider value={{ selectedProject, setSelectedProject, projects, fetchProjects }}>
      <Router>
        <div className="app">
          {/* Sidebar */}
          <aside className="sidebar">
            <div className="sidebar-header">
              <Sparkles className="logo-icon" />
              <h1>InsureAI Hub</h1>
            </div>

            {/* Project Selector */}
            <div className="project-selector">
              <button
                className="project-dropdown-btn"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <FolderOpen size={18} />
                <span>{selectedProject?.name || 'Select Project'}</span>
                <ChevronDown size={16} className={isDropdownOpen ? 'rotate' : ''} />
              </button>

              {isDropdownOpen && (
                <div className="project-dropdown">
                  {projects.map(project => (
                    <button
                      key={project.id}
                      className={`project-option ${selectedProject?.id === project.id ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedProject(project)
                        setIsDropdownOpen(false)
                      }}
                    >
                      {project.name}
                      <span className="project-client">{project.client_name}</span>
                    </button>
                  ))}
                  {projects.length === 0 && (
                    <p className="no-projects">No projects yet</p>
                  )}
                </div>
              )}
            </div>

            {/* Navigation */}
            <nav className="nav">
              {navItems.map(item => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>

            <div className="sidebar-footer">
              <p>Version 1.0.0</p>
            </div>
          </aside>

          {/* Main Content */}
          <main className="main-content">
            {loading ? (
              <div className="loading-screen">
                <Sparkles className="loading-icon" />
                <p>Loading InsureAI Hub...</p>
              </div>
            ) : (
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/test-cases" element={<TestCases />} />
                <Route path="/chat" element={<Chat />} />
                <Route path="/roadmap" element={<Roadmap />} />
                <Route path="/documents" element={<Documents />} />
              </Routes>
            )}
          </main>
        </div>
      </Router>
    </ProjectContext.Provider>
  )
}

export default App
