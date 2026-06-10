import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { getGridPos } from './utils';
import { Cylinder, Sphere } from '@react-three/drei';
import { GOAL_STATE } from '@/lib/mazeConfig';

export function Goal3D() {
  const [x, y] = GOAL_STATE.split(',').map(Number);
  const pos = getGridPos(x, y, 0);
  const groupRef = useRef();

  const timeRef = useRef(0);

  // Rotate and hover the bone
  useFrame((state, delta) => {
    if (groupRef.current) {
      timeRef.current += delta;
      groupRef.current.rotation.y += delta;
      groupRef.current.position.y = 0.2 + Math.sin(timeRef.current * 3) * 0.15;
    }
  });

  return (
    <group position={pos}>
      <group ref={groupRef} scale={[0.8, 0.8, 0.8]}>
        {/* Central shaft */}
        <Cylinder args={[0.08, 0.08, 0.5, 16]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <meshStandardMaterial color="#f8fafc" roughness={0.5} metalness={0.1} />
        </Cylinder>
        
        {/* Left knobs */}
        <Sphere args={[0.12, 16, 16]} position={[-0.25, 0.05, 0]} castShadow>
          <meshStandardMaterial color="#f8fafc" roughness={0.5} metalness={0.1} />
        </Sphere>
        <Sphere args={[0.12, 16, 16]} position={[-0.25, -0.05, 0]} castShadow>
          <meshStandardMaterial color="#f8fafc" roughness={0.5} metalness={0.1} />
        </Sphere>

        {/* Right knobs */}
        <Sphere args={[0.12, 16, 16]} position={[0.25, 0.05, 0]} castShadow>
          <meshStandardMaterial color="#f8fafc" roughness={0.5} metalness={0.1} />
        </Sphere>
        <Sphere args={[0.12, 16, 16]} position={[0.25, -0.05, 0]} castShadow>
          <meshStandardMaterial color="#f8fafc" roughness={0.5} metalness={0.1} />
        </Sphere>
      </group>
    </group>
  );
}
