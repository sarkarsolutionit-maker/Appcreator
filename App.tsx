import React, { useState, useEffect, useCallback } from 'react';
import { Plus, ShieldCheck, Download, Menu, Trash2, FolderOpen, Box, X, UploadCloud, ChevronRight, Menu as MenuIcon } from 'lucide-react';
import { Project, ProjectMeta, ViewMode } from './types';
import { StorageService } from './services/storage';
import { ZipService } from './services/zipService';
import { Editor } from './components/Editor';
import { AssetsManager } from './components/AssetsManager';

export default function App() {
  const [projects, setProjects] = useState<ProjectMeta[]>([]);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('editor');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Load initial projects list
  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    const metas = await StorageService.getAllProjects();
    setProjects(metas);
    if (metas.length > 0 && !currentProject) {
      loadProject(metas[0].id);
    }
  };

  const loadProject = async (id: string) => {
    const proj = await StorageService.getProject(id);
    if (proj) {
      setCurrentProject(proj);
      setViewMode('editor');
      if (window.innerWidth < 768) {
          setIsSidebarOpen(false);
      }
    }
  };

  const handleAddProject = async () => {
    if (!newProjectName.trim()) return;
    const newProj = await StorageService.createProject(newProjectName);
    setProjects(prev => [{ id: newProj.id, name: newProj.name, updatedAt: newProj.updatedAt }, ...prev]);
    setCurrentProject(newProj);
    setShowAddModal(false);
    setNewProjectName('');
  };

  const handleSaveHtml = useCallback(async (html: string) => {
    if (!currentProject) return;
    const updated = { ...currentProject, html };
    setCurrentProject(updated); // Optimistic update
    await StorageService.updateProject(updated);
  }, [currentProject]);

  const handleFileUpload = async (file: File, type: 'firebase' | 'admob') => {
    if (!currentProject) return;
    const updated = await StorageService.addFileToProject(currentProject.id, file, type);
    if (updated) setCurrentProject(updated);
  };

  const handleFileDelete = async (fileId: string) => {
    if (!currentProject) return;
    const updated = await StorageService.removeFileFromProject(currentProject.id, fileId);
    if (updated) setCurrentProject(updated);
  };

  const handleDeleteProject = async () => {
    if (!currentProject || !window.confirm(`Are you sure you want to delete "${currentProject.name}"?`)) return;
    await StorageService.deleteProject(currentProject.id);
    const remaining = projects.filter(p => p.id !== currentProject.id);
    setProjects(remaining);
    setCurrentProject(null);
    setIsMenuOpen(false);
    if (remaining.length > 0) loadProject(remaining[0].id);
  };

  const handleExportZip = async () => {
    if (!currentProject) return;
    await ZipService.exportProject(currentProject);
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 font-sans selection:bg-brand-500/30">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-30 w-72 bg-slate-900 border-r border-slate-800 transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static shrink-0 flex flex-col`}>
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2 text-brand-400">
                <ShieldCheck className="w-6 h-6" />
                <span className="font-bold text-lg tracking-tight text-white">CodeFortress</span>
            </div>
            {/* Mobile close sidebar */}
            <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-slate-400">
                <X size={20} />
            </button>
        </div>

        <div className="p-4">
            <button 
                onClick={() => setShowAddModal(true)}
                className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-500 text-white py-2.5 px-4 rounded-lg font-medium transition-colors shadow-lg shadow-brand-900/20"
            >
                <Plus size={18} />
                <span>Add Protect</span> {/* Per prompt requirement */}
            </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mb-2">My Projects</div>
            {projects.length === 0 ? (
                <div className="text-center py-10 px-4 text-slate-600 text-sm">
                    No projects yet. Click "Add Protect" to start.
                </div>
            ) : (
                <ul className="space-y-1">
                    {projects.map(p => (
                        <li key={p.id}>
                            <button
                                onClick={() => loadProject(p.id)}
                                className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${currentProject?.id === p.id ? 'bg-slate-800 text-brand-400' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}`}
                            >
                                <FolderOpen size={16} className={currentProject?.id === p.id ? 'text-brand-400' : 'text-slate-600'} />
                                <span className="truncate flex-1">{p.name}</span>
                                {currentProject?.id === p.id && <ChevronRight size={14} />}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Top Bar */}
        <header className="h-14 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 sticky top-0 z-20">
            <div className="flex items-center gap-3">
                <button 
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    className="md:hidden p-2 text-slate-400 hover:text-white rounded-md"
                >
                    <MenuIcon size={20} />
                </button>
                <h1 className="text-sm md:text-base font-semibold text-slate-200 truncate max-w-[150px] md:max-w-md">
                    {currentProject ? currentProject.name : 'Dashboard'}
                </h1>
            </div>

            {currentProject && (
                <div className="flex items-center gap-2">
                     <button
                        onClick={() => setViewMode(viewMode === 'editor' ? 'assets' : 'editor')}
                        className={`hidden md:flex items-center gap-2 px-3 py-1.5 text-sm rounded-full transition-colors ${viewMode === 'assets' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}
                        title={viewMode === 'editor' ? "Manage Assets" : "Back to Editor"}
                    >
                        {viewMode === 'editor' ? <Box size={16}/> : <Code2Icon size={16}/>}
                        <span className="hidden sm:inline">{viewMode === 'editor' ? 'Assets' : 'Editor'}</span>
                    </button>

                    <div className="h-6 w-px bg-slate-800 mx-2 hidden md:block"></div>

                    <button 
                        onClick={handleExportZip}
                        className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md text-sm transition-colors border border-slate-700"
                        title="Download ZIP"
                    >
                        <Download size={16} />
                        <span className="hidden sm:inline">Export ZIP</span>
                    </button>

                    {/* Menu Dropdown */}
                    <div className="relative">
                        <button 
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors"
                        >
                            <Menu size={20} />
                        </button>
                        
                        {isMenuOpen && (
                            <>
                                <div className="fixed inset-0 z-10" onClick={() => setIsMenuOpen(false)}></div>
                                <div className="absolute right-0 top-full mt-2 w-48 bg-slate-800 rounded-lg shadow-xl border border-slate-700 z-20 py-1 overflow-hidden">
                                    <button 
                                        onClick={() => { setViewMode('assets'); setIsMenuOpen(false); }}
                                        className="w-full text-left px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-700 hover:text-white flex items-center gap-2"
                                    >
                                        <UploadCloud size={16} /> Upload Files
                                    </button>
                                    <div className="my-1 border-t border-slate-700"></div>
                                    <button 
                                        onClick={handleDeleteProject}
                                        className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-red-400/10 flex items-center gap-2"
                                    >
                                        <Trash2 size={16} /> Delete Project
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-hidden relative flex flex-col">
            {!currentProject ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-500 space-y-4 p-4">
                    <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mb-2">
                        <ShieldCheck className="w-8 h-8 text-brand-600 opacity-50" />
                    </div>
                    <p className="text-lg">Select a project or create a new one.</p>
                </div>
            ) : viewMode === 'editor' ? (
                <Editor 
                    initialHtml={currentProject.html} 
                    onSave={handleSaveHtml} 
                />
            ) : (
                <AssetsManager 
                    project={currentProject} 
                    onUpload={handleFileUpload} 
                    onDelete={handleFileDelete}
                />
            )}
        </main>
      </div>

      {/* Add Project Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="p-4 border-b border-slate-800 flex justify-between items-center">
                    <h3 className="font-semibold text-white">Create Protected Project</h3>
                    <button onClick={() => setShowAddModal(false)} className="text-slate-500 hover:text-white">
                        <X size={20} />
                    </button>
                </div>
                <div className="p-6">
                    <label className="block text-sm font-medium text-slate-400 mb-2">Project Name</label>
                    <input 
                        type="text" 
                        value={newProjectName}
                        onChange={(e) => setNewProjectName(e.target.value)}
                        placeholder="My Awesome App"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 placeholder-slate-600 mb-6"
                        autoFocus
                        onKeyDown={(e) => e.key === 'Enter' && handleAddProject()}
                    />
                    <div className="flex gap-3">
                        <button 
                            onClick={() => setShowAddModal(false)}
                            className="flex-1 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-colors"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={handleAddProject}
                            disabled={!newProjectName.trim()}
                            className="flex-1 px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Add Protect
                        </button>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}

// Small helper for icon
function Code2Icon({ size }: { size: number }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/>
        </svg>
    )
}