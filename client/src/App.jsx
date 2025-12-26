import { useState } from 'react';
import IntakeForm from './components/IntakeForm';
import AdminQueue from './components/AdminQueue';

function App() {
  const [view, setView] = useState('public');

  return (
    <div className="container">
      <nav style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', justifyContent: 'center' }}>
        <button
          onClick={() => setView('public')}
          className={view === 'public' ? 'btn-primary' : ''}
          style={view !== 'public' ? { color: 'var(--text-muted)', background: 'transparent' } : {}}
        >
          Public Form
        </button>
        <button
          onClick={() => setView('admin')}
          className={view === 'admin' ? 'btn-primary' : ''}
          style={view !== 'admin' ? { color: 'var(--text-muted)', background: 'transparent' } : {}}
        >
          Admin Queue
        </button>
      </nav>

      {view === 'public' ? <IntakeForm /> : <AdminQueue />}
    </div>
  );
}

export default App;
