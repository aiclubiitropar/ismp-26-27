import { NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';

const PREDEFINED_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#10b981', 
  '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', 
  '#a855f7', '#d946ef', '#ec4899', '#f43f5e'
];

export async function GET() {
  const state = readDB();
  return NextResponse.json(state);
}

export async function POST(req) {
  const body = await req.json();
  const state = readDB();
  
  if (body.action === 'TOGGLE_IOTA_CUSTER') {
    state.includeIotaCuster = body.enabled;
  } else if (body.action === 'UPDATE_RESULTS') {
    state.roundResults = state.roundResults || {};
    if (body.round && !state.roundResults[body.round]) {
      state.roundResults[body.round] = body.leaderboard || []; // Mark round as processed
      
      if (body.updatedBrains) {
        state.players.forEach(p => {
          if (body.updatedBrains[p.id]) {
            p.qTable = body.updatedBrains[p.id];
          }
        });
      }
      if (body.results) {
        body.results.forEach(res => {
          const player = state.players.find(p => p.id === res.id);
          if (player) {
            player.overallScore = (player.overallScore || 0) + res.pointsEarned;
          }
        });
      }
      writeDB(state);
    }
  } else if (body.action === 'JOIN') {
    let finalColor = body.player.color;
    const takenColors = state.players.filter(p => p.id !== body.player.id).map(p => p.color);
    
    if (takenColors.includes(finalColor)) {
      const available = PREDEFINED_COLORS.filter(c => !takenColors.includes(c));
      if (available.length > 0) {
        finalColor = available[Math.floor(Math.random() * available.length)];
      } else {
        finalColor = `hsl(${Math.floor(Math.random() * 360)}, 80%, 50%)`;
      }
    }

    const exists = state.players.find(p => p.id === body.player.id);
    const isLateJoin = (state.phase === 'RACING' || state.phase === 'RESULTS');

    if (!exists) {
      state.players.push({
        id: body.player.id,
        name: body.player.name,
        color: finalColor,
        ready: false,
        config: null,
        qTable: null,
        overallScore: 0,
        status: isLateJoin ? 'WAITING_NEXT_ROUND' : 'ACTIVE'
      });
    } else {
      exists.name = body.player.name;
      exists.color = finalColor;
      // Don't override status if they already existed
    }
  } else if (body.action === 'SUBMIT_TRAINING') {
    const p = state.players.find(p => p.id === body.playerId);
    if (p) {
      p.config = body.config;
      p.qTable = body.qTable;
      p.ready = true;
    }
  } else if (body.action === 'SET_PHASE') {
    state.phase = body.phase;
    if (body.phase !== 'RESULTS') {
      delete state.forceEndStep;
    }
    
    if (body.phase === 'RACING') {
      state.seed = Math.floor(Math.random() * 1000000);
      state.raceStartTime = Date.now() + 2000;
    } else if (body.phase === 'RESULTS') {
      if (state.raceStartTime && !state.forceEndStep) {
        state.forceEndStep = Math.max(1, Math.floor((Date.now() - state.raceStartTime) / 50));
      }
    }
  } else if (body.action === 'FORCE_END_RACE') {
    if (state.raceStartTime) {
      state.forceEndStep = Math.max(1, Math.floor((Date.now() - state.raceStartTime) / 50));
    }
  } else if (body.action === 'NEXT_ROUND') {
    state.phase = 'TRAINING';
    state.round += 1;
    state.players.forEach(p => {
      p.ready = false;
      p.status = 'ACTIVE';
    });
  } else if (body.action === 'RESET') {
    state.phase = 'LOBBY';
    state.players = [];
    state.seed = 12345;
    state.round = 1;
    state.roundResults = {};
  }
  
  writeDB(state);
  return NextResponse.json(state);
}
