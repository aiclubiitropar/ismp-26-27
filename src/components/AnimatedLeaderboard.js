import { useEffect, useState } from 'react';

export default function AnimatedLeaderboard({ leaderboard, serverState }) {
  const [animating, setAnimating] = useState(false);

  // Initialize data and calculate points locally so we don't need to wait for the server
  const [data] = useState(() => {
    let initialData = [];
    if (leaderboard && leaderboard.length > 0) {
      initialData = leaderboard.filter(r => r.id !== 'boss').map((r) => {
        const player = serverState.players.find(p => p.id === r.id);
        return {
          ...r,
          oldScore: player?.overallScore || 0,
          pointsEarned: 0
        };
      });

      let placement = 0;
      initialData.forEach((r) => {
        if (placement === 0) r.pointsEarned = 10;
        else if (placement === 1) r.pointsEarned = 7;
        else if (placement === 2) r.pointsEarned = 5;
        else if (placement === 3) r.pointsEarned = 3;
        else r.pointsEarned = 1;
        placement++;
        
        // r.oldScore currently holds the NEW updated score from the server.
        // We must subtract pointsEarned to get their actual starting score for the animation!
        const serverUpdatedScore = r.oldScore;
        r.oldScore = Math.max(0, serverUpdatedScore - r.pointsEarned);
      });
    } else {
      initialData = serverState.players.map(p => ({
        id: p.id,
        name: p.name,
        color: p.color,
        oldScore: p.overallScore || 0,
        pointsEarned: 0,
        finished: false
      }));
    }
    return initialData;
  });

  useEffect(() => {
    // Wait 1.5 seconds for users to see the old leaderboard before unleashing the points!
    const t = setTimeout(() => {
      setAnimating(true);
    }, 1500);
    return () => clearTimeout(t);
  }, []);

  // Sort logic: if animating, sort by new score, otherwise sort by old score
  const sortedData = [...data].sort((a, b) => {
    const scoreA = animating ? a.oldScore + a.pointsEarned : a.oldScore;
    const scoreB = animating ? b.oldScore + b.pointsEarned : b.oldScore;
    
    if (scoreA !== scoreB) {
      return scoreB - scoreA;
    }
    // Tie breaker: whoever placed higher in THIS race
    return (a.finishTick || 99999) - (b.finishTick || 99999);
  });

  const maxScore = Math.max(20, ...sortedData.map(d => d.oldScore + d.pointsEarned));

  return (
    <div style={{ 
      position: "fixed", 
      top: 0, 
      left: 0, 
      width: "100vw", 
      height: "100vh", 
      background: "var(--background)", 
      display: "flex", 
      flexDirection: "column", 
      alignItems: "center", 
      zIndex: 9999, 
      padding: "3rem 2rem",
      overflowY: "auto"
    }}>
      <h2 style={{ fontSize: "3rem", color: "var(--primary)", marginBottom: "0.5rem", fontWeight: "900", textAlign: "center" }}>Round {serverState.round || 1} Complete!</h2>
      <p style={{ color: "var(--text-muted)", marginBottom: "3rem", fontSize: "1.2rem", textAlign: "center" }}>
        {animating ? 'Calculating new standings...' : 'Current Standings...'}
      </p>
      
      <div style={{ width: "100%", maxWidth: "900px", position: "relative", height: `${sortedData.length * 70}px` }}>
        {sortedData.map((r, i) => {
          const currentScore = animating ? r.oldScore + r.pointsEarned : r.oldScore;
          // Calculate percentage for progress bar width
          const widthPercent = Math.max(2, (currentScore / maxScore) * 100);
          
          return (
            <div 
              key={r.id} 
              style={{ 
                position: "absolute", 
                top: `${i * 70}px`, 
                left: 0, 
                width: "100%", 
                transition: "all 1s cubic-bezier(0.34, 1.56, 0.64, 1)", 
                display: "flex", 
                alignItems: "center", 
                gap: "1.5rem",
                background: "var(--surface)",
                padding: "0.5rem 1rem",
                borderRadius: "12px",
                border: "1px solid var(--surface-light)",
                boxShadow: "0 4px 6px rgba(0,0,0,0.02)"
              }}
            >
              {/* Rank */}
              <div style={{ width: "40px", fontWeight: "900", fontSize: "1.4rem", color: "var(--text-muted)", textAlign: "center" }}>
                #{i + 1}
              </div>

              {/* Player Name */}
              <div style={{ width: "160px", fontWeight: "bold", fontSize: "1.1rem", color: "var(--text-main)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={r.name}>
                {r.name}
              </div>

              {/* Progress Bar Container */}
              <div style={{ flex: 1, position: "relative", height: "24px", background: "rgba(0,0,0,0.05)", borderRadius: "12px", overflow: "hidden" }}>
                <div style={{ 
                  position: "absolute", 
                  top: 0, 
                  left: 0, 
                  height: "100%", 
                  width: `${widthPercent}%`, 
                  background: r.color, 
                  transition: "width 1.5s cubic-bezier(0.25, 1, 0.5, 1)",
                  borderRadius: "12px" 
                }}></div>
              </div>

              {/* Points Earned Animation */}
              <div style={{ width: "80px", fontWeight: "bold", fontSize: "1.1rem", textAlign: "right" }}>
                {r.pointsEarned > 0 && (
                  <span style={{ 
                    color: "var(--accent)", 
                    opacity: animating ? 1 : 0, 
                    transform: animating ? "translateY(0)" : "translateY(10px)",
                    display: "inline-block",
                    transition: "all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 0.5s"
                  }}>
                    +{r.pointsEarned} pts
                  </span>
                )}
              </div>

              {/* Total Score */}
              <div style={{ width: "60px", fontWeight: "900", fontSize: "1.6rem", color: "var(--text-main)", textAlign: "right", transition: "all 1s ease" }}>
                {currentScore}
              </div>
            </div>
          );
        })}
      </div>
      
      {!window.location.pathname.includes('admin') && (
         <div style={{ marginTop: "4rem", marginBottom: "2rem", fontSize: "1.2rem", color: "var(--text-muted)", fontStyle: "italic", animation: "pulse 2s infinite", textAlign: "center" }}>
           Waiting for Admin to start next round...
         </div>
      )}
    </div>
  );
}
