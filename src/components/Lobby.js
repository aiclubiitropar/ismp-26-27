"use client";

import { useState, useEffect } from 'react';
import { useGame } from '@/context/GameContext';

export default function Lobby() {
  const { playerId, playerColor, serverState } = useGame();
  const [name, setName] = useState('');
  const [isMounted, setIsMounted] = useState(false);
  const [localJoined, setLocalJoined] = useState(false);

  const isJoined = localJoined || (serverState?.players?.some(p => p.id === playerId));

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleJoin = async () => {
    if (!name.trim() || !playerId) return;
    await fetch('/api/state', {
      method: 'POST',
      body: JSON.stringify({
        action: 'JOIN',
        player: { id: playerId, name, color: playerColor }
      })
    });
    setLocalJoined(true);
  };

  return (
    <div className="glass" style={{ padding: "3rem", textAlign: "center", maxWidth: "600px", margin: "0 auto", border: "1px solid rgba(0,0,0,0.1)" }}>
      <h2 style={{ marginBottom: "2rem", fontSize: "2.5rem", color: "var(--primary)" }}>Multiplayer Lobby</h2>
      
      {!isJoined ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", alignItems: "center" }}>
          <div style={{ width: "60px", height: "60px", borderRadius: "50%", background: isMounted ? playerColor : "transparent", boxShadow: "0 4px 10px rgba(0,0,0,0.2)", marginBottom: "-0.5rem" }} title="Your randomly assigned color" />
          <h2 style={{ fontSize: "1.5rem", color: "var(--text-main)" }}>Enter your dog's name</h2>
          <input 
            type="text" 
            value={name} 
            onChange={e => setName(e.target.value)} 
            placeholder="e.g. Sparky"
            style={{ padding: "1rem", fontSize: "1.2rem", borderRadius: "12px", border: "2px solid var(--primary)", width: "100%", maxWidth: "300px", textAlign: "center", background: "var(--surface)", color: "var(--text-main)" }}
          />
          <button className="btn btn-primary" style={{ width: "100%", maxWidth: "300px", fontSize: "1.2rem", padding: "1rem" }} onClick={handleJoin} disabled={!name.trim()}>Join Game</button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
          {serverState?.players?.find(p => p.id === playerId)?.status === 'WAITING_NEXT_ROUND' ? (
            <>
              <h2 style={{ color: "#ef4444" }}>Race has already begun!</h2>
              <p style={{ color: "var(--text-muted)" }}>Please wait in the lobby for the next round to start...</p>
            </>
          ) : (
            <>
              <h2 style={{ color: "var(--primary)" }}>Waiting in Lobby...</h2>
              <p style={{ color: "var(--text-muted)" }}>Get ready to train your dog!</p>
            </>
          )}
          <div style={{ width: "80px", height: "80px", borderRadius: "50%", background: playerColor, boxShadow: "0 10px 25px rgba(0,0,0,0.2)" }}></div>

          <div style={{ marginTop: "2rem", textAlign: "left", background: "var(--surface)", padding: "1.5rem", borderRadius: "8px", border: "1px solid var(--surface-light)" }}>
            <h4 style={{ color: "var(--text-main)", marginBottom: "1rem" }}>Players Connected ({serverState?.players?.length || 0}):</h4>
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {serverState?.players?.map(p => (
                <li key={p.id} style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.8rem", fontSize: "1.1rem" }}>
                  <span style={{ display: "inline-block", width: "20px", height: "20px", borderRadius: "50%", background: p.color, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}></span>
                  <span style={{ color: "var(--text-main)", fontWeight: "500" }}>{p.name}</span>
                  {p.id === playerId && <span style={{ color: "var(--primary)", fontSize: "0.9rem" }}>(You)</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
