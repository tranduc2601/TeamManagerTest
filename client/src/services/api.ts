// API Service - Kết nối với json-server backend
// Dùng song song với localStorage, không thay thế hoàn toàn

import type { Project, Task, Member } from '../interfaces/project';

const API_BASE_URL = 'http://localhost:5000';

// Flag để bật/tắt API (mặc định tắt, dùng localStorage)
export const USE_API = false;

// ===== PROJECT API =====

export const api = {
  // Get all projects
  getProjects: async (): Promise<Project[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/projects`);
      if (!response.ok) throw new Error('Failed to fetch projects');
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      return [];
    }
  },

  // Get single project by ID
  getProjectById: async (id: number): Promise<Project | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/projects/${id}`);
      if (!response.ok) throw new Error('Failed to fetch project');
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      return null;
    }
  },

  // Create new project
  createProject: async (project: Omit<Project, 'id'>): Promise<Project | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(project),
      });
      if (!response.ok) throw new Error('Failed to create project');
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      return null;
    }
  },

  // Update existing project
  updateProject: async (id: number, project: Partial<Project>): Promise<Project | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(project),
      });
      if (!response.ok) throw new Error('Failed to update project');
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      return null;
    }
  },

  // Delete project
  deleteProject: async (id: number): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
        method: 'DELETE',
      });
      return response.ok;
    } catch (error) {
      console.error('API Error:', error);
      return false;
    }
  },

  // ===== TASK API (nested in project) =====

  // Add task to project
  addTask: async (projectId: number, task: Task): Promise<Project | null> => {
    try {
      // Get current project
      const project = await api.getProjectById(projectId);
      if (!project) return null;

      // Add new task
      const updatedTasks = [...project.tasks, task];
      
      // Update project with new tasks
      return await api.updateProject(projectId, { tasks: updatedTasks });
    } catch (error) {
      console.error('API Error:', error);
      return null;
    }
  },

  // Update task in project
  updateTask: async (projectId: number, taskId: number, updates: Partial<Task>): Promise<Project | null> => {
    try {
      const project = await api.getProjectById(projectId);
      if (!project) return null;

      const updatedTasks = project.tasks.map((t) =>
        t.id === taskId ? { ...t, ...updates } : t
      );

      return await api.updateProject(projectId, { tasks: updatedTasks });
    } catch (error) {
      console.error('API Error:', error);
      return null;
    }
  },

  // Delete task from project
  deleteTask: async (projectId: number, taskId: number): Promise<Project | null> => {
    try {
      const project = await api.getProjectById(projectId);
      if (!project) return null;

      const updatedTasks = project.tasks.filter((t) => t.id !== taskId);

      return await api.updateProject(projectId, { tasks: updatedTasks });
    } catch (error) {
      console.error('API Error:', error);
      return null;
    }
  },

  // ===== MEMBER API (nested in project) =====

  // Add member to project
  addMember: async (projectId: number, member: Member): Promise<Project | null> => {
    try {
      const project = await api.getProjectById(projectId);
      if (!project) return null;

      const updatedMembers = [...project.members, member];

      return await api.updateProject(projectId, { members: updatedMembers });
    } catch (error) {
      console.error('API Error:', error);
      return null;
    }
  },

  // Update member in project
  updateMember: async (projectId: number, memberId: number, updates: Partial<Member>): Promise<Project | null> => {
    try {
      const project = await api.getProjectById(projectId);
      if (!project) return null;

      const updatedMembers = project.members.map((m) =>
        m.id === memberId ? { ...m, ...updates } : m
      );

      return await api.updateProject(projectId, { members: updatedMembers });
    } catch (error) {
      console.error('API Error:', error);
      return null;
    }
  },

  // Delete member from project
  deleteMember: async (projectId: number, memberId: number): Promise<Project | null> => {
    try {
      const project = await api.getProjectById(projectId);
      if (!project) return null;

      const updatedMembers = project.members.filter((m) => m.id !== memberId);

      return await api.updateProject(projectId, { members: updatedMembers });
    } catch (error) {
      console.error('API Error:', error);
      return null;
    }
  },
};

// Helper: Wrapper function để dễ chuyển từ localStorage sang API
export const dataService = {
  // Tự động chọn localStorage hoặc API dựa vào USE_API flag
  async getProject(id: number): Promise<Project | null> {
    if (USE_API) {
      return await api.getProjectById(id);
    } else {
      // Fallback to localStorage
      const { getFullProjectById } = await import('../utils/storage');
      return getFullProjectById(id);
    }
  },

  async saveProject(project: Project): Promise<void> {
    if (USE_API) {
      await api.updateProject(project.id, project);
    } else {
      // Fallback to localStorage
      const { updateFullProject } = await import('../utils/storage');
      updateFullProject(project);
    }
  },
};
