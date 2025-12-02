import * as THREE from 'three';

export type TreeState = 'assembled' | 'dispersed';

export interface PhotoData {
  id: string;
  url: string;
  // The final position on the tree
  treePosition: [number, number, number];
  treeRotation: [number, number, number];
  // The random position in the cloud
  scatterPosition: [number, number, number];
  scatterRotation: [number, number, number];
  scale: number;
}

export interface TreeContextType {
  treeState: TreeState;
  setTreeState: (state: TreeState) => void;
  mode: 'viewing' | 'placing';
  setMode: (mode: 'viewing' | 'placing') => void;
  pendingPhotoUrl: string | null;
  setPendingPhotoUrl: (url: string | null) => void;
  addPhoto: (position: THREE.Vector3, normal: THREE.Vector3) => void;
  photos: PhotoData[];
}