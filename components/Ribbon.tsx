import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeState } from '../types';

interface RibbonProps {
  treeState: TreeState;
}

// Constructed from hundreds of small "fluffs" to simulate a continuous garland that can disperse
export const Ribbon: React.FC<RibbonProps> = ({ treeState }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 700;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const progressRef = useRef(treeState === 'assembled' ? 1 : 0);

  const { treeTransforms, scatterTransforms } = useMemo(() => {
    const tTransforms = [];
    const sTransforms = [];

    // Spiral parameters
    const loops = 4.5;
    const height = 9;
    const heightOffset = -4.5;

    for (let i = 0; i < count; i++) {
      // TREE STATE: Spiral
      const t = i / count;
      const angle = t * Math.PI * 2 * loops;
      const h = heightOffset + (height * (1 - t)); // Top to bottom
      const maxR = 4.0 * (1 - (h + 4.5) / 10); // Match tree cone slope approximately
      const r = maxR + 0.25; // Sit slightly outside foliage

      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      
      // Add slight random jitter for "fluffy" volume
      const jitter = 0.15;
      const jx = (Math.random() - 0.5) * jitter;
      const jy = (Math.random() - 0.5) * jitter;
      const jz = (Math.random() - 0.5) * jitter;

      const pos = new THREE.Vector3(x + jx, h + jy, z + jz);
      const rot = new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      const scale = 0.18 + Math.random() * 0.1; // Varied size
      
      tTransforms.push({ pos, rot, scale });

      // SCATTER STATE
      const sr = 6 + Math.random() * 6; 
      const sTheta = Math.random() * Math.PI * 2;
      const sPhi = Math.acos(2 * Math.random() - 1);
      
      const sx = sr * Math.sin(sPhi) * Math.cos(sTheta);
      const sy = sr * Math.sin(sPhi) * Math.sin(sTheta);
      const sz = sr * Math.cos(sPhi);

      const sPos = new THREE.Vector3(sx, sy, sz);
      const sRot = new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      sTransforms.push({ pos: sPos, rot: sRot, scale: scale });
    }
    return { treeTransforms: tTransforms, scatterTransforms: sTransforms };
  }, []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    
    const target = treeState === 'assembled' ? 1 : 0;
    progressRef.current = THREE.MathUtils.damp(progressRef.current, target, 2.0, delta);
    const progress = progressRef.current;
    
    // Delayed easing for ribbon to arrive last
    const t = 1 - Math.pow(1 - progress, 3);

    for (let i = 0; i < count; i++) {
      const treeT = treeTransforms[i];
      const scatterT = scatterTransforms[i];

      dummy.position.lerpVectors(scatterT.pos, treeT.pos, t);
      dummy.rotation.set(
        THREE.MathUtils.lerp(scatterT.rot.x, treeT.rot.x, t),
        THREE.MathUtils.lerp(scatterT.rot.y, treeT.rot.y, t),
        THREE.MathUtils.lerp(scatterT.rot.z, treeT.rot.z, t)
      );
      dummy.scale.setScalar(treeT.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow>
      <sphereGeometry args={[1, 8, 8]} />
      {/* Red Velvet Material */}
      <meshPhysicalMaterial 
        color="#700018" // Deep Burgundy Base
        roughness={0.8} // Matte for velvet
        metalness={0.1}
        sheen={1.0} // Velvet sheen
        sheenRoughness={0.6}
        sheenColor="#ff6666" // Lighter red highlight on edges
        clearcoat={0}
      />
    </instancedMesh>
  );
};