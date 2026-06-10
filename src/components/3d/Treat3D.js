import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { getGridPos } from './utils';
import { Cylinder, Sphere } from '@react-three/drei';

export function Treat3D({ stateStr }) {
  const [x, y] = stateStr.split(',').map(Number);
  const pos = getGridPos(x, y, 0);
  const groupRef = useRef();

  const timeRef = useRef(Math.random() * 10); // Random start time so they don't all bob in sync

  // Rotate and hover the mini bone
  useFrame((state, delta) => {
    if (groupRef.current) {
      timeRef.current += delta;
      groupRef.current.rotation.y += delta * 1.5;
      groupRef.current.position.y = 0.1 + Math.sin(timeRef.current * 4) * 0.1;
    }
  });

  return (
    <group position={pos}>
      <group ref={groupRef} scale={[0.4, 0.4, 0.4]}>
        {/* Central shaft */}
        <Cylinder args={[0.08, 0.08, 0.5, 16]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <meshStandardMaterial color="#fcd34d" roughness={0.3} metalness={0.2} />
        </Cylinder>
        
        {/* Left knobs */}
        <Sphere args={[0.12, 16, 16]} position={[-0.25, 0.05, 0]} castShadow>
          <meshStandardMaterial color="#fcd34d" roughness={0.3} metalness={0.2} />
        </Sphere>
        <Sphere args={[0.12, 16, 16]} position={[-0.25, -0.05, 0]} castShadow>
          <meshStandardMaterial color="#fcd34d" roughness={0.3} metalness={0.2} />
        </Sphere>

        {/* Right knobs */}
        <Sphere args={[0.12, 16, 16]} position={[0.25, 0.05, 0]} castShadow>
          <meshStandardMaterial color="#fcd34d" roughness={0.3} metalness={0.2} />
        </Sphere>
        <Sphere args={[0.12, 16, 16]} position={[0.25, -0.05, 0]} castShadow>
          <meshStandardMaterial color="#fcd34d" roughness={0.3} metalness={0.2} />
        </Sphere>
      </group>
    </group>
  );
}
