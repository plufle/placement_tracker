const API_URL = 'http://localhost:5000/api';

export const fetchApplications = async () => {
    const res = await fetch(`${API_URL}/applications`);
    if (!res.ok) throw new Error('Failed to fetch applications');
    return res.json();
};

export const createApplication = async (data) => {
    const res = await fetch(`${API_URL}/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create application');
    return res.json();
};

export const updateApplication = async (id, data) => {
    const res = await fetch(`${API_URL}/applications/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update application');
    return res.json();
};

export const deleteApplication = async (id) => {
    const res = await fetch(`${API_URL}/applications/${id}`, {
        method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete application');
    return res.json();
};

export const fetchStats = async () => {
    const res = await fetch(`${API_URL}/stats`);
    if (!res.ok) throw new Error('Failed to fetch stats');
    return res.json();
};
