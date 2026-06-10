"use client";

import { createContext, useContext, useState, useEffect } from 'react';

export const GAME_STATES = {
  LOBBY: 'LOBBY',
  SANDBOX: 'TRAINING', // Server phase is TRAINING
  ARENA: 'RACING', // Server phase is RACING
  RESULTS: 'RESULTS'
};

export const PREDEFINED_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#10b981', 
  '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', 
  '#a855f7', '#d946ef', '#ec4899', '#f43f5e'
];

const GameContext = createContext();

export function GameProvider({ children }) {
  const [gameState, setGameState] = useState(GAME_STATES.LOBBY);
  
  const [playerId, setPlayerId] = useState(null);
  const [playerColor, setPlayerColor] = useState(PREDEFINED_COLORS[0]);
  const [serverState, setServerState] = useState(null);

  const [petConfig, setPetConfig] = useState({
    curiosity: 0.5, 
    greed: 0.9,     
    muscle: 5,      
    agility: 10,    
    senses: 0.5     
  });

  useEffect(() => {
    setPetConfig({
      curiosity: Math.random(), 
      greed: Math.random(),     
      muscle: Math.floor(Math.random() * 20) + 1,      
      agility: Math.floor(Math.random() * 20) + 1,    
      senses: Math.random()
    });
  }, []);
  
  const [trainedAgent, setTrainedAgent] = useState(null);
  const [scores, setScores] = useState({ survival: 0, speed: 0, efficiency: 0, total: 0 });

  useEffect(() => {
    const storedId = sessionStorage.getItem('dog_racer_id');
    const storedColor = sessionStorage.getItem('dog_racer_color');
    
    if (storedId) {
      setPlayerId(storedId);
    } else {
      const id = Math.random().toString(36).substring(2, 9);
      sessionStorage.setItem('dog_racer_id', id);
      setPlayerId(id);
    }
    
    if (storedColor && PREDEFINED_COLORS.includes(storedColor)) {
      setPlayerColor(storedColor);
    } else if (storedColor) {
      // Legacy hsl color handling
      setPlayerColor(storedColor);
    } else {
      const randomColor = PREDEFINED_COLORS[Math.floor(Math.random() * PREDEFINED_COLORS.length)];
      sessionStorage.setItem('dog_racer_color', randomColor);
      setPlayerColor(randomColor);
    }
  }, []);

  // Sync color from server if the server had to assign a fallback to avoid collisions!
  useEffect(() => {
    if (serverState && playerId) {
      const me = serverState.players?.find(p => p.id === playerId);
      if (me && me.color && me.color !== playerColor) {
        setPlayerColor(me.color);
        sessionStorage.setItem('dog_racer_color', me.color);
      }
    }
  }, [serverState, playerId, playerColor]);

  // Poll server state every 1 second
  useEffect(() => {
    const poll = async () => {
      try {
        const res = await fetch('/api/state');
        const data = await res.json();
        setServerState(data);
        
        // Sync local game state to server phase if it's different,
        // BUT ONLY if the player has actually joined the server!
        const me = data.players?.find(p => p.id === playerId);
        const amIJoined = !!me;
        
        let targetState = GAME_STATES.LOBBY;
        if (amIJoined) {
          if (me.status === 'WAITING_NEXT_ROUND') {
            targetState = GAME_STATES.LOBBY;
          } else {
            targetState = data.phase;
          }
        }
        
        if (targetState !== gameState) {
          setGameState(targetState);
        }
      } catch (e) {
        console.error("Failed to fetch state", e);
      }
    };
    const interval = setInterval(poll, 1000);
    return () => clearInterval(interval);
  }, [gameState, playerId]);

  return (
    <GameContext.Provider value={{ 
      gameState, setGameState, 
      petConfig, setPetConfig, 
      trainedAgent, setTrainedAgent,
      scores, setScores,
      playerId, playerColor, serverState
    }}>
      {children}
    </GameContext.Provider>
  );
}

export const useGame = () => useContext(GameContext);
