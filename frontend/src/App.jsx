import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import TasksPage from './pages/TasksPage';
import StudyPage from './pages/StudyPage';
import AttendancePage from './pages/AttendancePage';

import './index.css';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = React.useContext(AuthContext);

  if (loading) return <div className="page-loader">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return children;
};

const ProtectedLayout = ({ children }) => (
  <ProtectedRoute>
    <>
      <Navbar />
      {children}
    </>
  </ProtectedRoute>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
          <Route path="/tasks" element={<ProtectedLayout><TasksPage /></ProtectedLayout>} />
          <Route path="/study" element={<ProtectedLayout><StudyPage /></ProtectedLayout>} />
          <Route path="/attendance" element={<ProtectedLayout><AttendancePage /></ProtectedLayout>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
