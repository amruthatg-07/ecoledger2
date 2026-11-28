import React from 'react';
import PlannerDashboard from './components/PlannerDashboard';

export default function App() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f4f6f9' }}>
      <nav style={{ padding: '15px 30px', backgroundColor: '#1e2d2f', color: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '500' }}>🌲 Eco-Ledger: Regional Planning System</h2>
      </nav>
      <main style={{ padding: '30px' }}>
        <PlannerDashboard />
      </main>
    </div>
  );
}
