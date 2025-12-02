import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeState } from '../types';

interface OrnamentsProps {
  treeState: TreeState;
}

export const Ornaments: React.FC<OrnamentsProps> = ({ treeState }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 300;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);
  
  // Animation state
  const progressRef = useRef(treeState === 'assembled' ? 1 : 0);

  // Pre-calculate two sets of transforms
  const { treeTransforms, scatterTransforms, colors } = useMemo(() => {
    const tTransforms = [];
    const sTransforms = [];
    const cols = [];

    for (let i = 0; i < count; i++) {
      // TREE STATE
      const h = Math.random() * 8 - 4; // Height -4 to 4
      const radiusAtHeight = 3.5 * (1 - (h + 4) / 9);
      // Place on surface
      const r = radiusAtHeight + 0.1; 
      const theta = Math.random() * Math.PI * 2;
      const scale = Math.random() * 0.2 + 0.15;
      
      const x = r * Math.cos(theta);
      const z = r * Math.sin(theta);
      
      const pos = new THREE.Vector3(x, h, z);
      const rot = new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      tTransforms.push({ pos, rot, scale });

      // SCATTER STATE
      const sr = 8 + Math.random() * 8; // Further out
      const sTheta = Math.random() * Math.PI * 2;
      const sPhi = Math.acos(2 * Math.random() - 1);
      
      const sx = sr * Math.sin(sPhi) * Math.cos(sTheta);
      const sy = sr * Math.sin(sPhi) * Math.sin(sTheta);
      const sz = sr * Math.cos(sPhi);

      const sPos = new THREE.Vector3(sx, sy, sz);
      const sRot = new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      sTransforms.push({ pos: sPos, rot: sRot, scale: scale });

      // COLORS: 60% Silver, 40% Red
      if (Math.random() > 0.4) {
          cols.push(new THREE.Color('#E3E3E3')); // Silver
      } else {
          cols.push(new THREE.Color('#C41E3A')); // Keke Red
      }
    }
    return { treeTransforms: tTransforms, scatterTransforms: sTransforms, colors: cols };
  }, []);

  useLayoutEffect(() => {
      if (meshRef.current) {
          colors.forEach((col, i) => {
              meshRef.current?.setColorAt(i, col);
          });
          meshRef.current.instanceColor!.needsUpdate = true;
      }
  }, [colors]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    
    // Animate
    const target = treeState === 'assembled' ? 1 : 0;
    progressRef.current = THREE.MathUtils.damp(progressRef.current, target, 2.5, delta);
    const progress = progressRef.current;

    // Cubic ease for smooth "snapping" feel
    const t = 1 - Math.pow(1 - progress, 3);

    for (let i = 0; i < count; i++) {
      const treeT = treeTransforms[i];
      const scatterT = scatterTransforms[i];

      // Lerp Position
      dummy.position.lerpVectors(scatterT.pos, treeT.pos, t);
      
      // Interpolate Rotation 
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
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow receiveShadow>
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial 
        roughness={0.1} 
        metalness={1.0}
        envMapIntensity={1.5}
      />
    </instancedMesh>
  );
};