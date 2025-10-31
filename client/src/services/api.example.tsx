/**
 * Example: Cách sử dụng API service trong ProjectDetail.tsx
 * File này chỉ để tham khảo, KHÔNG thay thế file gốc
 * 
 * NOTE: File này là ví dụ nên có warnings về Fast Refresh
 * Trong code thực tế, nên tách functions ra file riêng (helpers.ts)
 * 
 * @eslint-disable react-refresh/only-export-components
 */

/* eslint-disable react-refresh/only-export-components */

import { useState, useEffect } from "react";
import { dataService, USE_API, api } from "./api";
import { getFullProjectById, updateFullProject } from "../utils/storage";
import type { Project, Task } from "../interfaces/project";

// Ví dụ 1: Load project khi component mount
const ProjectDetailExample = () => {
  const [project, setProject] = useState<Project | null>(null);
  const projectId = 1;

  useEffect(() => {
    const loadProject = async () => {
      if (USE_API) {
        // Dùng API
        const data = await api.getProjectById(projectId);
        setProject(data);
      } else {
        // Dùng localStorage (mặc định)
        const data = getFullProjectById(projectId);
        setProject(data);
      }
    };

    loadProject();
  }, [projectId]);

  // Ví dụ 2: Thêm task mới
  const handleAddTask = async (taskData: Omit<Task, "id">) => {
    if (!project) return;

    const newTask: Task = {
      id: Math.max(...project.tasks.map((t) => t.id), 0) + 1,
      ...taskData,
    };

    if (USE_API) {
      // Dùng API
      const updated = await api.addTask(project.id, newTask);
      if (updated) setProject(updated);
    } else {
      // Dùng localStorage
      const updatedProject = {
        ...project,
        tasks: [...project.tasks, newTask],
      };
      updateFullProject(updatedProject);
      setProject(updatedProject);
    }
  };

  // Ví dụ 3: Sửa task
  const handleUpdateTask = async (taskId: number, updates: Partial<Task>) => {
    if (!project) return;

    if (USE_API) {
      // Dùng API
      const updated = await api.updateTask(project.id, taskId, updates);
      if (updated) setProject(updated);
    } else {
      // Dùng localStorage
      const updatedProject = {
        ...project,
        tasks: project.tasks.map((t) =>
          t.id === taskId ? { ...t, ...updates } : t
        ),
      };
      updateFullProject(updatedProject);
      setProject(updatedProject);
    }
  };

  // Ví dụ 4: Xóa task
  const handleDeleteTask = async (taskId: number) => {
    if (!project) return;

    if (USE_API) {
      // Dùng API
      const updated = await api.deleteTask(project.id, taskId);
      if (updated) setProject(updated);
    } else {
      // Dùng localStorage
      const updatedProject = {
        ...project,
        tasks: project.tasks.filter((t) => t.id !== taskId),
      };
      updateFullProject(updatedProject);
      setProject(updatedProject);
    }
  };

  // Ví dụ 5: Dùng dataService wrapper (tự động chọn API hoặc localStorage)
  const handleSaveProjectSimple = async (updatedProject: Project) => {
    await dataService.saveProject(updatedProject);
    setProject(updatedProject);
  };

  // Sử dụng các handlers để tránh warning
  void handleAddTask;
  void handleUpdateTask;
  void handleDeleteTask;
  void handleSaveProjectSimple;

  return <div>Example Component</div>;
};

// ===== CÁC VÍ DỤ KHÁC =====

// Ví dụ 6: Load tất cả projects (cho ProjectList.tsx)
export const loadAllProjects = async () => {
  if (USE_API) {
    const projects = await api.getProjects();
    return projects;
  } else {
    const { getProjects } = await import("../utils/storage");
    return getProjects();
  }
};

// Ví dụ 7: Tạo project mới
export const createNewProject = async (name: string, ownerId: number = 1) => {
  if (USE_API) {
    const newProject = await api.createProject({
      name,
      description: "",
      thumbnail: "",
      startDate: "",
      endDate: "",
      status: "Active",
      tasks: [],
      members: [],
      ownerId,
    });
    return newProject;
  } else {
    const { addFullProject } = await import("../utils/storage");
    const project = {
      id: Date.now(),
      name,
      description: "",
      thumbnail: "",
      startDate: "",
      endDate: "",
      status: "Active" as const,
      tasks: [],
      members: [],
      ownerId,
    };
    addFullProject(project);
    return project;
  }
};

// Ví dụ 8: Xóa project
export const deleteProject = async (id: number) => {
  if (USE_API) {
    return await api.deleteProject(id);
  } else {
    const { deleteFullProject } = await import("../utils/storage");
    deleteFullProject(id);
    return true;
  }
};

export default ProjectDetailExample;
