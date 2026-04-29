import React, { useEffect, useState } from 'react';
import { getAllSubjects, createSubject, deleteSubject, markTopicComplete } from '../../services/api';

export default function Subjects() {
  const [subjects, setSubjects]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [showModal, setShowModal]     = useState(false);
  const [expandedId, setExpandedId]   = useState(null);
  const [form, setForm] = useState({
    name: '', difficulty: 'MEDIUM', deadline: '', dailyStudyMinutes: 60, topicNames: ''
  });

  useEffect(() => { fetchSubjects(); }, []);

  const fetchSubjects = async () => {
    try {
      const { data } = await getAllSubjects();
      setSubjects(data);
    } finally { setLoading(false); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    await createSubject({
      ...form,
      topicNames: form.topicNames.split(',').map(t => t.trim()).filter(Boolean),
    });
    setShowModal(false);
    setForm({ name: '', difficulty: 'MEDIUM', deadline: '', dailyStudyMinutes: 60, topicNames: '' });
    fetchSubjects();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this subject?')) return;
    await deleteSubject(id);
    fetchSubjects();
  };

  const handleTopicDone = async (topicId, score) => {
    await markTopicComplete(topicId, score);
    fetchSubjects();
  };

  const diffCls = (d) => d === 'EASY' ? 'badge-easy' : d === 'MEDIUM' ? 'badge-medium' : 'badge-hard';
  const urgCls  = (u) => u === 'CRITICAL' ? 'badge-critical' : u === 'HIGH' ? 'badge-hard' : u === 'MEDIUM' ? 'badge-medium' : 'badge-easy';

  if (loading) return <div className="loading"><div className="spinner" /><p>Loading subjects...</p></div>;

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="page-title">📖 Subjects</div>
          <div className="page-subtitle">{subjects.length} active subjects</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Subject</button>
      </div>

      {subjects.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>
          No subjects yet. Add one to get started!
        </div>
      )}

      {subjects.map(s => (
        <div className="card" key={s.id}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <h3 style={{ fontSize: 17, fontWeight: 700 }}>{s.name}</h3>
                <span className={`badge ${diffCls(s.difficulty)}`}>{s.difficulty}</span>
                <span className={`badge ${urgCls(s.urgencyLevel)}`}>{s.urgencyLevel}</span>
              </div>
              <div style={{ fontSize: 13, color: '#64748b', marginBottom: 10 }}>
                📅 Deadline: <strong>{s.deadline}</strong> ({s.daysUntilDeadline} days) &nbsp;·&nbsp;
                ⏱ {s.dailyStudyMinutes} min/day &nbsp;·&nbsp;
                🎯 Priority Score: <strong style={{ color: '#6366f1' }}>{s.priorityScore}</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                <div className="progress-bar-wrap" style={{ flex: 1 }}>
                  <div className={`progress-bar-fill ${s.progressPercent < 40 ? 'fill-red' : s.progressPercent < 70 ? 'fill-amber' : 'fill-green'}`}
                       style={{ width: `${s.progressPercent}%` }} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{s.progressPercent}%</span>
                <span style={{ fontSize: 12, color: '#94a3b8' }}>({s.completedTopics}/{s.totalTopics} topics)</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginLeft: 16 }}>
              <button className="btn btn-secondary btn-sm"
                onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}>
                {expandedId === s.id ? '▲ Topics' : '▼ Topics'}
              </button>
              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>Delete</button>
            </div>
          </div>

          {/* Topics Accordion */}
          {expandedId === s.id && (
            <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f1f5f9' }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: '#475569' }}>Topics</div>
              {(s.topics || []).length === 0
                ? <p style={{ fontSize: 13, color: '#94a3b8' }}>No topics added for this subject.</p>
                : (s.topics || []).map(t => (
                  <div key={t.id} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '8px 0', borderBottom: '1px solid #f8fafc'
                  }}>
                    <span style={{ flex: 1, fontSize: 13, textDecoration: t.completed ? 'line-through' : 'none', color: t.completed ? '#94a3b8' : '#1e293b' }}>
                      {t.completed ? '✅' : '⬜'} {t.name}
                    </span>
                    {t.weakArea && <span className="badge badge-hard">⚠ Weak Area</span>}
                    {t.lastScore != null && (
                      <span style={{ fontSize: 12, color: t.lastScore < 50 ? '#ef4444' : '#22c55e' }}>
                        Score: {t.lastScore}%
                      </span>
                    )}
                    {!t.completed && (
                      <button className="btn btn-success btn-sm"
                        onClick={() => {
                          const score = window.prompt('Enter quiz score (0-100), or cancel to skip:');
                          handleTopicDone(t.id, score ? parseInt(score) : null);
                        }}>
                        Mark Done
                      </button>
                    )}
                  </div>
                ))
              }
            </div>
          )}
        </div>
      ))}

      {/* Add Subject Modal */}
      <div className={`modal-overlay ${showModal ? 'open' : ''}`} onClick={e => e.target === e.currentTarget && setShowModal(false)}>
        <div className="modal">
          <div className="modal-title">📖 Add New Subject</div>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label className="form-label">Subject Name *</label>
              <input className="form-input" required value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Organic Chemistry" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Difficulty *</label>
                <select className="form-select" value={form.difficulty}
                  onChange={e => setForm({ ...form, difficulty: e.target.value })}>
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Deadline *</label>
                <input className="form-input" type="date" required value={form.deadline}
                  onChange={e => setForm({ ...form, deadline: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Daily Study (minutes)</label>
              <select className="form-select" value={form.dailyStudyMinutes}
                onChange={e => setForm({ ...form, dailyStudyMinutes: parseInt(e.target.value) })}>
                <option value={30}>30 min</option>
                <option value={45}>45 min</option>
                <option value={60}>60 min</option>
                <option value={90}>90 min</option>
                <option value={120}>120 min</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Topics (comma separated)</label>
              <input className="form-input" value={form.topicNames}
                onChange={e => setForm({ ...form, topicNames: e.target.value })}
                placeholder="e.g. Alkanes, Alkenes, Reactions, Polymers" />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Add Subject</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
