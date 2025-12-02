import { get, set, del, update } from 'https://esm.sh/idb-keyval';
import { Project, ProjectMeta } from '../types';
import { v4 as uuidv4 } from 'https://esm.sh/uuid';

const PROJECTS_KEY = 'codefortress_projects_meta';
const PROJECT_PREFIX = 'codefortress_proj_';

// Metadata is kept in localStorage for fast synchronous access where possible, 
// but we'll use IDB for everything to be safe and consistent with "Secure Storage" requirements for blobs.

export const StorageService = {
  async getAllProjects(): Promise<ProjectMeta[]> {
    const metas = await get<ProjectMeta[]>(PROJECTS_KEY);
    return metas || [];
  },

  async getProject(id: string): Promise<Project | undefined> {
    return await get<Project>(PROJECT_PREFIX + id);
  },

  async createProject(name: string): Promise<Project> {
    const id = uuidv4();
    const now = Date.now();
    const newProject: Project = {
      id,
      name,
      html: '<!DOCTYPE html>\n<html>\n<head>\n  <title>New Project</title>\n</head>\n<body>\n  <h1>Hello World</h1>\n</body>\n</html>',
      createdAt: now,
      updatedAt: now,
      files: []
    };

    // Save full project
    await set(PROJECT_PREFIX + id, newProject);

    // Update metadata list
    await update(PROJECTS_KEY, (old: ProjectMeta[] | undefined) => {
      const meta: ProjectMeta = { id, name, updatedAt: now };
      return old ? [meta, ...old] : [meta];
    });

    return newProject;
  },

  async updateProject(project: Project): Promise<void> {
    project.updatedAt = Date.now();
    await set(PROJECT_PREFIX + project.id, project);
    
    // Update metadata name/time if changed
    await update(PROJECTS_KEY, (list: ProjectMeta[] | undefined) => {
      if (!list) return [];
      return list.map(p => p.id === project.id ? { ...p, name: project.name, updatedAt: project.updatedAt } : p)
        .sort((a, b) => b.updatedAt - a.updatedAt);
    });
  },

  async deleteProject(id: string): Promise<void> {
    await del(PROJECT_PREFIX + id);
    await update(PROJECTS_KEY, (list: ProjectMeta[] | undefined) => {
      return list ? list.filter(p => p.id !== id) : [];
    });
  },

  async addFileToProject(projectId: string, file: File, type: 'firebase' | 'admob' | 'other'): Promise<Project | undefined> {
    const project = await this.getProject(projectId);
    if (!project) return undefined;

    const newFile = {
      id: uuidv4(),
      name: file.name,
      type,
      content: file, // IDB can store Blobs directly
      size: file.size
    };

    project.files.push(newFile);
    await this.updateProject(project);
    return project;
  },

  async removeFileFromProject(projectId: string, fileId: string): Promise<Project | undefined> {
    const project = await this.getProject(projectId);
    if (!project) return undefined;

    project.files = project.files.filter(f => f.id !== fileId);
    await this.updateProject(project);
    return project;
  }
};