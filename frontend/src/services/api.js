import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// ── Subjects ──
export const getAllSubjects     = ()               => API.get('/subjects');
export const getSubjectById     = (id)             => API.get(`/subjects/${id}`);
export const createSubject      = (data)           => API.post('/subjects', data);
export const updateProgress     = (id, pct)        => API.put(`/subjects/${id}/progress?progressPercent=${pct}`);
export const markTopicComplete  = (topicId, score) => API.put(`/subjects/topics/${topicId}/complete${score != null ? `?score=${score}` : ''}`);
export const deleteSubject      = (id)             => API.delete(`/subjects/${id}`);

// ── Planner ──
export const getTodaysPlan      = ()               => API.get('/planner/today');
export const generatePlan       = (date)           => API.post(`/planner/generate${date ? `?date=${date}` : ''}`);
export const updateSessionStatus = (id, status)    => API.put(`/planner/sessions/${id}/status?status=${status}`);

// ── AI ──
export const getAIAnalysis      = () => API.get('/ai/analysis');
export const getPriorityRanking = () => API.get('/ai/priority');
export const getWeakAreas       = () => API.get('/ai/weak-areas');
export const getNextToStudy     = () => API.get('/ai/next');
export const getRecommendations = () => API.get('/ai/recommendations');
export const rescheduleMissed   = () => API.post('/ai/reschedule-missed');

export default API;
