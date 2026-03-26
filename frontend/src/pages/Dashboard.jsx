import React, { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import taskService from '../services/taskService';
import studyService from '../services/studyService';
import attendanceService from '../services/attendanceService';
import { ListChecks, BookOpen, GraduationCap, TrendingUp, CheckCircle, Clock, AlertTriangle, ArrowRight } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [tasksRes, sessionsRes, attendanceRes] = await Promise.all([
          taskService.getAllTasks(),
          studyService.getAllSessions(),
          attendanceService.getAllAttendance(),
        ]);
        setTasks(tasksRes.data);
        setSessions(sessionsRes.data);
        setAttendance(attendanceRes.data);
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  // Task stats
  const pendingTasks = tasks.filter((t) => !t.completed).length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const overdueTasks = tasks.filter((t) => {
    if (!t.dueDate || t.completed) return false;
    return new Date(t.dueDate) < new Date(new Date().toDateString());
  }).length;

  // Study stats (this week)
  const today = new Date();
  const dayOfWeek = today.getDay();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  startOfWeek.setHours(0, 0, 0, 0);
  const startStr = startOfWeek.toISOString().split('T')[0];
  const todayStr = today.toISOString().split('T')[0];

  const weekSessions = sessions.filter((s) => s.date >= startStr && s.date <= todayStr);
  const weekMinutes = weekSessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const weekHours = (weekMinutes / 60).toFixed(1);
  const totalStudyHours = (sessions.reduce((sum, s) => sum + s.durationMinutes, 0) / 60).toFixed(1);

  // Attendance stats
  const totalClasses = attendance.reduce((s, r) => s + r.totalClasses, 0);
  const totalAttended = attendance.reduce((s, r) => s + r.attendedClasses, 0);
  const overallPct = totalClasses > 0 ? ((totalAttended / totalClasses) * 100).toFixed(1) : 0;
  const dangerSubjects = attendance.filter((r) => {
    const pct = r.totalClasses > 0 ? (r.attendedClasses / r.totalClasses) * 100 : 100;
    return pct < 75;
  });

  // Greeting based on time of day
  const hour = today.getHours();
  let greeting = 'Good morning';
  if (hour >= 12 && hour < 17) greeting = 'Good afternoon';
  else if (hour >= 17) greeting = 'Good evening';

  if (loading) return <div className="page-loader">Loading dashboard...</div>;

  return (
    <div className="page-container">
      {/* Hero Welcome */}
      <header className="glass-container dashboard-hero animate-fade-in">
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
            {greeting}, <span className="text-gradient">{user?.username}</span>! 👋
          </h1>
          <p className="text-muted" style={{ fontSize: '1.1rem' }}>Here's your productivity overview for today.</p>
        </div>
        <div className="hero-date">
          {today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </div>
      </header>

      {/* Stat Cards */}
      <div className="dashboard-stats">
        <Link to="/study" className="stat-card glass-container animate-fade-in" style={{ animationDelay: '0.1s', textDecoration: 'none' }}>
          <div className="stat-card-icon stat-icon-blue"><BookOpen size={24} /></div>
          <div className="stat-card-body">
            <span className="stat-card-value">{weekHours}h</span>
            <span className="stat-card-label">Study This Week</span>
          </div>
          <TrendingUp size={18} className="stat-card-arrow" />
        </Link>

        <Link to="/tasks" className="stat-card glass-container animate-fade-in" style={{ animationDelay: '0.15s', textDecoration: 'none' }}>
          <div className="stat-card-icon stat-icon-purple"><ListChecks size={24} /></div>
          <div className="stat-card-body">
            <span className="stat-card-value">{pendingTasks}</span>
            <span className="stat-card-label">Pending Tasks</span>
          </div>
          <ArrowRight size={18} className="stat-card-arrow" />
        </Link>

        <Link to="/tasks" className="stat-card glass-container animate-fade-in" style={{ animationDelay: '0.2s', textDecoration: 'none' }}>
          <div className="stat-card-icon stat-icon-green"><CheckCircle size={24} /></div>
          <div className="stat-card-body">
            <span className="stat-card-value">{completedTasks}</span>
            <span className="stat-card-label">Completed Tasks</span>
          </div>
          <ArrowRight size={18} className="stat-card-arrow" />
        </Link>

        <Link to="/attendance" className="stat-card glass-container animate-fade-in" style={{ animationDelay: '0.25s', textDecoration: 'none' }}>
          <div className="stat-card-icon stat-icon-amber"><GraduationCap size={24} /></div>
          <div className="stat-card-body">
            <span className="stat-card-value">{overallPct}%</span>
            <span className="stat-card-label">Attendance</span>
          </div>
          <ArrowRight size={18} className="stat-card-arrow" />
        </Link>
      </div>

      {/* Detail Panels */}
      <div className="dashboard-grid">
        {/* Upcoming Tasks */}
        <div className="glass-container animate-fade-in" style={{ animationDelay: '0.3s' }}>
          <div className="panel-header">
            <h3><ListChecks size={20} /> Upcoming Tasks</h3>
            <Link to="/tasks" className="text-primary" style={{ fontSize: '0.9rem' }}>View All <ArrowRight size={14} /></Link>
          </div>
          {tasks.filter((t) => !t.completed).length === 0 ? (
            <p className="text-muted" style={{ textAlign: 'center', padding: '2rem 0' }}>No pending tasks! 🎉</p>
          ) : (
            <div className="dashboard-task-list">
              {tasks.filter((t) => !t.completed).slice(0, 5).map((task) => {
                const dueStat = task.dueDate && new Date(task.dueDate) < new Date(new Date().toDateString()) ? 'overdue' : task.dueDate && (new Date(task.dueDate) - new Date(new Date().toDateString())) / 86400000 <= 2 ? 'soon' : 'future';
                return (
                  <div key={task.id} className="dashboard-task-item">
                    <div>
                      <span className="dashboard-task-title">{task.title}</span>
                      {task.dueDate && (
                        <span className={`badge badge-${dueStat}`} style={{ marginLeft: '0.5rem', fontSize: '0.7rem' }}>
                          {dueStat === 'overdue' && <AlertTriangle size={10} />}
                          {dueStat === 'soon' && <Clock size={10} />}
                          {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Attendance Alerts */}
        <div className="glass-container animate-fade-in" style={{ animationDelay: '0.35s' }}>
          <div className="panel-header">
            <h3><GraduationCap size={20} /> Attendance Status</h3>
            <Link to="/attendance" className="text-primary" style={{ fontSize: '0.9rem' }}>View All <ArrowRight size={14} /></Link>
          </div>
          {attendance.length === 0 ? (
            <p className="text-muted" style={{ textAlign: 'center', padding: '2rem 0' }}>No subjects tracked yet.</p>
          ) : (
            <div className="dashboard-attendance-list">
              {attendance.map((record) => {
                const pct = record.totalClasses > 0 ? ((record.attendedClasses / record.totalClasses) * 100).toFixed(1) : 0;
                const statusClass = pct >= 85 ? 'success' : pct >= 75 ? 'warning' : 'danger';
                return (
                  <div key={record.id} className="dashboard-attendance-item">
                    <span>{record.subject}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div className="mini-progress-track">
                        <div className={`mini-progress-fill mini-fill-${statusClass}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className={`badge badge-${statusClass}`}>{pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Overdue Alert */}
      {overdueTasks > 0 && (
        <div className="alert alert-danger animate-fade-in" style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <AlertTriangle size={20} />
          You have <strong>{overdueTasks} overdue task{overdueTasks > 1 ? 's' : ''}</strong>! Head to <Link to="/tasks" className="text-primary" style={{ fontWeight: 600 }}>Tasks</Link> to catch up.
        </div>
      )}

      {dangerSubjects.length > 0 && (
        <div className="alert alert-danger animate-fade-in" style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <AlertTriangle size={20} />
          <span><strong>{dangerSubjects.length} subject{dangerSubjects.length > 1 ? 's' : ''}</strong> below 75% attendance: {dangerSubjects.map((s) => s.subject).join(', ')}</span>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
