import React, { useEffect, useState } from 'react';
import { getTodaysPlan, generatePlan, updateSessionStatus } from '../../services/api';

export default function Schedule() {
  const [plan, setPlan]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateInput, setDateInput] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => { fetchPlan(); }, []);

  const fetchPlan = async () => {
    setLoading(true);
    const { data } = await getTodaysPlan();
    setPlan(data);
    setLoading(false);
  };

  const handleGenerate = async () => {
    setLoading(true);
    const { data } = await generatePlan(dateInput);
    setPlan(data);
    setLoading(false);
  };

  const handleStatus = async (id, status) => {
    await updateSessionStatus(id, status);
    fetchPlan();
  };

  const statusColor = (s) =>
    s === 'COMPLETED' ? '#22c55e' : s === 'MISSED' ? '#ef4444' : s === 'IN_PROGRESS' ? '#f59e0b' : '#6366f1';

  if (loading) return <div className="loading"><div className="spinner" /><p>Loading schedule...</p></div>;

  const sessions = plan?.sessions || [];
  const completed = sessions.filter(s => s.status === 'COMPLETED').length;

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="page-title">📅 Daily Schedule</div>
          <div className="page-subtitle">AI-generated study timetable</div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input type="date" className="form-input" style={{ width: 160 }}
            value={dateInput} onChange={e => setDateInput(e.target.value)} />
          <button className="btn btn-primary" onClick={handleGenerate}>Generate Plan</button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid-4" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-label">Plan Date</div>
          <div className="stat-value" style={{ fontSize: 18 }}>{plan?.planDate || '—'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Sessions</div>
          <div className="stat-value">{sessions.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Minutes</div>
          <div className="stat-value">{plan?.totalMinutesPlanned || 0}<span style={{ fontSize: 16 }}>m</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completed</div>
          <div className="stat-value" style={{ color: '#22c55e' }}>{completed}/{sessions.length}</div>
        </div>
      </div>

      {/* Timeline */}
      <div className="card">
        <div className="card-title">🕐 Study Timetable</div>
        {sessions.length === 0
          ? <p style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center', padding: 24 }}>
              No sessions. Click "Generate Plan" to create your schedule.
            </p>
          : sessions.map((s, i) => (
            <div key={s.id} style={{
              display: 'grid',
              gridTemplateColumns: '70px 12px 1fr auto',
              gap: '0 16px',
              alignItems: 'stretch',
              marginBottom: 4,
            }}>
              {/* Time */}
              <div style={{ textAlign: 'right', fontSize: 12, fontWeight: 600, color: '#64748b', paddingTop: 14 }}>
                {s.startTime ? s.startTime.substring(0,5) : '--:--'}
              </div>

              {/* Timeline line + dot */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: statusColor(s.status), marginTop: 16, flexShrink: 0 }} />
                {i < sessions.length - 1 && <div style={{ width: 2, flex: 1, background: '#e2e8f0', marginTop: 2 }} />}
              </div>

              {/* Session Block */}
              <div style={{
                background: '#f8fafc',
                border: `1.5px solid`,
                borderColor: statusColor(s.status),
                borderRadius: 10,
                padding: '12px 16px',
                marginBottom: 10,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{s.subjectName}</div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                      {s.topicName} &nbsp;·&nbsp; {s.durationMinutes} min
                      {s.rescheduled && <span style={{ marginLeft: 8, color: '#f59e0b', fontSize: 11 }}>🔄 Rescheduled</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span className={`badge badge-${s.difficulty?.toLowerCase()}`}>{s.difficulty}</span>
                    <span className={`badge badge-${s.status?.toLowerCase()}`}>{s.status}</span>
                    {s.status === 'PENDING' && (
                      <>
                        <button className="btn btn-success btn-sm" onClick={() => handleStatus(s.id, 'COMPLETED')}>✓ Done</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleStatus(s.id, 'MISSED')}>✗ Missed</button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Empty 4th column for grid alignment */}
              <div />
            </div>
          ))
        }
      </div>

      {/* AI Recommendations */}
      {plan?.aiRecommendations?.length > 0 && (
        <div className="card">
          <div className="card-title">🤖 Today's AI Notes</div>
          {plan.aiRecommendations.map((r, i) => {
            const cls = r.startsWith('⚡') || r.startsWith('⚠') ? 'alert-danger'
                      : r.startsWith('✅') ? 'alert-success'
                      : r.startsWith('📅') ? 'alert-warning'
                      : 'alert-info';
            return <div key={i} className={`alert ${cls}`}>{r}</div>;
          })}
        </div>
      )}
    </div>
  );
}
