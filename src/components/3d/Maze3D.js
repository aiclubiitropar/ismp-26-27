import { useMemo } from 'react';
import { MAZE_WIDTH, MAZE_HEIGHT, MAZE_WALLS, INTERMEDIATE_BONES } from '@/lib/mazeConfig';
import { Box } from '@react-three/drei';
import { getGridPos } from './utils';
import { Treat3D } from './Treat3D';

export function Maze3D() {
  const walls = useMemo(() => {
    const w = [];
    for (let y = 0; y < MAZE_HEIGHT; y++) {
      for (let x = 0; x < MAZE_WIDTH; x++) {
        if (MAZE_WALLS[`${x},${y}`]) {
          w.push([x, y]);
        }
      }
    }
    return w;
  }, []);

  return (
    <group>
      {/* Floor */}
      <mesh receiveShadow position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[MAZE_WIDTH, MAZE_HEIGHT]} />
        <meshStandardMaterial color="#dcfce7" roughness={1} metalness={0} />
      </mesh>
      
      {/* Grid Lines */}
      <gridHelper args={[Math.max(MAZE_WIDTH, MAZE_HEIGHT), Math.max(MAZE_WIDTH, MAZE_HEIGHT), '#86efac', '#bbf7d0']} position={[0, -0.49, 0]} />

      {/* Walls */}
      {walls.map(([x, y]) => {
        const pos = getGridPos(x, y, 0); // Center of block is 0
        return (
          <Box key={`wall-${x}-${y}`} position={pos} args={[1, 1, 1]} castShadow receiveShadow>
            <meshStandardMaterial color="#fcd34d" roughness={0.8} metalness={0.1} />
          </Box>
        );
      })}
      
      {/* Border Walls */}
      <Box position={[0, 0.5, -MAZE_HEIGHT/2 - 0.5]} args={[MAZE_WIDTH + 2, 2, 1]} receiveShadow castShadow>
         <meshStandardMaterial color="#b45309" roughness={0.9} />
      </Box>
      <Box position={[0, 0.5, MAZE_HEIGHT/2 + 0.5]} args={[MAZE_WIDTH + 2, 2, 1]} receiveShadow castShadow>
         <meshStandardMaterial color="#b45309" roughness={0.9} />
      </Box>
      <Box position={[-MAZE_WIDTH/2 - 0.5, 0.5, 0]} args={[1, 2, MAZE_HEIGHT]} receiveShadow castShadow>
         <meshStandardMaterial color="#b45309" roughness={0.9} />
      </Box>
      <Box position={[MAZE_WIDTH/2 + 0.5, 0.5, 0]} args={[1, 2, MAZE_HEIGHT]} receiveShadow castShadow>
         <meshStandardMaterial color="#b45309" roughness={0.9} />
      </Box>

      {/* Intermediate Bones (Treats) */}
      {INTERMEDIATE_BONES.map(pos => (
        <Treat3D key={`treat-${pos}`} stateStr={pos} />
      ))}
    </group>
  );
}
