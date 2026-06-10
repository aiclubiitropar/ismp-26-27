"use client";

import { useEffect, useState, useRef } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useGame } from "@/context/GameContext";
import { MAZE_WIDTH, MAZE_HEIGHT, START_STATE, GOAL_STATE, MAZE_WALLS } from "@/lib/mazeConfig";
import { simulateMove, QLearningAgent, MAZE_ACTIONS, SeededRandom, getManhattanDistance } from "@/lib/rl";

import { Maze3D } from "./3d/Maze3D";
import { Dog3D } from "./3d/Dog3D";
import { Goal3D } from "./3d/Goal3D";
import AnimatedLeaderboard from "./AnimatedLeaderboard";

// BFS Pathfinder for the Boss Bot so it never gets stuck
function getBossPath() {
  const queue = [[START_STATE, []]];
  const visited = new Set([START_STATE]);
  const maze = { width: MAZE_WIDTH, height: MAZE_HEIGHT, walls: MAZE_WALLS };

  while (queue.length > 0) {
    const [curr, path] = queue.shift();
    if (curr === GOAL_STATE) return path;

    for (const action of MAZE_ACTIONS) {
      const next = simulateMove(curr, action, maze);
      if (next !== curr && !visited.has(next)) {
        visited.add(next);
        queue.push([next, [...path, action]]);
      }
    }
  }
  return ["RIGHT"]; // Fallback
}

