import React, { useEffect, useState } from 'react';
import { getTodaysPlan, generatePlan, updateSessionStatus } from '../../services/api';

export default function Dashboard() {
  const [plan, setPlan]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => { fetchPlan(); }, []);

  const fetchPlan = async () => {
    try {
      setLoading(true);
      const { data } = await getTodaysPlan();
      setPlan(data);
    } catch (e) {
      setError('Could not load plan. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    const { data } = await generatePlan();
    setPlan(data);
    setLoading(false);
  };

  const handleStatusUpdate = async (sessionId, status) => {
    await updateSessionStatus(sessionId, status);
    fetchPlan();
  };

  const difficultyColor = (d) =>
    d === 'EASY' ? 'badge-easy' : d === 'MEDIUM' ? 'badge-medium' : 'badge-hard';

  if (loading) return <div className="loading"><div className="spinner" /><p>Loading your plan...</p></div>;
  if (error)   return <div className="page"><div className="alert alert-danger">{error}</div></div>;

  const sessions     = plan?.sessions || [];
  const completed    = sessions.filter(s => s.status === 'COMPLETED').length;
  const totalMinutes = plan?.totalMinutesPlanned || 0;

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="page-title">🏠 Dashboard</div>
          <div className="page-subtitle">Today is {new Date().toDateString()}</div>
        </div>
        <button className="btn btn-primary" onClick={handleGenerate}>🔄 Regenerate Plan</button>
      </div>

      {/* Stats Row */}
      <div className="grid-4" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-label">Today's Sessions</div>
          <div className="stat-value">{sessions.length}</div>
          <div className="stat-sub">{completed} completed</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Study Time</div>
          <div className="stat-value">{totalMinutes}<span style={{ fontSize: 16 }}>m</span></div>
          <div className="stat-sub">{(totalMinutes / 60).toFixed(1)} hours planned</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completed</div>
          <div className="stat-value" style={{ color: '#22c55e' }}>{completed}</div>
          <div className="stat-sub">of {sessions.length} tasks</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Missed</div>
          <div className="stat-value" style={{ color: '#ef4444' }}>
            {sessions.filter(s => s.status === 'MISSED').length}
          </div>
          <div className="stat-sub">auto-rescheduled</div>
        </div>
      </div>

      <div className="grid-2">
        {/* Today's Sessions */}
        <div className="card">
          <div className="card-title">📋 Today's Study Sessions</div>
          {sessions.length === 0
            ? <p style={{ color: '#94a3b8', fontSize: 13 }}>No sessions. Click "Regenerate Plan".</p>
            : sessions.map(s => (
                <div key={s.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 0', borderBottom: '1px solid #f8fafc'
                }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{s.subjectName}</div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                      {s.topicName} · {s.startTime ? s.startTime.substring(0,5) : '—'} · {s.durationMinutes} min
                    </div>
                  </div>
                  <span className={`badge ${difficultyColor(s.difficulty)}`}>{s.difficulty}</span>
                  <span className={`badge badge-${s.status?.toLowerCase()}`}>{s.status}</span>
                  {s.status === 'PENDING' && (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-success btn-sm" onClick={() => handleStatusUpdate(s.id, 'COMPLETED')}>✓</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleStatusUpdate(s.id, 'MISSED')}>✗</button>
                    </div>
                  )}
                </div>
              ))
          }
        </div>

        {/* AI Recommendations */}
        <div className="card">
          <div className="card-title">🤖 AI Recommendations</div>
          {(plan?.aiRecommendations || []).map((rec, i) => {
            const cls = rec.startsWith('⚡') || rec.startsWith('⚠') ? 'alert-danger'
                      : rec.startsWith('✅') ? 'alert-success'
                      : rec.startsWith('📅') ? 'alert-warning'
                      : 'alert-info';
            return <div key={i} className={`alert ${cls}`}>{rec}</div>;
          })}
          {(!plan?.aiRecommendations || plan.aiRecommendations.length === 0) &&
            <p style={{ color: '#94a3b8', fontSize: 13 }}>No recommendations yet.</p>
          }
        </div>
      </div>

      {/* Priority Order */}
      {plan?.priorityOrder?.length > 0 && (
        <div className="card">
          <div className="card-title">📊 AI Priority Ranking (Today)</div>
          <table>
            <thead>
              <tr>
                <th>#</th><th>Subject</th><th>Deadline</th>
                <th>Difficulty</th><th>Progress</th><th>Priority Score</th><th>Urgency</th>
              </tr>
            </thead>
            <tbody>
              {plan.priorityOrder.map((s, i) => (
                <tr key={s.id}>
                  <td><strong>#{i+1}</strong></td>
                  <td><strong>{s.name}</strong></td>
                  <td>{s.deadline} <span style={{ fontSize: 11, color: '#64748b' }}>({s.daysUntilDeadline}d)</span></td>
                  <td><span className={`badge badge-${s.difficulty?.toLowerCase()}`}>{s.difficulty}</span></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar-wrap" style={{ width: 80 }}>
                        <div className={`progress-bar-fill ${s.progressPercent < 40 ? 'fill-red' : s.progressPercent < 70 ? 'fill-amber' : 'fill-green'}`}
                             style={{ width: `${s.progressPercent}%` }} />
                      </div>
                      <span style={{ fontSize: 12 }}>{s.progressPercent}%</span>
                    </div>
                  </td>
                  <td><strong style={{ color: '#6366f1' }}>{s.priorityScore}</strong></td>
                  <td><span className={`badge badge-${s.urgencyLevel === 'CRITICAL' ? 'critical' : s.urgencyLevel === 'HIGH' ? 'hard' : s.urgencyLevel === 'MEDIUM' ? 'medium' : 'easy'}`}>
                    {s.urgencyLevel}
                  </span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
