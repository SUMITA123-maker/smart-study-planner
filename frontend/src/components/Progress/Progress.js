import React, { useEffect, useState } from 'react';
import { getAllSubjects, getWeakAreas, updateProgress } from '../../services/api';

export default function Progress() {
  const [subjects, setSubjects] = useState([]);
  const [weakAreas, setWeakAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [editVal, setEditVal] = useState(0);

  useEffect(() => {
    Promise.all([getAllSubjects(), getWeakAreas()]).then(([s, w]) => {
      setSubjects(s.data);
      setWeakAreas(w.data);
      setLoading(false);
    });
  }, []);

  const handleUpdateProgress = async (id) => {
    await updateProgress(id, editVal);
    const { data } = await getAllSubjects();
    setSubjects(data);
    setEditId(null);
  };

  const overall = subjects.length
    ? Math.round(subjects.reduce((a, s) => a + s.progressPercent, 0) / subjects.length)
    : 0;

  if (loading) return <div className="loading"><div className="spinner" /><p>Loading progress...</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">📊 Progress Tracker</div>
        <div className="page-subtitle">Track completion across all subjects</div>
      </div>

      {/* Overall */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>Overall Preparation</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: overall < 40 ? '#ef4444' : overall < 70 ? '#f59e0b' : '#22c55e' }}>
            {overall}%
          </div>
        </div>
        <div className="progress-bar-wrap" style={{ height: 14 }}>
          <div className={`progress-bar-fill ${overall < 40 ? 'fill-red' : overall < 70 ? 'fill-amber' : 'fill-green'}`}
               style={{ width: `${overall}%` }} />
        </div>
        <div style={{ fontSize: 12, color: '#64748b', marginTop: 8 }}>
          Average across {subjects.length} subjects
        </div>
      </div>

      <div className="grid-2">
        {/* Subject Progress */}
        <div className="card">
          <div className="card-title">📚 Subject Completion</div>
          {subjects.map(s => (
            <div key={s.id} style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                <div>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</span>
                  <span style={{ marginLeft: 8, fontSize: 11, color: '#94a3b8' }}>
                    {s.completedTopics}/{s.totalTopics} topics
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontWeight: 700, color: s.progressPercent < 40 ? '#ef4444' : s.progressPercent < 70 ? '#f59e0b' : '#22c55e' }}>
                    {s.progressPercent}%
                  </span>
                  <button className="btn btn-secondary btn-sm"
                    onClick={() => { setEditId(s.id); setEditVal(s.progressPercent); }}>
                    Edit
                  </button>
                </div>
              </div>
              {editId === s.id && (
                <div style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                  <input type="range" min={0} max={100} value={editVal}
                    onChange={e => setEditVal(parseInt(e.target.value))} style={{ flex: 1 }} />
                  <span style={{ width: 40, fontWeight: 600 }}>{editVal}%</span>
                  <button className="btn btn-primary btn-sm" onClick={() => handleUpdateProgress(s.id)}>Save</button>
                  <button className="btn btn-secondary btn-sm" onClick={() => setEditId(null)}>×</button>
                </div>
              )}
              <div className="progress-bar-wrap">
                <div className={`progress-bar-fill ${s.progressPercent < 40 ? 'fill-red' : s.progressPercent < 70 ? 'fill-amber' : 'fill-green'}`}
                     style={{ width: `${s.progressPercent}%` }} />
              </div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>
                Deadline: {s.deadline} · {s.daysUntilDeadline} days left
              </div>
            </div>
          ))}
        </div>

        {/* Weak Areas */}
        <div className="card">
          <div className="card-title">⚠ Weak Areas</div>
          {weakAreas.length === 0
            ? <div className="alert alert-success">🎉 No weak areas detected! Great job!</div>
            : weakAreas.map(t => (
              <div key={t.id} style={{
                padding: '12px 14px', borderRadius: 8, marginBottom: 8,
                background: '#fff1f2', borderLeft: '4px solid #ef4444'
              }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: '#991b1b' }}>{t.name}</div>
                <div style={{ fontSize: 12, color: '#dc2626', marginTop: 3 }}>
                  Last score: {t.lastScore}% — needs revision
                </div>
              </div>
            ))
          }

          {/* Subject Stats Table */}
          <div style={{ marginTop: 20 }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, color: '#475569' }}>
              Subject Summary
            </div>
            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Progress</th>
                  <th>Urgency</th>
                  <th>Days Left</th>
                </tr>
              </thead>
              <tbody>
                {subjects.sort((a,b) => a.progressPercent - b.progressPercent).map(s => (
                  <tr key={s.id}>
                    <td><strong>{s.name}</strong></td>
                    <td>{s.progressPercent}%</td>
                    <td>
                      <span className={`badge ${
                        s.urgencyLevel === 'CRITICAL' ? 'badge-critical' :
                        s.urgencyLevel === 'HIGH' ? 'badge-hard' :
                        s.urgencyLevel === 'MEDIUM' ? 'badge-medium' : 'badge-easy'
                      }`}>{s.urgencyLevel}</span>
                    </td>
                    <td>{s.daysUntilDeadline}d</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
