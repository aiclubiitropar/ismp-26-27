"use client";

import { useGame, GAME_STATES } from "@/context/GameContext";
import Lobby from "@/components/Lobby";
import Sandbox from "@/components/Sandbox";
import MainArena from "@/components/MainArena";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const { gameState, setGameState, scores } = useGame();

  const pageVariants = {
    initial: { opacity: 0, y: 20 },
    in: { opacity: 1, y: 0 },
    out: { opacity: 0, y: -20 }
  };

  return (
    <main style={{ padding: "2rem", maxWidth: "1600px", margin: "0 auto", minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <header style={{ textAlign: "center", marginBottom: "3rem" }}>
        <motion.h1 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          style={{ fontSize: "4rem", color: "var(--primary)", textShadow: "0 0 20px var(--primary-glow)" }}>
          AI Pet Trainer
        </motion.h1>
        <p style={{ fontSize: "1.2rem", color: "var(--text-muted)", marginTop: "1rem" }}>
          Live Arena 3D Edition
        </p>
      </header>

      <AnimatePresence mode="wait">
        {gameState === GAME_STATES.LOBBY && (
          <motion.div key="lobby" variants={pageVariants} initial="initial" animate="in" exit="out">
            <Lobby />
          </motion.div>
        )}

        {gameState === GAME_STATES.SANDBOX && (
          <motion.div key="sandbox" variants={pageVariants} initial="initial" animate="in" exit="out">
            <Sandbox />
          </motion.div>
        )}
        
        {(gameState === GAME_STATES.ARENA || gameState === GAME_STATES.RESULTS) && (
          <motion.div key="arena" variants={pageVariants} initial="initial" animate="in" exit="out">
            <MainArena />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
