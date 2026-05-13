const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function errorBody(res: Response): Promise<string> {
  const text = await res.text();
  try {
    const j = JSON.parse(text) as { msg?: string };
    if (j.msg) return j.msg;
  } catch {
    /* plain text body */
  }
  return text || `Request failed (${res.status})`;
}

function getAuthHeaders() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
}

export const api = {
  get: async (endpoint: string) => {
    const res = await fetch(`${API_URL}${endpoint}`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error(await errorBody(res));
    return res.json();
  },
  post: async (endpoint: string, data: any) => {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(await errorBody(res));
    return res.json();
  },
  put: async (endpoint: string, data: any) => {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(await errorBody(res));
    return res.json();
  },
  delete: async (endpoint: string) => {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error(await errorBody(res));
    return res.json();
  },
  postFormData: async (endpoint: string, formData: FormData, method: string = 'POST') => {
    const token = localStorage.getItem('token');
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    // don't set Content-Type, browser will set it with boundary
    
    const res = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers,
      body: formData
    });
    if (!res.ok) throw new Error(await errorBody(res));
    return res.json();
  }
};
