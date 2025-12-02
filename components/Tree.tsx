import React, { useRef, useMemo } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Ornaments } from './Ornaments';
import { Foliage } from './Foliage';
import { TreeState } from '../types';

interface TreeProps {
  treeState: TreeState;
  onTreeClick: (point: THREE.Vector3, normal: THREE.Vector3) => void;
  isPlacing: boolean;
}

export const Tree: React.FC<TreeProps> = ({ treeState, onTreeClick, isPlacing }) => {
  const groupRef = useRef<THREE.Group>(null);
  const clickProgressRef = useRef(0);

  // We track progress just for the click interaction check
  useFrame((_, delta) => {
    const target = treeState === 'assembled' ? 1 : 0;
    clickProgressRef.current = THREE.MathUtils.damp(clickProgressRef.current, target, 2.5, delta);
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    // Only allow clicking if we are mostly assembled
    if (clickProgressRef.current > 0.9 && e.point && e.face) {
      onTreeClick(e.point, e.face.normal);
    }
  };

  return (
    <group ref={groupRef} position={[0, -2, 0]}>
      
      {/* Interactive Hit Box (Only active when assembled) */}
      <mesh 
        visible={false}
        onClick={handleClick}
        onPointerOver={() => isPlacing && clickProgressRef.current > 0.9 && (document.body.style.cursor = 'crosshair')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        <coneGeometry args={[3.5, 10, 16]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      <Foliage treeState={treeState} />
      <Ornaments treeState={treeState} />

      {/* Trunk */}
      <TreeTrunk treeState={treeState} />
      
      {/* Star */}
      <TreeStar treeState={treeState} />

    </group>
  );
};

// --- Sub Components for internal animation ---

const TreeTrunk: React.FC<{ treeState: TreeState }> = ({ treeState }) => {
    const meshRef = useRef<THREE.Mesh>(null);
    const scale = useRef(treeState === 'assembled' ? 1 : 0);
    
    useFrame((_, delta) => {
        const target = treeState === 'assembled' ? 1 : 0;
        scale.current = THREE.MathUtils.damp(scale.current, target, 2.5, delta);
        if (meshRef.current) {
            meshRef.current.scale.setScalar(scale.current);
            meshRef.current.position.y = -4.5 * scale.current; 
        }
    });
    
    return (
        <mesh ref={meshRef} castShadow>
            <cylinderGeometry args={[0.5, 0.7, 2, 16]} />
            <meshStandardMaterial color="#3d2817" roughness={0.9} />
        </mesh>
    );
};

const TreeStar: React.FC<{ treeState: TreeState }> = ({ treeState }) => {
    const groupRef = useRef<THREE.Group>(null);
    const scale = useRef(treeState === 'assembled' ? 1 : 0);
    
    useFrame((_, delta) => {
        const target = treeState === 'assembled' ? 1 : 0;
        scale.current = THREE.MathUtils.damp(scale.current, target, 2.5, delta);
        if (groupRef.current) {
            groupRef.current.scale.setScalar(scale.current);
            groupRef.current.rotation.y += delta * 0.5;
        }
    });

    const starShape = useMemo(() => {
        const shape = new THREE.Shape();
        const points = 5;
        const outerRadius = 0.4;
        const innerRadius = 0.2; 
        
        for (let i = 0; i < points * 2; i++) {
            const r = i % 2 === 0 ? outerRadius : innerRadius;
            const a = (i / points) * Math.PI;
            // Rotate to align top point upwards
            const angle = a + Math.PI / 2;
            
            const x = r * Math.cos(angle);
            const y = r * Math.sin(angle);
            
            if (i === 0) shape.moveTo(x, y);
            else shape.lineTo(x, y);
        }
        shape.closePath();
        return shape;
    }, []);

    const extrudeSettings = useMemo(() => ({
        depth: 0.15,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.02,
        bevelSegments: 4
    }), []);

    return (
        <group ref={groupRef} position={[0, 4.8, 0]}>
             <mesh position={[0, 0, -0.075]}>
                <extrudeGeometry args={[starShape, extrudeSettings]} />
                <meshStandardMaterial 
                    color="#F5E080" 
                    emissive="#F5E080" 
                    emissiveIntensity={2} 
                    toneMapped={false} 
                />
            </mesh>
            <pointLight distance={4} intensity={5} color="#F5E080" />
        </group>
    );
};
