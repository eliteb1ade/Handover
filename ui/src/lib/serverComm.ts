import { getAuth } from 'firebase/auth';
import { app } from './firebase';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || 'http://localhost:8787';

class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'APIError';
  }
}

async function getAuthToken(): Promise<string | null> {
  const auth = getAuth(app);
  const user = auth.currentUser;
  if (!user) {
    return null;
  }
  return user.getIdToken();
}

async function fetchWithAuth(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = await getAuthToken();
  const headers = new Headers(options.headers);
  
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new APIError(
      response.status,
      `API request failed: ${response.statusText}`
    );
  }

  return response;
}

// API endpoints
export async function getCurrentUser() {
  const response = await fetchWithAuth('/api/v1/protected/me');
  return response.json();
}

// Auth/session and role-based signup
export async function signupWithRole(payload: { role: 'client' | 'freelancer' }) {
  const res = await fetchWithAuth('/api/v1/users/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

// Projects
export async function fetchProjects() {
  const res = await fetchWithAuth('/api/v1/projects');
  return res.json();
}

export async function createProject(payload: { name: string; description?: string }) {
  const res = await fetchWithAuth('/api/v1/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function uploadFile(projectId: string, file: File) {
  const form = new FormData();
  form.append('file', file);
  const res = await fetchWithAuth(`/api/v1/projects/${projectId}/files`, {
    method: 'POST',
    body: form,
  });
  return res.json();
}

export async function addComment(projectId: string, body: string) {
  const res = await fetchWithAuth(`/api/v1/projects/${projectId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ body }),
  });
  return res.json();
}

export async function addHandoverNote(projectId: string, payload: { title: string; body: string }) {
  const res = await fetchWithAuth(`/api/v1/projects/${projectId}/handover-notes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export const api = {
  getCurrentUser,
  signupWithRole,
  fetchProjects,
  createProject,
  uploadFile,
  addComment,
  addHandoverNote,
}; 