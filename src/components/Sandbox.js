"use client";

import { useEffect, useState, useRef } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useGame, GAME_STATES } from "@/context/GameContext";
import { QLearningAgent, MAZE_ACTIONS, simulateMove, getManhattanDistance } from "@/lib/rl";
import { MAZE_WIDTH, MAZE_HEIGHT, START_STATE, GOAL_STATE, MAZE_WALLS } from "@/lib/mazeConfig";

import { Maze3D } from "./3d/Maze3D";
import { Dog3D } from "./3d/Dog3D";
import { Goal3D } from "./3d/Goal3D";

export default function Sandbox() {
  const { petConfig, setPetConfig, setGameState, playerId, serverState } = useGame();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isTrainingStarted, setIsTrainingStarted] = useState(false);
  
  const agentRef = useRef(null);
  const currentStateRef = useRef(START_STATE);
  const facingRef = useRef("RIGHT");
  const isTrainingStartedRef = useRef(false);
  const maze = { width: MAZE_WIDTH, height: MAZE_HEIGHT, walls: MAZE_WALLS };

  const [visualState, setVisualState] = useState(START_STATE);
  const [visualFacing, setVisualFacing] = useState("RIGHT");

  const startTraining = () => {
    setIsTrainingStarted(true);
    isTrainingStartedRef.current = true;
  };

  const finishTraining = async () => {
    if (agentRef.current && playerId && !isSubmitted) {
      agentRef.current.freeze();
      setIsSubmitted(true);
      await fetch('/api/state', {
        method: 'POST',
        body: JSON.stringify({
          action: 'SUBMIT_TRAINING',
          playerId,
          config: petConfig,
          qTable: agentRef.current.qTable
        })
      });
    }
  };

  const petConfigRef = useRef(petConfig);

  useEffect(() => {
    petConfigRef.current = petConfig;
  }, [petConfig]);

  useEffect(() => {
    agentRef.current = new QLearningAgent(MAZE_ACTIONS, {
      alpha: 0.1,
      gamma: petConfigRef.current.greed,
      epsilon: petConfigRef.current.curiosity
    });

    let animationFrameId;

    const simulateLoop = () => {
      const currentConfig = petConfigRef.current;
      
      if (agentRef.current && !agentRef.current.frozen) {
        agentRef.current.epsilon = currentConfig.curiosity;
        agentRef.current.gamma = currentConfig.greed;
      }

      const delayMs = Math.max(10, 300 - currentConfig.muscle * 14); 
      
      const runStep = () => {
        if (!isTrainingStartedRef.current || agentRef.current.frozen) return;

        let state = currentStateRef.current;
        let action = agentRef.current.chooseAction(state);
        let nextState = simulateMove(state, action, maze);
        
        let reward = -0.01;
        if (nextState === GOAL_STATE) {
          reward = 10;
        } else if (nextState === state) {
          reward = -0.5; // Wall hit
        } else {
          // Intermediate reward using Senses parameter
          const oldDist = getManhattanDistance(state, GOAL_STATE);
          const newDist = getManhattanDistance(nextState, GOAL_STATE);
          if (newDist < oldDist) {
            reward = 0.5 * currentConfig.senses;
          } else {
            reward = -0.1 * currentConfig.senses;
          }
        }

        agentRef.current.learn(state, action, reward, nextState);
        
        facingRef.current = action;

        if (nextState === GOAL_STATE) {
          currentStateRef.current = START_STATE;
        } else {
          currentStateRef.current = nextState;
        }

        setVisualState(currentStateRef.current);
        setVisualFacing(facingRef.current);
      };

      runStep();
      animationFrameId = setTimeout(simulateLoop, delayMs);
    };

    simulateLoop();

    return () => {
      clearTimeout(animationFrameId);
    };
  }, []);

  const handleConfigChange = (key, value) => {
    setPetConfig(prev => ({ ...prev, [key]: parseFloat(value) }));
  };

  const myPlayer = serverState?.players?.find(p => p.id === playerId);
  const myColor = myPlayer ? myPlayer.color : "#d97706";

  if (isSubmitted) {
    return (
      <div className="glass" style={{ padding: "4rem", textAlign: "center", maxWidth: "600px", margin: "0 auto" }}>
        <h2 style={{ fontSize: "2rem", color: "var(--primary)", marginBottom: "1rem" }}>Training Complete!</h2>
        <p style={{ fontSize: "1.2rem", color: "var(--text-muted)" }}>Your dog is resting and waiting for the admin to start the race.</p>
        <div style={{ marginTop: "2rem", display: "inline-block", padding: "1rem", borderRadius: "50%", background: myColor, width: "100px", height: "100px", boxShadow: "0 10px 25px rgba(0,0,0,0.2)" }}></div>
      </div>
    );
  }

  return (
    <div className="flex-responsive" style={{ margin: "0 auto", minHeight: "80vh" }}>
      <div className="glass" style={{ flex: 1, padding: "2rem", display: "flex", flexDirection: "column" }}>
        <h2 style={{ marginBottom: "2rem", color: "var(--primary)" }}>Adjust Dog Traits</h2>

        <div style={{ flex: 1, overflowY: "auto", paddingRight: "1rem" }}>
          <div style={{ marginBottom: "1.5rem" }}>
            <label style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
              <span>Curiosity (Exploration)</span>
              <span>{petConfig.curiosity.toFixed(2)}</span>
            </label>
            <input 
              type="range" min="0" max="1" step="0.01" 
              value={petConfig.curiosity} 
              onChange={(e) => handleConfigChange("curiosity", e.target.value)} 
              style={{ width: "100%", accentColor: "var(--primary)" }}
            />
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
              <span>Greed (Discount)</span>
              <span>{petConfig.greed.toFixed(2)}</span>
            </label>
            <input 
              type="range" min="0" max="1" step="0.01" 
              value={petConfig.greed} 
              onChange={(e) => handleConfigChange("greed", e.target.value)} 
              style={{ width: "100%", accentColor: "var(--secondary)" }}
            />
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
              <span>Senses (Goal Tracking)</span>
              <span>{petConfig.senses.toFixed(2)}</span>
            </label>
            <input 
              type="range" min="0" max="1" step="0.01" 
              value={petConfig.senses} 
              onChange={(e) => handleConfigChange("senses", e.target.value)} 
              style={{ width: "100%", accentColor: "#14b8a6" }}
            />
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
              <span>Muscle Power (Sim Speed)</span>
              <span>{petConfig.muscle.toFixed(0)}</span>
            </label>
            <input 
              type="range" min="1" max="20" step="1" 
              value={petConfig.muscle} 
              onChange={(e) => handleConfigChange("muscle", e.target.value)} 
              style={{ width: "100%", accentColor: "var(--accent)" }}
            />
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
              <span>Agility (Race Speed)</span>
              <span>{petConfig.agility.toFixed(0)}</span>
            </label>
            <input 
              type="range" min="1" max="20" step="1" 
              value={petConfig.agility} 
              onChange={(e) => handleConfigChange("agility", e.target.value)} 
              style={{ width: "100%", accentColor: "#eab308" }}
            />
          </div>
        </div>
        
        {!isTrainingStarted ? (
          <button className="btn btn-primary" onClick={startTraining} style={{ width: "100%", marginTop: "1rem" }}>
            Start Training
          </button>
        ) : (
          <button className="btn" onClick={finishTraining} style={{ width: "100%", marginTop: "1rem", background: "#ef4444", color: "white", fontWeight: "bold" }}>
            Ready Up & Submit
          </button>
        )}
      </div>

      <div className="glass" style={{ flex: 3, position: "relative", overflow: "hidden", borderRadius: "16px", touchAction: "none", border: "1px solid rgba(0,0,0,0.1)", minHeight: "60vh" }}>
        <Canvas camera={{ position: [0, 14, 12], fov: 45 }} shadows={{ type: THREE.PCFShadowMap }}>
          <color attach="background" args={['#e0f2fe']} />
          <ambientLight intensity={0.6} />
          <directionalLight 
            position={[10, 20, 10]} 
            intensity={1.5} 
            castShadow 
            shadow-mapSize={[1024, 1024]} 
          />
          <Maze3D />
          <Dog3D stateStr={visualState} color={myColor} facing={visualFacing} />
          <Goal3D />
          <OrbitControls 
            enablePan={true} 
            maxPolarAngle={Math.PI / 2.5} 
            minPolarAngle={Math.PI / 6} 
            enableZoom={true}
          />
        </Canvas>
        <div style={{ position: "absolute", bottom: "1rem", left: "1rem", color: "var(--text-muted)", fontSize: "0.9rem" }}>
          Drag to rotate, Scroll/Pinch to zoom, Two fingers to pan
        </div>
      </div>
    </div>
  );
}
