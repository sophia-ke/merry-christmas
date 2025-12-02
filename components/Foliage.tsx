import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeState } from '../types';

const vertexShader = `
  uniform float uTime;
  uniform float uProgress; // 0.0 = scatter, 1.0 = tree
  
  attribute vec3 aScatterPosition;
  attribute float aRandom;
  
  varying float vAlpha;
  
  // Cubic easing out
  float easeOutCubic(float x) {
    return 1.0 - pow(1.0 - x, 3.0);
  }

  void main() {
    // Interpolate between scatter pos and tree pos (position attribute)
    float t = easeOutCubic(uProgress);
    
    // Add some noise/wobble when scattered
    vec3 noise = vec3(
      sin(uTime * 0.5 + aScatterPosition.y),
      cos(uTime * 0.3 + aScatterPosition.x),
      sin(uTime * 0.7 + aScatterPosition.z)
    ) * (1.0 - t) * 0.5;

    vec3 finalPos = mix(aScatterPosition + noise, position, t);

    vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    // Size attenuation
    gl_PointSize = (12.0 * aRandom + 4.0) * (10.0 / -mvPosition.z);
    
    // Fade out slightly when scattered to look more like dust
    vAlpha = 0.6 + 0.4 * t; 
  }
`;

const fragmentShader = `
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  
  varying float vAlpha;
  
  void main() {
    // Circular particle
    vec2 center = gl_PointCoord - 0.5;
    float dist = length(center);
    if (dist > 0.5) discard;
    
    // Gradient color from center to edge
    vec3 color = mix(uColor1, uColor2, dist * 2.5);
    
    // Diamond sparkle shape mask (optional, circular is fine)
    
    gl_FragColor = vec4(color, vAlpha);
  }
`;

interface FoliageProps {
  treeState: TreeState;
}

export const Foliage: React.FC<FoliageProps> = ({ treeState }) => {
  const meshRef = useRef<THREE.Points>(null);
  const count = 8000;
  
  // Internal animation state
  const progressRef = useRef(treeState === 'assembled' ? 1 : 0);

  const { positions, scatterPositions, randoms } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const scat = new Float32Array(count * 3);
    const rnd = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Tree Shape (Cone)
      const h = Math.random() * 9 - 4.5; 
      const maxR = 3.5 * (1 - (h + 4.5) / 9.5);
      const r = Math.sqrt(Math.random()) * maxR; 
      const theta = Math.random() * Math.PI * 2;
      
      const x = r * Math.cos(theta);
      const z = r * Math.sin(theta);
      const y = h;

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      // Scatter Shape (Sphere/Cloud)
      const sr = Math.random() * 12 + 2;
      const sTheta = Math.random() * Math.PI * 2;
      const sPhi = Math.acos(2 * Math.random() - 1);
      
      scat[i * 3] = sr * Math.sin(sPhi) * Math.cos(sTheta);
      scat[i * 3 + 1] = sr * Math.sin(sPhi) * Math.sin(sTheta);
      scat[i * 3 + 2] = sr * Math.cos(sPhi);

      rnd[i] = Math.random();
    }
    return { positions: pos, scatterPositions: scat, randoms: rnd };
  }, []);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uColor1: { value: new THREE.Color('#F5E080') }, // Gold core
    uColor2: { value: new THREE.Color('#022b1c') }  // Emerald edge
  }), []);

  useFrame((state, delta) => {
    if (meshRef.current) {
      // Animate progress
      const target = treeState === 'assembled' ? 1 : 0;
      progressRef.current = THREE.MathUtils.damp(progressRef.current, target, 2.5, delta);

      const material = meshRef.current.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value = state.clock.elapsedTime;
      material.uniforms.uProgress.value = progressRef.current;
    }
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aScatterPosition"
          count={scatterPositions.length / 3}
          array={scatterPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={randoms.length}
          array={randoms}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};