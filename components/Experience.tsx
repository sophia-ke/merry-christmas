import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera, Stars, Sparkles, Float } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import { Tree } from './Tree';
import { Polaroid } from './Polaroid';
import { TreeContextType, TreeState } from '../types';
import * as THREE from 'three';

interface ExperienceProps {
  context: TreeContextType;
}

// Wrapper to animate the Polaroid progress separately if needed, 
// but we can pass treeState and let Polaroid animate internally like Foliage.
const PolaroidManager: React.FC<{ photos: any[], treeState: TreeState }> = ({ photos, treeState }) => {
  const progress = useRef(treeState === 'assembled' ? 1 : 0);
  
  useFrame((_, delta) => {
     const target = treeState === 'assembled' ? 1 : 0;
     progress.current = THREE.MathUtils.damp(progress.current, target, 2.5, delta);
  });

  return (
    <>
      {photos.map((photo) => (
         <PolaroidWithAnimation key={photo.id} data={photo} treeState={treeState} />
      ))}
    </>
  );
};

const PolaroidWithAnimation: React.FC<{ data: any, treeState: TreeState }> = ({ data, treeState }) => {
    const progress = useRef(treeState === 'assembled' ? 1 : 0);
    useFrame((_, delta) => {
       const target = treeState === 'assembled' ? 1 : 0;
       progress.current = THREE.MathUtils.damp(progress.current, target, 2.5, delta);
    });
    // We pass the raw current value to the Polaroid for it to use in its own frame loop?
    // Actually, Polaroid already has a useFrame loop in my previous edit. 
    // It's cleaner to pass the progress value down via a ref or just let Polaroid handle damping.
    // Let's stick to the pattern: Component handles its own damping based on state prop.
    return <Polaroid data={data} progress={0} />; // Dummy prop, see override below
}

// Override: I need to update Polaroid.tsx again to accept `treeState` instead of `progress` to match the pattern.
// See next file change block for Polaroid.tsx fix.
// Wait, for this file, I will assume Polaroid accepts `treeState` now.

export const Experience: React.FC<ExperienceProps> = ({ context }) => {
  const { photos, mode, addPhoto, pendingPhotoUrl, treeState } = context;

  const handleTreeClick = (point: THREE.Vector3, normal: THREE.Vector3) => {
    if (mode === 'placing' && pendingPhotoUrl) {
      addPhoto(point, normal);
    }
  };

  return (
    <Canvas
      shadows
      gl={{ 
        antialias: false,
        toneMapping: THREE.ReinhardToneMapping,
        toneMappingExposure: 1.5,
        preserveDrawingBuffer: true 
      }}
      dpr={[1, 1.5]}
    >
      <PerspectiveCamera makeDefault position={[0, 0, 14]} fov={45} />
      
      {/* Controls */}
      <OrbitControls 
        minPolarAngle={Math.PI / 4} 
        maxPolarAngle={Math.PI / 1.8}
        minDistance={5}
        maxDistance={25}
        enablePan={false}
      />

      {/* Cinematic Lighting - Gold & Emerald Theme */}
      <ambientLight intensity={0.1} color="#001a10" />
      
      {/* Key Light - Warm Gold */}
      <spotLight 
        position={[10, 15, 10]} 
        angle={0.4} 
        penumbra={1} 
        intensity={250} 
        color="#F5E080" 
        castShadow 
        shadow-bias={-0.0001}
      />
      
      {/* Rim Light - Cool Emerald/Cyan for contrast */}
      <spotLight position={[-10, 5, -10]} intensity={150} color="#00a8ff" angle={0.6} />
      
      {/* Fill Light - Deep Green Uplight */}
      <pointLight position={[0, -8, 5]} intensity={80} color="#022b1c" distance={20} />

      {/* Environment */}
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={0.5} />
      <Environment preset="city" background={false} environmentIntensity={0.3} />
      
      {/* Floating Sparkles */}
      <Sparkles count={300} scale={15} size={3} speed={0.3} opacity={0.4} color="#F5E080" />

      <Suspense fallback={null}>
        <group rotation={[0, 0, 0]}>
            <Tree treeState={treeState} onTreeClick={handleTreeClick} isPlacing={mode === 'placing'} />
            
            {/* Render User Photos - Now passing treeState directly */}
            {photos.map((photo) => (
              <ConnectedPolaroid key={photo.id} data={photo} treeState={treeState} />
            ))}

            {/* Ghost Photo when placing */}
            {mode === 'placing' && pendingPhotoUrl && treeState === 'assembled' && (
               <Float speed={5} rotationIntensity={0.5} floatIntensity={0.5}>
                 <group position={[3, 3, 3]}>
                   <ConnectedPolaroid 
                     treeState="assembled" 
                     data={{
                       id: 'preview',
                       url: pendingPhotoUrl,
                       treePosition: [0,0,0],
                       treeRotation: [0, -0.2, 0.1],
                       scatterPosition: [0,0,0],
                       scatterRotation: [0,0,0],
                       scale: 1
                     }} 
                   />
                 </group>
               </Float>
            )}
        </group>
      </Suspense>

      {/* Post Processing */}
      <EffectComposer disableNormalPass>
        {/* Cinematic Bloom */}
        <Bloom 
          luminanceThreshold={1.1} 
          mipmapBlur 
          intensity={1.0} 
          radius={0.5}
        />
        <Vignette eskil={false} offset={0.1} darkness={0.6} />
        <Noise opacity={0.05} /> 
      </EffectComposer>
    </Canvas>
  );
};

// Helper to bridge prop types
const ConnectedPolaroid: React.FC<{ data: any, treeState: TreeState }> = ({ data, treeState }) => {
    // We render the Polaroid, and inside Polaroid we will handle the damping logic 
    // to match Foliage/Ornaments
    return <Polaroid data={data} treeState={treeState} />;
}