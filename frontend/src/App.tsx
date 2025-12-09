import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { apiService } from './services/api';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import MaterialGenerator from './pages/MaterialGenerator';
import MaterialView from './pages/MaterialView';
import TestGenerator from './pages/TestGenerator';
import TestView from './pages/TestView';
import TestTaking from './pages/TestTaking';
import './App.css';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  if (!apiService.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function App() {
  return (
    <BrowserRouter>
      <div className="App">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/materials/generate"
            element={
              <ProtectedRoute>
                <MaterialGenerator />
              </ProtectedRoute>
            }
          />
          <Route
            path="/materials/:id"
            element={
              <ProtectedRoute>
                <MaterialView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tests/generate"
            element={
              <ProtectedRoute>
                <TestGenerator />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tests/:id"
            element={
              <ProtectedRoute>
                <TestView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tests/:id/take"
            element={
              <ProtectedRoute>
                <TestTaking />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
