const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

let token = null;
let onExpired = () => {};
export function setSession(newToken, expiredHandler) {
  token = newToken;
  onExpired = expiredHandler || (() => {});
}

// One place for all requests, so every error is handled the same way.
async function request(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }

  if (response.status === 401 && token) onExpired();
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || 'Request failed');
  return data;
}

export const api = {
  signup: (details) => request('/auth/signup', { method: 'POST', body: details }),
  login: (details) => request('/auth/login', { method: 'POST', body: details }),
  list: () => request('/questions'),
  create: (question) => request('/questions', { method: 'POST', body: question }),
  update: (id, question) => request(`/questions/${id}`, { method: 'PATCH', body: question }),
  remove: (id) => request(`/questions/${id}`, { method: 'DELETE' }),
  review: (id, review) => request(`/questions/${id}/reviews`, { method: 'POST', body: review }),
  reschedule: (interviewDate) =>
    request('/questions/reschedule', { method: 'POST', body: { interviewDate } }),
};
