import React, { useEffect, useState } from 'react';
import { getAIAnalysis, rescheduleMissed } from '../../services/api';

export default function AIInsights() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [rescheduling, setRescheduling] = useState(false);

  useEffect(() => { fetchAnalysis(); }, []);

  const fetchAnalysis = async () => {
    setLoading(true);
    const { data } = await getAIAnalysis();
    setAnalysis(data);
    setLoading(false);
  };

  const handleReschedule = async () => {
    setRescheduling(true);
    await rescheduleMissed();
    await fetchAnalysis();
    setRescheduling(false);
  };

  if (loading) return <div className="loading"><div className="spinner" /><p>Running AI analysis...</p></div>;

  const { priorityRanking = [], weakAreas = [], nextToStudy = '', recommendations = [], missedSessions = [] } = analysis || {};

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="page-title">🤖 AI Insights</div>
          <div className="page-subtitle">Smart analysis of your study plan</div>
        </div>
        <button className="btn btn-primary" onClick={fetchAnalysis}>🔄 Refresh Analysis</button>
      </div>

      {/* Next to Study */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)', color: 'white', marginBottom: 20 }}>
        <div style={{ fontSize: 13, opacity: 0.85, marginBottom: 6 }}>🎯 What to Study Next</div>
        <div style={{ fontSize: 18, fontWeight: 700 }}>{nextToStudy}</div>
      </div>

      {/* Recommendations */}
      <div className="card">
        <div className="card-title">💡 AI Recommendations</div>
        {recommendations.length === 0
          ? <div className="alert alert-info">All good! No urgent recommendations.</div>
          : recommendations.map((r, i) => {
              const cls = r.startsWith('⚡') || r.startsWith('⚠') ? 'alert-danger'
                        : r.startsWith('✅') ? 'alert-success'
                        : r.startsWith('📅') ? 'alert-warning'
                        : 'alert-info';
              return <div key={i} className={`alert ${cls}`}>{r}</div>;
            })
        }
      </div>

      <div className="grid-2">
        {/* Priority Ranking */}
        <div className="card">
          <div className="card-title">📊 AI Priority Ranking</div>
          <p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 12 }}>
            Score = 0.6×urgency + 0.25×difficulty + 0.15×gap
          </p>
          {priorityRanking.map((s, i) => (
            <div key={s.id} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 0', borderBottom: '1px solid #f8fafc'
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: i === 0 ? '#ef4444' : i === 1 ? '#f59e0b' : i === 2 ? '#6366f1' : '#94a3b8',
                color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: 13, flexShrink: 0
              }}>#{i+1}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>
                  Deadline: {s.deadline} · {s.progressPercent}% done
                </div>
                <div className="progress-bar-wrap" style={{ marginTop: 4 }}>
                  <div className={`progress-bar-fill ${s.progressPercent < 40 ? 'fill-red' : s.progressPercent < 70 ? 'fill-amber' : 'fill-green'}`}
                       style={{ width: `${s.progressPercent}%` }} />
                </div>
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#6366f1', fontSize: 18 }}>{s.priorityScore}</div>
                <div style={{ fontSize: 10, color: '#94a3b8', textAlign: 'center' }}>score</div>
              </div>
              <span className={`badge ${s.urgencyLevel === 'CRITICAL' ? 'badge-critical' : s.urgencyLevel === 'HIGH' ? 'badge-hard' : s.urgencyLevel === 'MEDIUM' ? 'badge-medium' : 'badge-easy'}`}>
                {s.urgencyLevel}
              </span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Weak Areas */}
          <div className="card">
            <div className="card-title">⚠ Weak Areas</div>
            {weakAreas.length === 0
              ? <div className="alert alert-success">No weak areas detected!</div>
              : weakAreas.map(t => (
                <div key={t.id} style={{
                  padding: '10px 12px', borderRadius: 8, marginBottom: 8,
                  background: '#fff1f2', borderLeft: '4px solid #ef4444'
                }}>
                  <div style={{ fontWeight: 600, color: '#991b1b' }}>{t.name}</div>
                  <div style={{ fontSize: 12, color: '#dc2626' }}>Last score: {t.lastScore}% · Needs revision</div>
                </div>
              ))
            }
          </div>

          {/* Missed Sessions */}
          <div className="card">
            <div className="card-title" style={{ display: 'flex', justifyContent: 'space-between' }}>
              📅 Missed Sessions
              {missedSessions.length > 0 && (
                <button className="btn btn-primary btn-sm" onClick={handleReschedule} disabled={rescheduling}>
                  {rescheduling ? '...' : '🔄 Reschedule All'}
                </button>
              )}
            </div>
            {missedSessions.length === 0
              ? <div className="alert alert-success">No missed sessions!</div>
              : missedSessions.map(s => (
                <div key={s.id} style={{
                  padding: '10px 12px', borderRadius: 8, marginBottom: 8,
                  background: '#fffbeb', borderLeft: '4px solid #f59e0b'
                }}>
                  <div style={{ fontWeight: 600 }}>{s.subjectName}</div>
                  <div style={{ fontSize: 12, color: '#92400e' }}>
                    {s.topicName} · {s.date} · {s.durationMinutes} min
                    {s.rescheduled && <span style={{ marginLeft: 6, color: '#15803d' }}>✓ Rescheduled</span>}
                  </div>
                </div>
              ))
            }
          </div>

          {/* AI Formula Explainer */}
          <div className="card" style={{ background: '#f8fafc' }}>
            <div className="card-title">🧮 How AI Scoring Works</div>
            <div style={{ fontSize: 12, lineHeight: 1.8, color: '#475569' }}>
              <div><strong>Priority Score</strong> = (0.6 × Urgency) + (0.25 × Difficulty) + (0.15 × Progress Gap)</div>
              <div style={{ marginTop: 8 }}>
                <strong>Urgency</strong>: 10 − (daysLeft ÷ 3), max 10<br />
                <strong>Difficulty</strong>: Easy=3, Medium=6, Hard=10<br />
                <strong>Progress Gap</strong>: (100 − completion%) ÷ 10
              </div>
              <div style={{ marginTop: 8 }}>
                <strong>Weak Area</strong>: topic score &lt; 50% → boosted in next session<br />
                <strong>Missed task</strong>: auto-rescheduled to tomorrow
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
