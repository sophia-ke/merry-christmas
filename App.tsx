import React, { useState, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import * as THREE from 'three';
import { Experience } from './components/Experience';
import { UI } from './components/UI';
import { PhotoData, TreeContextType, TreeState } from './types';

// Helper to generate scatter pos
const getRandomScatterPos = (): [number, number, number] => {
    const sr = 10 + Math.random() * 8;
    const sTheta = Math.random() * Math.PI * 2;
    const sPhi = Math.acos(2 * Math.random() - 1);
    return [
        sr * Math.sin(sPhi) * Math.cos(sTheta),
        sr * Math.sin(sPhi) * Math.sin(sTheta),
        sr * Math.cos(sPhi)
    ];
};

const INITIAL_PHOTOS: PhotoData[] = [
  {
    id: 'demo-1',
    url: 'https://picsum.photos/400/500?random=1',
    treePosition: [1.2, 0.5, 1],
    treeRotation: [0, -0.5, 0],
    scatterPosition: getRandomScatterPos(),
    scatterRotation: [Math.random(), Math.random(), Math.random()],
    scale: 0.8
  },
  {
    id: 'demo-2',
    url: 'https://picsum.photos/400/500?random=2',
    treePosition: [-0.8, -1.5, 2.5],
    treeRotation: [0, 0.5, 0.1],
    scatterPosition: getRandomScatterPos(),
    scatterRotation: [Math.random(), Math.random(), Math.random()],
    scale: 0.8
  }
];

const App: React.FC = () => {
  const [treeState, setTreeState] = useState<TreeState>('assembled');
  const [mode, setMode] = useState<'viewing' | 'placing'>('viewing');
  const [pendingPhotoUrl, setPendingPhotoUrl] = useState<string | null>(null);
  const [photos, setPhotos] = useState<PhotoData[]>(INITIAL_PHOTOS);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    // Attempt autoplay
    if (audioRef.current) {
        audioRef.current.volume = 0.5;
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            console.log("Autoplay waiting for interaction");
          });
        }
    }

    // Unlock audio on first user interaction since we removed the button
    const enableAudio = () => {
        if (audioRef.current && audioRef.current.paused) {
            audioRef.current.play().catch(e => console.error("Could not play audio", e));
        }
        document.removeEventListener('click', enableAudio);
        document.removeEventListener('touchstart', enableAudio);
        document.removeEventListener('keydown', enableAudio);
    };

    document.addEventListener('click', enableAudio);
    document.addEventListener('touchstart', enableAudio);
    document.addEventListener('keydown', enableAudio);

    return () => {
        document.removeEventListener('click', enableAudio);
        document.removeEventListener('touchstart', enableAudio);
        document.removeEventListener('keydown', enableAudio);
    }
  }, []);

  const addPhoto = (point: THREE.Vector3, normal: THREE.Vector3) => {
    if (!pendingPhotoUrl) return;

    // Calculate rotation: look at the normal
    const dummy = new THREE.Object3D();
    dummy.position.copy(point);
    const lookAtPos = point.clone().add(normal);
    dummy.lookAt(lookAtPos);

    const newPhoto: PhotoData = {
      id: uuidv4(),
      url: pendingPhotoUrl,
      treePosition: [point.x, point.y, point.z],
      treeRotation: [dummy.rotation.x, dummy.rotation.y, 0],
      scatterPosition: getRandomScatterPos(),
      scatterRotation: [Math.random() * Math.PI, Math.random() * Math.PI, 0],
      scale: 0.8,
    };

    setPhotos([...photos, newPhoto]);
    setPendingPhotoUrl(null);
    setMode('viewing');
  };

  const context: TreeContextType = {
    treeState,
    setTreeState,
    mode,
    setMode,
    pendingPhotoUrl,
    setPendingPhotoUrl,
    addPhoto,
    photos
  };

  return (
    <div className="w-full h-screen bg-arix-emerald-dark relative overflow-hidden">
      {/* Background Music - Using a festive track. Note: Actual 'All I Want For Christmas' is copyrighted. */}
      <audio 
        ref={audioRef} 
        src="https://upload.wikimedia.org/wikipedia/commons/9/9b/We_Wish_You_a_Merry_Christmas_-_Kevin_MacLeod.ogg" 
        loop 
      />
      
      <UI context={context} />
      
      <div className="absolute inset-0 z-0">
        <Experience context={context} />
      </div>
    </div>
  );
};

export default App;