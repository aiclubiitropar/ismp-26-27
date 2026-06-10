"use client";

import { useEffect, useState } from 'react';

export default function AdminPage() {
  const [state, setState] = useState(null);
  const [isAuth, setIsAuth] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const fetchState = async () => {
    if (!isAuth) return;
    try {
      const res = await fetch('/api/state');
      setState(await res.json());
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (sessionStorage.getItem('admin_auth') === 'true') {
      setIsAuth(true);
    }
  }, []);

  useEffect(() => {
    if (!isAuth) return;
    fetchState();
    const int = setInterval(fetchState, 1000);
    return () => clearInterval(int);
  }, [isAuth]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (data.success) {
        setIsAuth(true);
        sessionStorage.setItem('admin_auth', 'true');
      } else {
        setAuthError(data.error || 'Invalid password');
      }
    } catch (e) {
      setAuthError('Connection error');
    }
  };

  const sendAction = async (action, extra = {}) => {
    await fetch('/api/state', {
      method: 'POST',
      body: JSON.stringify({ action, ...extra })
    });
    fetchState();
  };

  if (!isAuth) {
    return (
      <main style={{ padding: "2rem", display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <form onSubmit={handleLogin} className="glass" style={{ padding: "2rem", borderRadius: "12px", width: "100%", maxWidth: "400px", border: "1px solid rgba(0,0,0,0.1)" }}>
          <h1 style={{ fontSize: "2rem", marginBottom: "1.5rem", color: "var(--primary)", textAlign: "center" }}>Admin Login</h1>
          <input 
            type="password" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            placeholder="Enter Admin Password" 
            style={{ width: "100%", padding: "1rem", fontSize: "1.2rem", borderRadius: "8px", border: "1px solid var(--text-muted)", marginBottom: "1rem", background: "var(--surface)", color: "var(--text-main)" }}
          />
          {authError && <p style={{ color: "#ef4444", marginBottom: "1rem", textAlign: "center", fontWeight: "bold" }}>{authError}</p>}
          <button type="submit" className="btn btn-primary" style={{ width: "100%", padding: "1rem", fontSize: "1.2rem" }}>Login</button>
        </form>
      </main>
    );
  }

  if (!state) return <div style={{ padding: "2rem", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", color: "var(--primary)" }}>Loading API state...</div>;

  return (
    <main style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto", color: "var(--text-main)", minHeight: "100vh" }}>
      <h1 style={{ fontSize: "3rem", marginBottom: "2rem", color: "var(--primary)", fontWeight: "800" }}>Admin Dashboard</h1>
      
      <div className="glass" style={{ padding: "2rem", marginBottom: "2rem", border: "1px solid rgba(0,0,0,0.1)" }}>
        <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>Current Phase: <span style={{ color: "var(--accent)" }}>{state.phase}</span> | Round: <span style={{ color: "var(--primary)" }}>{state.round || 1}</span></h2>
        
        <div style={{ display: "flex", gap: "1rem", marginTop: "1.5rem", flexWrap: "wrap" }}>
          {(() => {
            const allReady = state.players.length > 0 && state.players.every(p => p.ready);
            return (
              <>
                <button className="btn" onClick={() => sendAction('SET_PHASE', { phase: 'LOBBY' })}>Return to Lobby</button>
                <button className="btn btn-primary" onClick={() => sendAction('SET_PHASE', { phase: 'TRAINING' })}>Start Training</button>
                {state.phase !== 'RACING' ? (
                  <button 
                    className="btn btn-primary" 
                    style={{ background: "var(--secondary)", cursor: "pointer" }} 
                    onClick={() => sendAction('SET_PHASE', { phase: 'RACING' })}
                    title="Start the race!"
                  >
                    Start Race {allReady ? "🏁" : " (Force Start)"}
                  </button>
                ) : (
                  <button 
                    className="btn btn-primary" 
                    style={{ background: "#ef4444", cursor: "pointer" }} 
                    onClick={() => sendAction('SET_PHASE', { phase: 'RESULTS' })}
                    title="Stop the race immediately and show rankings!"
                  >
                    End Race & Show Leaderboard 🛑
                  </button>
                )}
                
                {state.phase === 'RESULTS' && (
                  <button className="btn btn-primary" style={{ background: "#eab308", color: "white", fontWeight: "bold" }} onClick={() => sendAction('NEXT_ROUND')}>
                    🏆 Start Next Round (Keep Brains)
                  </button>
                )}

                <button className="btn" style={{ background: "#ef4444", color: "white" }} onClick={() => sendAction('RESET')}>Reset Server</button>
              </>
            );
          })()}
        </div>

        <div style={{ marginTop: "1.5rem", padding: "1rem", background: "rgba(0,0,0,0.05)", borderRadius: "8px" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "0.8rem", cursor: "pointer" }}>
            <input 
              type="checkbox" 
              checked={state.includeIotaCuster !== false} 
              onChange={(e) => sendAction('TOGGLE_IOTA_CUSTER', { enabled: e.target.checked })}
              style={{ width: "20px", height: "20px", cursor: "pointer" }}
            />
            <span style={{ fontSize: "1.1rem", fontWeight: "bold", color: "var(--text)" }}>Include "Iota Custer" (Boss Bot) in Main Race</span>
          </label>
        </div>

      </div>

      <div className="glass" style={{ padding: "2rem", border: "1px solid rgba(0,0,0,0.1)" }}>
        <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>Connected Players ({state.players.length})</h2>
        <ul style={{ marginTop: "1rem", listStyle: "none", padding: 0 }}>
          {state.players.map(p => (
            <li key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem", background: "var(--surface)", marginBottom: "0.5rem", borderRadius: "8px", border: "1px solid var(--surface-light)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: p.color, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}></div>
                <strong style={{ fontSize: "1.2rem" }}>{p.name}</strong>
                <span style={{ color: "var(--accent)", fontWeight: "bold" }}>{p.overallScore || 0} pts</span>
              </div>
              <div>
                {p.status === 'WAITING_NEXT_ROUND' ? (
                  <span style={{ color: "#ef4444", fontWeight: "bold" }}>In Lobby (Waiting)</span>
                ) : p.ready ? (
                  <span style={{ color: "var(--primary)", fontWeight: "bold" }}>Trained ✓</span>
                ) : (
                  <span style={{ color: "var(--text-muted)" }}>Waiting...</span>
                )}
              </div>
            </li>
          ))}
          {state.players.length === 0 && (
            <div style={{ color: "var(--text-muted)", fontStyle: "italic", padding: "1rem 0" }}>No players connected. Open localhost:3000 in another tab to join.</div>
          )}
        </ul>
      </div>
    </main>
  );
}
