import React, { useState, useEffect } from 'react';
import taskService from '../services/taskService';
import { Plus, Trash2, Edit3, Check, X, ListChecks, Clock, AlertTriangle } from 'lucide-react';

const TasksPage = () => {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', dueDate: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await taskService.getAllTasks();
      setTasks(res.data);
    } catch (err) {
      setError('Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      title: form.title,
      description: form.description,
      dueDate: form.dueDate || null,
      completed: editingTask ? editingTask.completed : false,
    };

    try {
      if (editingTask) {
        await taskService.updateTask(editingTask.id, payload);
      } else {
        await taskService.createTask(payload);
      }
      setForm({ title: '', description: '', dueDate: '' });
      setShowForm(false);
      setEditingTask(null);
      fetchTasks();
    } catch (err) {
      setError('Failed to save task.');
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      await taskService.updateTask(task.id, {
        title: task.title,
        description: task.description,
        dueDate: task.dueDate,
        completed: !task.completed,
      });
      fetchTasks();
    } catch (err) {
      setError('Failed to update task.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await taskService.deleteTask(id);
      fetchTasks();
    } catch (err) {
      setError('Failed to delete task.');
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || '',
      dueDate: task.dueDate || '',
    });
    setShowForm(true);
  };

  const getDueDateStatus = (dueDate) => {
    if (!dueDate) return 'none';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return 'overdue';
    if (diffDays <= 2) return 'soon';
    return 'future';
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'pending') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const pendingCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  if (loading) return <div className="page-loader">Loading tasks...</div>;

  return (
    <div className="page-container">
      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">
            <ListChecks size={32} /> Task Management
          </h1>
          <p className="text-muted">Organize and track your academic tasks</p>
        </div>
        <button className="btn btn-primary btn-icon" onClick={() => { setShowForm(true); setEditingTask(null); setForm({ title: '', description: '', dueDate: '' }); }}>
          <Plus size={20} /> New Task
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Stats Bar */}
      <div className="stats-row animate-fade-in">
        <div className="stat-mini-card">
          <span className="stat-mini-number">{tasks.length}</span>
          <span className="stat-mini-label">Total</span>
        </div>
        <div className="stat-mini-card">
          <span className="stat-mini-number text-warning">{pendingCount}</span>
          <span className="stat-mini-label">Pending</span>
        </div>
        <div className="stat-mini-card">
          <span className="stat-mini-number text-success">{completedCount}</span>
          <span className="stat-mini-label">Done</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs animate-fade-in">
        {['all', 'pending', 'completed'].map((f) => (
          <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Task Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content glass-container animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingTask ? 'Edit Task' : 'New Task'}</h2>
              <button className="modal-close" onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title *</label>
                <input type="text" className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="e.g. Complete Math Assignment" />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea className="form-control" rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional details..." />
              </div>
              <div className="form-group">
                <label>Due Date</label>
                <input type="date" className="form-control" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-primary">{editingTask ? 'Update' : 'Create'} Task</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task List */}
      <div className="task-list">
        {filteredTasks.length === 0 ? (
          <div className="empty-state glass-container animate-fade-in">
            <ListChecks size={48} className="text-muted" />
            <h3>No tasks yet</h3>
            <p className="text-muted">Click "New Task" to get started!</p>
          </div>
        ) : (
          filteredTasks.map((task, index) => {
            const status = getDueDateStatus(task.dueDate);
            return (
              <div key={task.id} className={`task-card glass-container animate-fade-in ${task.completed ? 'task-completed' : ''}`} style={{ animationDelay: `${index * 0.05}s` }}>
                <div className="task-card-left">
                  <button className={`task-check ${task.completed ? 'checked' : ''}`} onClick={() => handleToggleComplete(task)} title={task.completed ? 'Mark incomplete' : 'Mark complete'}>
                    {task.completed && <Check size={14} />}
                  </button>
                  <div className="task-info">
                    <h3 className={task.completed ? 'task-title-done' : ''}>{task.title}</h3>
                    {task.description && <p className="text-muted task-desc">{task.description}</p>}
                    {task.dueDate && (
                      <span className={`task-due badge badge-${status}`}>
                        {status === 'overdue' && <AlertTriangle size={12} />}
                        {status === 'soon' && <Clock size={12} />}
                        Due: {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    )}
                  </div>
                </div>
                <div className="task-actions">
                  <button className="icon-btn" onClick={() => handleEdit(task)} title="Edit"><Edit3 size={16} /></button>
                  <button className="icon-btn icon-btn-danger" onClick={() => handleDelete(task.id)} title="Delete"><Trash2 size={16} /></button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default TasksPage;
