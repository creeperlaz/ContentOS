const BASE = '/api';
const req = async (method, path, body) => {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  return res.json();
};

export const api = {
  // Ideas
  getIdeas:      (params = {}) => req('GET', `/ideas?${new URLSearchParams(params)}`),
  createIdea:    (data) => req('POST', '/ideas', data),
  updateIdea:    (id, data) => req('PATCH', `/ideas/${id}`, data),
  deleteIdea:    (id) => req('DELETE', `/ideas/${id}`),

  // Plan
  getPlan:       (week_of) => req('GET', `/plan${week_of ? `?week_of=${week_of}` : ''}`),
  schedulePlan:  (data) => req('POST', '/plan', data),
  updatePlan:    (id, data) => req('PATCH', `/plan/${id}`, data),
  deletePlan:    (id) => req('DELETE', `/plan/${id}`),

  // Generate
  generateIdeas: (data) => req('POST', '/generate/ideas', data),
  generateBrief: (data) => req('POST', '/generate/brief', data),
  generateWeek:  (data) => req('POST', '/generate/week', data),
};
