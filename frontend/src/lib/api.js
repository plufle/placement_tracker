const API_URL = 'http://localhost:5000/api';

const headers = { 'Content-Type': 'application/json' };

const handleResponse = async (res) => {
    if (!res.ok) {
        const error = await res.json().catch(() => ({ message: 'Something went wrong' }));
        throw new Error(error.message || 'Request failed');
    }
    return res.json();
};

export const fetchApplications = async () => {
    const res = await fetch(`${API_URL}/applications`, { credentials: 'include' });
    return handleResponse(res);
};

export const createApplication = async (data) => {
    const res = await fetch(`${API_URL}/applications`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
        credentials: 'include'
    });
    return handleResponse(res);
};

export const updateApplication = async (id, data) => {
    const res = await fetch(`${API_URL}/applications/${id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(data),
        credentials: 'include'
    });
    return handleResponse(res);
};

export const deleteApplication = async (id) => {
    const res = await fetch(`${API_URL}/applications/${id}`, {
        method: 'DELETE',
        credentials: 'include'
    });
    return handleResponse(res);
};

export const fetchStats = async () => {
    const res = await fetch(`${API_URL}/stats`, { credentials: 'include' });
    return handleResponse(res);
};

// Auth API
export const login = async (data) => {
    const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
        credentials: 'include'
    });
    return handleResponse(res);
};

export const register = async (data) => {
    const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
        credentials: 'include'
    });
    return handleResponse(res);
};

export const logout = async () => {
    const res = await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
    });
    return handleResponse(res);
};

export const checkAuth = async () => {
    // This might fail if not authenticated (401), which handleResponse throws as error.
    // We handle it in context.
    const res = await fetch(`${API_URL}/auth/check`, { credentials: 'include' });
    return handleResponse(res);
};

export const updateProfile = async (data) => {
    const res = await fetch(`${API_URL}/user/profile`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(data),
        credentials: 'include'
    });
    return handleResponse(res);
};

export const uploadResume = async (formData) => {
    const res = await fetch(`${API_URL}/user/resume`, {
        method: 'POST',
        body: formData, // Don't set Content-Type for FormData
        credentials: 'include'
    });
    return handleResponse(res);
};

export const updateTheme = async (theme) => {
    const res = await fetch(`${API_URL}/user/theme`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ theme }),
        credentials: 'include'
    });
    return handleResponse(res);
};

export const fetchActivityLogs = async (params) => {
    const queryString = new URLSearchParams(params).toString();
    const res = await fetch(`${API_URL}/user/logs?${queryString}`, {
        credentials: 'include'
    });
    return handleResponse(res);
};