export default function MainArena() {
  const { serverState, playerId } = useGame();
  
  const [raceOver, setRaceOver] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [dogStates, setDogStates] = useState({});
  const forceEndRef = useRef(null);

  useEffect(() => {
    forceEndRef.current = serverState?.forceEndStep;
  }, [serverState?.forceEndStep]);

  useEffect(() => {
    if (!serverState || !serverState.players) return;

    const randomFn = SeededRandom(serverState.seed || 12345);
    const bossPath = getBossPath();
    let bossStepIndex = 0;

    const runners = serverState.players.map(p => ({
      id: p.id,
      name: p.name,
      color: p.color,
      state: START_STATE,
      facing: "RIGHT",
      steps: 0,
      finished: false,
      finishTick: 0,
      speed: p.config?.agility || 10,
      senses: p.config?.senses || 0.5,
      agent: new QLearningAgent(MAZE_ACTIONS, {
        qTable: p.qTable || {},
        alpha: 0.1,
        gamma: p.config?.greed ?? 0.9,
        epsilon: p.config?.curiosity ?? 0.05,
        frozen: false
      }, randomFn)
    }));

    // Boss Bot: Uses BFS optimal path
    if (serverState.includeIotaCuster !== false) {
      runners.push({
        id: 'boss',
        name: 'Iota Custer',
        color: '#0891b2', // Cyan
        state: START_STATE,
        facing: "RIGHT",
        steps: 0,
        finished: false,
        finishTick: 0,
        speed: 16,
        agent: {
          chooseAction: () => {
            if (bossStepIndex < bossPath.length) {
              return bossPath[bossStepIndex++];
            }
            return 'RIGHT';
          }
        }
      });
    }

    let animationFrameId;
    let localStep = 0;

    const simulateLoop = () => {
      const now = Date.now();
      const targetStep = serverState.raceStartTime 
        ? Math.max(0, Math.floor((now - serverState.raceStartTime) / 50)) 
        : localStep + 1;

      while (localStep < targetStep) {
        runners.forEach(r => {
          if (!r.finished) {
            if (randomFn() < (r.speed * 0.05)) {
              let action = r.agent.chooseAction(r.state);
              let nextState = simulateMove(r.state, action, { width: MAZE_WIDTH, height: MAZE_HEIGHT, walls: MAZE_WALLS });
              
              let reward = -0.01;
              if (nextState === GOAL_STATE) {
                reward = 10;
              } else if (nextState === r.state) {
                reward = -0.5; // Wall hit
              } else {
                const oldDist = getManhattanDistance(r.state, GOAL_STATE);
                const newDist = getManhattanDistance(nextState, GOAL_STATE);
                const senses = r.senses || 0.5;
                if (newDist < oldDist) reward = 0.5 * senses;
                else reward = -0.1 * senses;
              }

              if (r.agent.learn) {
                r.agent.learn(r.state, action, reward, nextState);
              }

              r.state = nextState;
              r.facing = action;
              r.steps++;
              if (r.state === GOAL_STATE) {
                r.finished = true;
                r.finishTick = localStep;
              }
            }
          }
        });
        localStep++;
        if (runners.every(r => r.finished)) break;
        if (forceEndRef.current && localStep >= forceEndRef.current) break;
      }
      
      let stateUpdates = {};
      runners.forEach(r => {
        stateUpdates[r.id] = { state: r.state, facing: r.facing };
      });

      setDogStates(stateUpdates);

      const allFinished = runners.every(r => r.finished) || (forceEndRef.current && localStep >= forceEndRef.current);

      if (allFinished && !raceOver) {
        setRaceOver(true);
        const sorted = [...runners].sort((a, b) => {
          if (a.finished && b.finished) {
            if (a.finishTick === b.finishTick) return a.steps - b.steps; // Tie-breaker: fewest steps
            return a.finishTick - b.finishTick;
          }
          if (a.finished) return -1;
          if (b.finished) return 1;
          
          // If neither finished (timeout), sort by closest distance to goal
          const distA = getManhattanDistance(a.state, GOAL_STATE);
          const distB = getManhattanDistance(b.state, GOAL_STATE);
          return distA - distB;
        });
        setLeaderboard(sorted);

        // Save the newly learned weights from the Main Race back to the server.
        // Any client can send this; the server will deduplicate based on round number.
        const updatedBrains = {};
        const results = [];
        
        runners.forEach(r => {
          if (r.id !== 'boss' && r.agent && r.agent.qTable) {
            updatedBrains[r.id] = r.agent.qTable;
          }
        });

        // Calculate points for the server database
        let placement = 0;
        sorted.forEach((r) => {
          if (r.id === 'boss') return;
          let pts = 0;
          if (placement === 0) pts = 10;
          else if (placement === 1) pts = 7;
          else if (placement === 2) pts = 5;
          else if (placement === 3) pts = 3;
          else pts = 1;
          placement++;
          
          results.push({ id: r.id, pointsEarned: pts });
        });

        fetch('/api/state', {
          method: 'POST',
          body: JSON.stringify({ 
            action: 'UPDATE_RESULTS', 
            round: serverState.round || 1,
            leaderboard: sorted.map(r => ({ id: r.id, steps: r.steps })),
            updatedBrains, 
            results 
          })
        });

      } else if (!allFinished) {
        animationFrameId = requestAnimationFrame(simulateLoop);
      }
    };

    let initStates = {};
    runners.forEach(r => initStates[r.id] = { state: START_STATE, facing: "RIGHT" });
    setDogStates(initStates);

    animationFrameId = requestAnimationFrame(simulateLoop);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [serverState?.seed]);

  if (!serverState) return <div>Loading arena...</div>;

  if (serverState.phase === 'RESULTS' && raceOver) {
    return <AnimatedLeaderboard leaderboard={leaderboard} serverState={serverState} />;
  }

  return (
    <main style={{ padding: "1rem 2rem", maxWidth: "1600px", margin: "0 auto", color: "var(--text-main)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
        <h1 style={{ fontSize: "2.5rem", color: "var(--primary)", fontWeight: "800", textTransform: "uppercase", letterSpacing: "-1px" }}>Main Arena Race</h1>
        <div style={{ fontSize: "1.2rem", fontWeight: "bold" }}>Round {serverState.round || 1}</div>
      </div>

      <div className="glass" style={{ width: "100%", height: "85vh", minHeight: "60vh", position: "relative", overflow: "hidden", borderRadius: "16px", touchAction: "none", border: "1px solid rgba(0,0,0,0.1)" }}>
        <Canvas camera={{ position: [0, 14, 12], fov: 45 }} shadows={{ type: THREE.PCFShadowMap }}>
          <color attach="background" args={['#e0f2fe']} />
          <ambientLight intensity={0.6} />
          <directionalLight position={[10, 20, 10]} intensity={1.5} castShadow shadow-mapSize={[1024, 1024]} />
          
          <Maze3D />
          
          {serverState.players.map(p => {
            const ds = dogStates[p.id];
            if (!ds) return null;
            return <Dog3D key={p.id} stateStr={ds.state} color={p.color} facing={ds.facing} />;
          })}

          {dogStates['boss'] && (
            <Dog3D key="boss" stateStr={dogStates['boss'].state} color="#0891b2" facing={dogStates['boss'].facing} />
          )}
          
          <Goal3D />
          <OrbitControls enablePan={true} maxPolarAngle={Math.PI / 2.5} minPolarAngle={Math.PI / 6} enableZoom={true} />
        </Canvas>
        <div style={{ position: "absolute", bottom: "1rem", left: "1rem", color: "var(--text-muted)", fontSize: "0.9rem", pointerEvents: "none", zIndex: 10, background: "rgba(255,255,255,0.7)", padding: "0.5rem", borderRadius: "8px" }}>
          👆 Drag to rotate, Pinch to zoom, Two fingers to pan
        </div>
      </div>

      {raceOver && (
        <div style={{ padding: "1rem", color: "var(--text-muted)", textAlign: "center" }}>
          Race Complete! Waiting for Admin to show Rankings...
        </div>
      )}
    </main>
  );
}
