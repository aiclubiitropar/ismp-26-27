import { useSpring, a } from '@react-spring/three';
import { getGridPos } from './utils';
import { Box } from '@react-three/drei';

export function Dog3D({ stateStr, color = "#6366f1", facing = "RIGHT" }) {
  const [x, y] = stateStr.split(',').map(Number);
  const targetPos = getGridPos(x, y, 0);

  // Smooth animation for position using react-spring
  const { position } = useSpring({
    position: targetPos,
    config: { mass: 1, tension: 250, friction: 20 }
  });

  // Calculate rotation based on facing direction to make the dog look where it's going
  let rotY = 0;
  if (facing === "UP") rotY = Math.PI;
  if (facing === "DOWN") rotY = 0;
  if (facing === "LEFT") rotY = -Math.PI / 2;
  if (facing === "RIGHT") rotY = Math.PI / 2;

  const { rotation } = useSpring({
    rotation: [0, rotY, 0],
    config: { mass: 1, tension: 300, friction: 25 }
  });

  const materialProps = {
    color: color,
    roughness: 0.9,
    metalness: 0.1
  };

  return (
    <a.group position={position} rotation={rotation}>
      {/* Body */}
      <Box args={[0.3, 0.25, 0.5]} position={[0, 0.2, 0]} castShadow>
        <meshStandardMaterial {...materialProps} />
      </Box>
      
      {/* Head */}
      <Box args={[0.25, 0.25, 0.25]} position={[0, 0.4, 0.3]} castShadow>
        <meshStandardMaterial {...materialProps} />
      </Box>
      
      {/* Ears */}
      <Box args={[0.05, 0.15, 0.1]} position={[-0.1, 0.55, 0.3]} castShadow>
        <meshStandardMaterial {...materialProps} />
      </Box>
      <Box args={[0.05, 0.15, 0.1]} position={[0.1, 0.55, 0.3]} castShadow>
        <meshStandardMaterial {...materialProps} />
      </Box>

      {/* Tail */}
      <Box args={[0.05, 0.2, 0.05]} position={[0, 0.3, -0.3]} rotation={[Math.PI / 4, 0, 0]} castShadow>
        <meshStandardMaterial {...materialProps} />
      </Box>

      {/* Legs */}
      <Box args={[0.08, 0.15, 0.08]} position={[-0.1, 0.05, 0.15]} castShadow>
        <meshStandardMaterial {...materialProps} />
      </Box>
      <Box args={[0.08, 0.15, 0.08]} position={[0.1, 0.05, 0.15]} castShadow>
        <meshStandardMaterial {...materialProps} />
      </Box>
      <Box args={[0.08, 0.15, 0.08]} position={[-0.1, 0.05, -0.15]} castShadow>
        <meshStandardMaterial {...materialProps} />
      </Box>
      <Box args={[0.08, 0.15, 0.08]} position={[0.1, 0.05, -0.15]} castShadow>
        <meshStandardMaterial {...materialProps} />
      </Box>
    </a.group>
  );
}
