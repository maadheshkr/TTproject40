import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogOut, Activity, ListChecks, BookOpen, GraduationCap, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { path: '/tasks', label: 'Tasks', icon: <ListChecks size={18} /> },
    { path: '/study', label: 'Study', icon: <BookOpen size={18} /> },
    { path: '/attendance', label: 'Attendance', icon: <GraduationCap size={18} /> },
  ];

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <Activity color="var(--primary)" size={28} />
        <span>SSP&A System</span>
      </Link>
      
      {user && (
        <div className="nav-links">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
            >
              {item.icon}
              <span className="nav-link-text">{item.label}</span>
            </Link>
          ))}
          <button className="btn btn-primary" onClick={handleLogout} style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
            <LogOut size={16} style={{ marginRight: '6px' }} />
            Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
