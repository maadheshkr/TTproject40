import React, { useState, useEffect } from 'react';
import attendanceService from '../services/attendanceService';
import { GraduationCap, Plus, X, Trash2, AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';

const AttendancePage = () => {
  const [records, setRecords] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subject: '', totalClasses: '', attendedClasses: '' });
  const [editSubject, setEditSubject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      const res = await attendanceService.getAllAttendance();
      setRecords(res.data);
    } catch (err) {
      setError('Failed to load attendance.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await attendanceService.addOrUpdateAttendance({
        subject: form.subject,
        totalClasses: parseInt(form.totalClasses),
        attendedClasses: parseInt(form.attendedClasses),
      });
      setForm({ subject: '', totalClasses: '', attendedClasses: '' });
      setShowForm(false);
      setEditSubject(null);
      fetchAttendance();
    } catch (err) {
      setError('Failed to save attendance.');
    }
  };

  const handleEdit = (record) => {
    setEditSubject(record.subject);
    setForm({
      subject: record.subject,
      totalClasses: record.totalClasses.toString(),
      attendedClasses: record.attendedClasses.toString(),
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await attendanceService.deleteAttendance(id);
      fetchAttendance();
    } catch (err) {
      setError('Failed to delete record.');
    }
  };

  const getStatusInfo = (pct) => {
    if (pct >= 85) return { color: 'var(--success)', label: 'Safe', icon: <CheckCircle size={16} />, class: 'success' };
    if (pct >= 75) return { color: 'var(--warning)', label: 'Warning', icon: <AlertCircle size={16} />, class: 'warning' };
    return { color: 'var(--error)', label: 'Danger', icon: <AlertTriangle size={16} />, class: 'danger' };
  };

  // Overall stats
  const totalClasses = records.reduce((s, r) => s + r.totalClasses, 0);
  const totalAttended = records.reduce((s, r) => s + r.attendedClasses, 0);
  const overallPct = totalClasses > 0 ? ((totalAttended / totalClasses) * 100).toFixed(1) : 0;
  const dangerSubjects = records.filter((r) => {
    const pct = r.totalClasses > 0 ? (r.attendedClasses / r.totalClasses) * 100 : 100;
    return pct < 75;
  });

  if (loading) return <div className="page-loader">Loading attendance...</div>;

  return (
    <div className="page-container">
      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">
            <GraduationCap size={32} /> Attendance Tracker
          </h1>
          <p className="text-muted">Monitor your class attendance and stay above minimum requirements</p>
        </div>
        <button className="btn btn-primary btn-icon" onClick={() => { setShowForm(true); setEditSubject(null); setForm({ subject: '', totalClasses: '', attendedClasses: '' }); }}>
          <Plus size={20} /> Add Subject
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Stats Row */}
      <div className="stats-row animate-fade-in">
        <div className="stat-mini-card">
          <span className="stat-mini-number">{overallPct}%</span>
          <span className="stat-mini-label">Overall</span>
        </div>
        <div className="stat-mini-card">
          <span className="stat-mini-number">{records.length}</span>
          <span className="stat-mini-label">Subjects</span>
        </div>
        <div className="stat-mini-card">
          <span className={`stat-mini-number ${dangerSubjects.length > 0 ? 'text-danger' : 'text-success'}`}>{dangerSubjects.length}</span>
          <span className="stat-mini-label">Below 75%</span>
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content glass-container animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editSubject ? 'Update Attendance' : 'Add Subject'}</h2>
              <button className="modal-close" onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Subject *</label>
                <input type="text" className="form-control" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required placeholder="e.g. Data Structures" readOnly={!!editSubject} />
              </div>
              <div className="form-group">
                <label>Total Classes *</label>
                <input type="number" className="form-control" min="0" value={form.totalClasses} onChange={(e) => setForm({ ...form, totalClasses: e.target.value })} required placeholder="e.g. 40" />
              </div>
              <div className="form-group">
                <label>Attended Classes *</label>
                <input type="number" className="form-control" min="0" value={form.attendedClasses} onChange={(e) => setForm({ ...form, attendedClasses: e.target.value })} required placeholder="e.g. 35" />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-primary">{editSubject ? 'Update' : 'Add'} Subject</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Attendance Cards */}
      {records.length === 0 ? (
        <div className="empty-state glass-container animate-fade-in">
          <GraduationCap size={48} className="text-muted" />
          <h3>No subjects added</h3>
          <p className="text-muted">Add your first subject to start tracking attendance!</p>
        </div>
      ) : (
        <div className="attendance-grid">
          {records.map((record, index) => {
            const pct = record.totalClasses > 0 ? ((record.attendedClasses / record.totalClasses) * 100).toFixed(1) : 0;
            const statusInfo = getStatusInfo(parseFloat(pct));
            const circumference = 2 * Math.PI * 40;
            const offset = circumference - (parseFloat(pct) / 100) * circumference;

            return (
              <div key={record.id} className="glass-container attendance-card animate-fade-in" style={{ animationDelay: `${index * 0.08}s` }}>
                <div className="attendance-card-top">
                  <div className="progress-ring-container">
                    <svg width="100" height="100" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
                      <circle
                        cx="50" cy="50" r="40" fill="none"
                        stroke={statusInfo.color}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        transform="rotate(-90 50 50)"
                        style={{ transition: 'stroke-dashoffset 0.8s ease' }}
                      />
                    </svg>
                    <span className="progress-ring-text">{pct}%</span>
                  </div>
                  <div className="attendance-info">
                    <h3>{record.subject}</h3>
                    <p className="text-muted">{record.attendedClasses} / {record.totalClasses} classes</p>
                    <span className={`badge badge-${statusInfo.class}`}>
                      {statusInfo.icon} {statusInfo.label}
                    </span>
                  </div>
                </div>
                <div className="attendance-card-actions">
                  <button className="icon-btn" onClick={() => handleEdit(record)} title="Edit">
                    <Plus size={16} /> Update
                  </button>
                  <button className="icon-btn icon-btn-danger" onClick={() => handleDelete(record.id)} title="Delete">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AttendancePage;
