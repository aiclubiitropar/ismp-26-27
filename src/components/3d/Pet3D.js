import { useSpring, a } from '@react-spring/three';
import { getGridPos } from './utils';
import { Sphere } from '@react-three/drei';

export function Pet3D({ stateStr, color = "#6366f1" }) {
  const [x, y] = stateStr.split(',').map(Number);
  const targetPos = getGridPos(x, y, 0);

  // Smooth animation for position using react-spring
  const { position } = useSpring({
    position: targetPos,
    config: { mass: 1, tension: 200, friction: 20 } // Snappy but smooth
  });

  return (
    <a.group position={position}>
      <Sphere args={[0.35, 32, 32]} castShadow>
        <meshStandardMaterial 
          color={color} 
          emissive={color} 
          emissiveIntensity={2} 
          toneMapped={false} 
        />
      </Sphere>
      {/* Light emitted by the pet to illuminate nearby walls */}
      <pointLight color={color} intensity={2} distance={4} castShadow />
    </a.group>
  );
}
