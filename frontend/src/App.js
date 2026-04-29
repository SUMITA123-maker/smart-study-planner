import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './components/Dashboard/Dashboard';
import Subjects from './components/Subjects/Subjects';
import Schedule from './components/Schedule/Schedule';
import Progress from './components/Progress/Progress';
import AIInsights from './components/AIInsights/AIInsights';
import DoubtSolverChat from './components/DoubtSolver/DoubtSolverChat';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app-layout">
        <aside className="sidebar">
          <div className="sidebar-logo">
            <span className="logo-icon">📚</span>
            <div>
              <div className="logo-title">StudyFlow AI</div>
              <div className="logo-sub">Smart Study Planner</div>
            </div>
          </div>

          <nav className="nav">
            <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              🏠 Dashboard
            </NavLink>
            <NavLink to="/subjects" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              📖 Subjects
            </NavLink>
            <NavLink to="/schedule" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              📅 Daily Schedule
            </NavLink>
            <NavLink to="/progress" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              📊 Progress
            </NavLink>
            <NavLink to="/ai" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              🤖 AI Insights
            </NavLink>
          </nav>
        </aside>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/subjects" element={<Subjects />} />
            <Route path="/schedule" element={<Schedule />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/ai" element={<AIInsights />} />
          </Routes>
        </main>

        {/* Smart Doubt Solver — floats over every page */}
        <DoubtSolverChat />

      </div>
    </Router>
  );
}

export default App;