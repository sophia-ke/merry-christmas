import React, { useMemo, useRef } from 'react';
import { useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PhotoData, TreeState } from '../types';

interface PolaroidProps {
  data: PhotoData;
  treeState: TreeState;
}

export const Polaroid: React.FC<PolaroidProps> = ({ data, treeState }) => {
  const groupRef = useRef<THREE.Group>(null);
  const texture = useTexture(data.url);
  texture.colorSpace = THREE.SRGBColorSpace;
  const randomPhase = useMemo(() => Math.random() * Math.PI * 2, []);
  
  const progressRef = useRef(treeState === 'assembled' ? 1 : 0);
  
  useFrame((state, delta) => {
    if (!groupRef.current) return;
    
    // Animate progress
    const target = treeState === 'assembled' ? 1 : 0;
    progressRef.current = THREE.MathUtils.damp(progressRef.current, target, 2.5, delta);
    const progress = progressRef.current;

    // Easing
    const t = 1 - Math.pow(1 - progress, 3);
    const time = state.clock.getElapsedTime();

    // Target positions
    const treePos = new THREE.Vector3(...data.treePosition);
    const scatterPos = new THREE.Vector3(...data.scatterPosition);
    
    // Interpolate position
    groupRef.current.position.lerpVectors(scatterPos, treePos, t);

    // Interpolate Rotation
    const targetRotX = THREE.MathUtils.lerp(data.scatterRotation[0] + Math.sin(time * 0.5) * 0.5, data.treeRotation[0], t);
    const targetRotY = THREE.MathUtils.lerp(data.scatterRotation[1] + time * 0.2, data.treeRotation[1], t);
    const targetRotZ = THREE.MathUtils.lerp(data.scatterRotation[2], data.treeRotation[2], t);

    // Add sway only when assembled
    const sway = Math.sin(time * 1.5 + randomPhase) * 0.05 * t;

    groupRef.current.rotation.set(targetRotX, targetRotY, targetRotZ + sway);
    
    // Scale
    const scale = THREE.MathUtils.lerp(data.scale * 0.8, data.scale, t);
    groupRef.current.scale.setScalar(scale);
  });

  return (
    <group ref={groupRef}>
      {/* String */}
      <mesh position={[0, 0.65, 0]} visible={true}>
        <cylinderGeometry args={[0.005, 0.005, 0.3, 8]} />
        <meshStandardMaterial 
          color="#D4AF37" 
          metalness={1} 
          roughness={0.2} 
          transparent 
          // Use internal ref logic for opacity if we wanted, 
          // but react update is fine for simple visibility toggles if needed.
          // For now let's just keep it visible but fade it via shader if we were fancy.
          opacity={1}
        />
      </mesh>

      {/* Frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1, 1.2, 0.02]} />
        <meshStandardMaterial color="#fffff0" roughness={0.9} />
      </mesh>

      {/* Photo */}
      <mesh position={[0, 0.1, 0.011]}>
        <planeGeometry args={[0.85, 0.85]} />
        <meshStandardMaterial 
          map={texture} 
          roughness={0.4} 
          metalness={0.1}
        />
      </mesh>

      {/* Gloss */}
      <mesh position={[0, 0.1, 0.012]}>
        <planeGeometry args={[0.85, 0.85]} />
        <meshPhysicalMaterial 
          transparent 
          opacity={0.2} 
          roughness={0} 
          clearcoat={1} 
          color="#ffffff"
        />
      </mesh>
    </group>
  );
};