import React, { useState, useEffect } from 'react';
import studyService from '../services/studyService';
import { BookOpen, Plus, X, Clock, TrendingUp } from 'lucide-react';

const StudyPage = () => {
  const [sessions, setSessions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subject: '', durationMinutes: '', date: new Date().toISOString().split('T')[0] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const res = await studyService.getAllSessions();
      setSessions(res.data);
    } catch (err) {
      setError('Failed to load study sessions.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await studyService.logSession({
        subject: form.subject,
        durationMinutes: parseInt(form.durationMinutes),
        date: form.date,
      });
      setForm({ subject: '', durationMinutes: '', date: new Date().toISOString().split('T')[0] });
      setShowForm(false);
      fetchSessions();
    } catch (err) {
      setError('Failed to log session.');
    }
  };

  // Weekly stats
  const getWeeklyData = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    startOfWeek.setHours(0, 0, 0, 0);

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weekData = days.map((label, i) => {
      const dayDate = new Date(startOfWeek);
      dayDate.setDate(startOfWeek.getDate() + i);
      const dateStr = dayDate.toISOString().split('T')[0];
      const dayMinutes = sessions
        .filter((s) => s.date === dateStr)
        .reduce((sum, s) => sum + s.durationMinutes, 0);
      return { label, minutes: dayMinutes };
    });
    return weekData;
  };

  const weeklyData = getWeeklyData();
  const maxMinutes = Math.max(...weeklyData.map((d) => d.minutes), 60);
  const totalWeekMinutes = weeklyData.reduce((sum, d) => sum + d.minutes, 0);
  const totalHours = (totalWeekMinutes / 60).toFixed(1);

  // Subject breakdown
  const subjectMap = {};
  sessions.forEach((s) => {
    subjectMap[s.subject] = (subjectMap[s.subject] || 0) + s.durationMinutes;
  });
  const subjects = Object.entries(subjectMap).sort((a, b) => b[1] - a[1]);
  const totalAllMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);

  if (loading) return <div className="page-loader">Loading study data...</div>;

  return (
    <div className="page-container">
      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">
            <BookOpen size={32} /> Study Sessions
          </h1>
          <p className="text-muted">Track your study hours and build consistency</p>
        </div>
        <button className="btn btn-primary btn-icon" onClick={() => setShowForm(true)}>
          <Plus size={20} /> Log Session
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Stats Row */}
      <div className="stats-row animate-fade-in">
        <div className="stat-mini-card">
          <span className="stat-mini-number">{totalHours}h</span>
          <span className="stat-mini-label">This Week</span>
        </div>
        <div className="stat-mini-card">
          <span className="stat-mini-number">{sessions.length}</span>
          <span className="stat-mini-label">Total Sessions</span>
        </div>
        <div className="stat-mini-card">
          <span className="stat-mini-number">{subjects.length}</span>
          <span className="stat-mini-label">Subjects</span>
        </div>
      </div>

      {/* Weekly Chart & Subject Breakdown */}
      <div className="study-grid animate-fade-in">
        {/* Bar Chart */}
        <div className="glass-container">
          <h3 style={{ marginBottom: '1.5rem' }}>
            <TrendingUp size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Weekly Overview
          </h3>
          <div className="bar-chart">
            {weeklyData.map((day, i) => (
              <div key={i} className="bar-col">
                <span className="bar-value">{day.minutes > 0 ? `${day.minutes}m` : ''}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ height: `${(day.minutes / maxMinutes) * 100}%` }}
                  />
                </div>
                <span className="bar-label">{day.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Subject Breakdown */}
        <div className="glass-container">
          <h3 style={{ marginBottom: '1.5rem' }}>
            <BookOpen size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Subject Breakdown
          </h3>
          {subjects.length === 0 ? (
            <p className="text-muted">No sessions logged yet.</p>
          ) : (
            <div className="subject-list">
              {subjects.map(([subject, minutes]) => {
                const pct = totalAllMinutes > 0 ? ((minutes / totalAllMinutes) * 100).toFixed(0) : 0;
                return (
                  <div key={subject} className="subject-row">
                    <div className="subject-header">
                      <span className="subject-name">{subject}</span>
                      <span className="subject-time">{(minutes / 60).toFixed(1)}h ({pct}%)</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Session Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content glass-container animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Log Study Session</h2>
              <button className="modal-close" onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Subject *</label>
                <input type="text" className="form-control" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required placeholder="e.g. Mathematics" />
              </div>
              <div className="form-group">
                <label>Duration (minutes) *</label>
                <input type="number" className="form-control" min="1" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })} required placeholder="e.g. 45" />
              </div>
              <div className="form-group">
                <label>Date *</label>
                <input type="date" className="form-control" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-primary">Log Session</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Recent Sessions Table */}
      <div className="glass-container animate-fade-in" style={{ marginTop: '2rem' }}>
        <h3 style={{ marginBottom: '1.5rem' }}>
          <Clock size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
          Recent Sessions
        </h3>
        {sessions.length === 0 ? (
          <div className="empty-state">
            <BookOpen size={48} className="text-muted" />
            <h3>No sessions yet</h3>
            <p className="text-muted">Log your first study session to start tracking!</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Duration</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {[...sessions].reverse().map((session) => (
                  <tr key={session.id}>
                    <td><span className="badge badge-primary">{session.subject}</span></td>
                    <td>{session.durationMinutes} min</td>
                    <td>{new Date(session.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudyPage;
