import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment, Html, useGLTF, Bounds } from '@react-three/drei';
import * as THREE from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { RotateCw, Maximize2, Box as BoxIcon } from 'lucide-react';

export interface AIShape {
  floors?: number;
  widthRatio?: number;
  depthRatio?: number;
  roofType?: 'flat' | 'pitched' | 'dome' | 'stepped';
  roofPitch?: number;
  windowDensity?: number;
  litRatio?: number;
  dominantColor?: string;
  trimColor?: string;
  roughness?: number;
  hasBalconies?: boolean;
  balconyDepth?: number;
  hasColumns?: boolean;
  asymmetry?: number;
}

export interface Building3DViewerProps {
  floors: number;
  buildingType: string;
  style: string;
  exterior: string;
  landscaping: boolean;
  furnishing: string;
  aiImageUrl?: string | null;
  aiShape?: AIShape | null;
  meshUrl?: string | null;
  meshTextureUrl?: string | null;
}

function RotatingGroup({ autoRotate, children }: { autoRotate: boolean; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (autoRotate && ref.current) ref.current.rotation.y += delta * 0.25;
  });
  return <group ref={ref}>{children}</group>;
}

function GeneratedMesh({ url, textureUrl, wireframe }: { url: string; textureUrl?: string | null; wireframe: boolean }) {
  const isObj = url.toLowerCase().endsWith('.obj') || url.includes('.obj?');
  // Dynamic-import OBJLoader from three examples
  const obj = isObj ? useLoader(OBJLoader as any, url) : null;
  const gltf = !isObj ? useGLTF(url) : null;
  const texture = textureUrl ? useLoader(THREE.TextureLoader, textureUrl) : null;
  if (texture) texture.colorSpace = THREE.SRGBColorSpace;

  const root = useMemo(() => (isObj ? (obj as any).clone(true) : (gltf as any).scene.clone(true)), [isObj, obj, gltf]);

  useEffect(() => {
    root.traverse((o: any) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        if (isObj) {
          o.material = new THREE.MeshStandardMaterial({
            map: texture ?? null,
            color: texture ? 0xffffff : 0xbfbcb4,
            roughness: 0.7,
            metalness: 0.05,
            wireframe,
          });
        } else {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m: any) => { if (m) m.wireframe = wireframe; });
        }
      }
    });
  }, [root, wireframe, isObj, texture]);

  return <primitive object={root} />;
}

function AIBackdrop({ url }: { url: string }) {
  const texture = useLoader(THREE.TextureLoader, url);
  texture.colorSpace = THREE.SRGBColorSpace;
  return (
    <mesh position={[0, 6, -12]}>
      <planeGeometry args={[28, 14]} />
      <meshBasicMaterial map={texture} toneMapped={false} transparent opacity={0.85} />
    </mesh>
  );
}

function AIFacade({ url, width, height, z }: { url: string; width: number; height: number; z: number }) {
  const texture = useLoader(THREE.TextureLoader, url);
  texture.colorSpace = THREE.SRGBColorSpace;
  return (
    <mesh position={[0, height / 2, z + 0.02]} castShadow receiveShadow>
      {/* High-res plane so displacement actually deforms vertices */}
      <planeGeometry args={[width, height, 96, 128]} />
      <meshStandardMaterial
        map={texture}
        displacementMap={texture}
        displacementScale={0.35}
        displacementBias={-0.05}
        roughness={0.55}
        metalness={0.15}
        toneMapped={false}
      />
    </mesh>
  );
}

const EXTERIOR_MATERIAL: Record<string, { color: string; roughness: number; metalness: number }> = {
  Concrete: { color: '#bfbcb4', roughness: 0.85, metalness: 0.05 },
  Glass: { color: '#7fb8c9', roughness: 0.1, metalness: 0.6 },
  Brick: { color: '#9a4a32', roughness: 0.95, metalness: 0.02 },
  Stone: { color: '#8a8275', roughness: 0.9, metalness: 0.05 },
  'Wood Cladding': { color: '#7a4b27', roughness: 0.75, metalness: 0.03 },
};

const TYPE_FOOTPRINT: Record<string, { w: number; d: number }> = {
  Residential: { w: 4, d: 3.2 },
  Commercial: { w: 5.5, d: 4 },
  Villa: { w: 5, d: 4.5 },
  Apartment: { w: 4.5, d: 3.5 },
};

function WindowGrid({ width, height, y, z, rotationY = 0, lit }: { width: number; height: number; y: number; z: number; rotationY?: number; lit: boolean }) {
  const cols = Math.max(2, Math.floor(width / 0.7));
  const rows = 1;
  const windows = [];
  const cellW = width / (cols + 1);
  for (let c = 0; c < cols; c++) {
    const x = -width / 2 + cellW * (c + 1);
    windows.push(
      <mesh key={`${c}-${rows}`} position={[x, 0, 0]}>
        <planeGeometry args={[cellW * 0.55, height * 0.5]} />
        <meshStandardMaterial
          color={lit ? '#ffd98a' : '#1a2733'}
          emissive={lit ? '#c9a84c' : '#000'}
          emissiveIntensity={lit ? 0.8 : 0}
          roughness={0.2}
          metalness={0.4}
        />
      </mesh>
    );
  }
  return (
    <group position={[0, y, z]} rotation={[0, rotationY, 0]}>
      {windows}
    </group>
  );
}

function Tree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 0.6, 6]} />
        <meshStandardMaterial color="#4a3320" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.85, 0]} castShadow>
        <coneGeometry args={[0.35, 0.9, 8]} />
        <meshStandardMaterial color="#3e5e3a" roughness={0.85} />
      </mesh>
    </group>
  );
}

function Building({ floors, buildingType, style, exterior, landscaping, furnishing, aiImageUrl, aiShape, autoRotate, wireframe }: Building3DViewerProps & { autoRotate: boolean; wireframe: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const floorHeight = 1.1;
  const base = TYPE_FOOTPRINT[buildingType] ?? TYPE_FOOTPRINT.Residential;
  const mat = EXTERIOR_MATERIAL[exterior] ?? EXTERIOR_MATERIAL.Concrete;

  // AI-derived overrides (vision analysis of the generated render)
  const effFloors = Math.max(1, Math.round(aiShape?.floors ?? floors));
  const w = base.w * (aiShape?.widthRatio ?? 1);
  const d = base.d * (aiShape?.depthRatio ?? 1);
  const facadeColor = aiShape?.dominantColor ?? mat.color;
  const trimColor = aiShape?.trimColor ?? '#c9a84c';
  const roughness = aiShape?.roughness ?? mat.roughness;
  const roofType = aiShape?.roofType ?? (['Colonial', 'Mediterranean'].includes(style) ? 'pitched' : 'flat');
  const roofPitch = aiShape?.roofPitch ?? 0.9;
  const windowDensity = aiShape?.windowDensity ?? 0.6;
  const litRatio = aiShape?.litRatio ?? (furnishing === 'Fully Styled' ? 0.85 : furnishing === 'Furnished' ? 0.5 : 0.1);
  const hasBalconies = aiShape?.hasBalconies ?? false;
  const balconyDepth = aiShape?.balconyDepth ?? 0.3;
  const hasColumns = aiShape?.hasColumns ?? false;
  const asymmetry = aiShape?.asymmetry ?? 0;

  const totalH = effFloors * floorHeight;

  const litMap = useMemo(() => {
    const arr: boolean[] = [];
    for (let i = 0; i < effFloors * 4; i++) arr.push(Math.random() < litRatio);
    return arr;
  }, [effFloors, litRatio]);

  useFrame((_, delta) => {
    if (autoRotate && groupRef.current) groupRef.current.rotation.y += delta * 0.25;
  });

  const floorsArr = Array.from({ length: effFloors });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Building shell — stepped massing when asymmetry > 0 or roofType=stepped */}
      {floorsArr.map((_, i) => {
        const stepScale =
          roofType === 'stepped'
            ? 1 - (i / effFloors) * 0.35
            : 1 - asymmetry * (i / effFloors) * 0.25;
        const offsetX = asymmetry * (i / effFloors) * w * 0.15;
        return (
          <mesh
            key={i}
            position={[offsetX, i * floorHeight + floorHeight / 2, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[w * stepScale, floorHeight * 0.98, d * stepScale]} />
            <meshStandardMaterial color={facadeColor} roughness={roughness} metalness={mat.metalness} wireframe={wireframe} />
          </mesh>
        );
      })}

      {/* Floor trim */}
      {floorsArr.map((_, i) => (
        <mesh key={`trim-${i}`} position={[0, (i + 1) * floorHeight, 0]}>
          <boxGeometry args={[w + 0.04, 0.04, d + 0.04]} />
          <meshStandardMaterial color={trimColor} roughness={0.4} metalness={0.7} />
        </mesh>
      ))}

      {/* Balconies */}
      {hasBalconies && !wireframe && floorsArr.slice(1).map((_, idx) => {
        const i = idx + 1;
        return (
          <mesh
            key={`bal-${i}`}
            position={[0, i * floorHeight + 0.05, d / 2 + balconyDepth / 2]}
            castShadow
          >
            <boxGeometry args={[w * 0.7, 0.08, balconyDepth]} />
            <meshStandardMaterial color={trimColor} roughness={0.5} metalness={0.5} />
          </mesh>
        );
      })}

      {/* Columns at the front */}
      {hasColumns && !wireframe && [-1, 1].map((sx) => (
        <mesh key={`col-${sx}`} position={[sx * w * 0.42, totalH / 2, d / 2 + 0.05]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, totalH, 12]} />
          <meshStandardMaterial color={trimColor} roughness={0.4} metalness={0.6} />
        </mesh>
      ))}

      {/* Windows scaled by density */}
      {!wireframe && floorsArr.map((_, i) => {
        const y = i * floorHeight + floorHeight / 2;
        const wWidth = w * (0.5 + windowDensity * 0.45);
        const dWidth = d * (0.5 + windowDensity * 0.45);
        return (
          <group key={`win-${i}`}>
            <WindowGrid width={wWidth} height={floorHeight} y={y} z={d / 2 + 0.01} lit={litMap[i * 4]} />
            <WindowGrid width={wWidth} height={floorHeight} y={y} z={-d / 2 - 0.01} rotationY={Math.PI} lit={litMap[i * 4 + 1]} />
            <WindowGrid width={dWidth} height={floorHeight} y={y} z={0} rotationY={Math.PI / 2} lit={litMap[i * 4 + 2]} />
            <WindowGrid width={dWidth} height={floorHeight} y={y} z={0} rotationY={-Math.PI / 2} lit={litMap[i * 4 + 3]} />
          </group>
        );
      })}

      {/* Roof — type from AI */}
      {roofType === 'pitched' && (
        <mesh position={[0, totalH + roofPitch / 2, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[Math.max(w, d) * 0.78, roofPitch, 4]} />
          <meshStandardMaterial color="#5a2a1c" roughness={0.8} wireframe={wireframe} />
        </mesh>
      )}
      {roofType === 'dome' && (
        <mesh position={[0, totalH + 0.05, 0]} castShadow>
          <sphereGeometry args={[Math.min(w, d) * 0.55, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={trimColor} roughness={0.45} metalness={0.55} wireframe={wireframe} />
        </mesh>
      )}
      {(roofType === 'flat' || roofType === 'stepped') && (
        <mesh position={[0, totalH + 0.05, 0]} castShadow>
          <boxGeometry args={[w + 0.2, 0.1, d + 0.2]} />
          <meshStandardMaterial color="#2a2a2a" roughness={0.9} wireframe={wireframe} />
        </mesh>
      )}

      {/* Entrance */}
      <mesh position={[0, 0.45, d / 2 + 0.02]} castShadow>
        <boxGeometry args={[0.7, 0.9, 0.05]} />
        <meshStandardMaterial color={trimColor} roughness={0.3} metalness={0.8} />
      </mesh>

      {/* AI render as displacement-mapped facade — actual vertex deformation */}
      {aiImageUrl && !wireframe && (
        <Suspense fallback={null}>
          <AIFacade url={aiImageUrl} width={w * 0.98} height={totalH * 0.98} z={d / 2} />
        </Suspense>
      )}
    </group>
  );
}

function Scene({ landscaping, ...props }: Building3DViewerProps & { autoRotate: boolean; wireframe: boolean }) {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[8, 12, 6]}
        intensity={1.6}
        color="#fff2d4"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-6, 4, -4]} intensity={0.4} color="#c9a84c" />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color={landscaping ? '#2d3b27' : '#1a1a1a'} roughness={1} />
      </mesh>

      {/* Pathway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 5]} receiveShadow>
        <planeGeometry args={[1.2, 8]} />
        <meshStandardMaterial color="#7a7060" roughness={0.95} />
      </mesh>

      {props.meshUrl ? (
        <RotatingGroup autoRotate={props.autoRotate}>
          <Bounds fit clip observe margin={1.2}>
            <Suspense fallback={null}>
              <GeneratedMesh url={props.meshUrl} textureUrl={props.meshTextureUrl} wireframe={props.wireframe} />
            </Suspense>
          </Bounds>
        </RotatingGroup>
      ) : (
        <Building {...props} landscaping={landscaping} />
      )}

      {/* Trees */}
      {landscaping &&
        [
          [-4, 0, 3], [4, 0, 3], [-5, 0, -2], [5, 0, -2],
          [-3.5, 0, 5.5], [3.5, 0, 5.5], [-6, 0, 1], [6, 0, 1],
        ].map((p, i) => <Tree key={i} position={p as [number, number, number]} />)}

      {props.aiImageUrl && (
        <Suspense fallback={null}>
          <AIBackdrop url={props.aiImageUrl} />
        </Suspense>
      )}

      <ContactShadows position={[0, 0.005, 0]} opacity={0.55} scale={20} blur={2.5} far={8} />
      <Environment preset="sunset" />
      <fog attach="fog" args={['#0d0d0d', 18, 38]} />
    </>
  );
}

export default function Building3DViewer(props: Building3DViewerProps) {
  const [autoRotate, setAutoRotate] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const controlsRef = useRef<any>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleSnapshot = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `nsquare-3d-${Date.now()}.png`;
    a.click();
  };

  const handleReset = () => controlsRef.current?.reset();

  return (
    <div className="relative w-full aspect-video bg-surface rounded-lg border border-border overflow-hidden">
      <Canvas
        shadows
        camera={{ position: [9, 6, 10], fov: 40 }}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        onCreated={({ gl }) => { canvasRef.current = gl.domElement; }}
      >
        <color attach="background" args={['#0d0d0d']} />
        <Suspense fallback={<Html center><div className="text-primary text-sm font-body">Loading 3D scene…</div></Html>}>
          <Scene {...props} autoRotate={autoRotate} wireframe={wireframe} />
        </Suspense>
        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.08}
          minDistance={6}
          maxDistance={25}
          maxPolarAngle={Math.PI / 2.1}
          target={[0, 1.5, 0]}
        />
      </Canvas>

      {/* Overlay controls */}
      <div className="absolute top-3 right-3 flex gap-2">
        <button
          onClick={() => setAutoRotate(v => !v)}
          className={`px-3 py-2 rounded-md text-xs font-body border backdrop-blur-md transition-colors flex items-center gap-1.5 ${autoRotate ? 'bg-primary/20 border-primary text-primary' : 'bg-background/60 border-border text-muted-foreground hover:text-foreground'}`}
          title="Auto-rotate"
        >
          <RotateCw size={12} /> Rotate
        </button>
        <button
          onClick={() => setWireframe(v => !v)}
          className={`px-3 py-2 rounded-md text-xs font-body border backdrop-blur-md transition-colors flex items-center gap-1.5 ${wireframe ? 'bg-primary/20 border-primary text-primary' : 'bg-background/60 border-border text-muted-foreground hover:text-foreground'}`}
          title="Wireframe"
        >
          <BoxIcon size={12} /> Wire
        </button>
        <button
          onClick={handleReset}
          className="px-3 py-2 rounded-md text-xs font-body border border-border bg-background/60 text-muted-foreground hover:text-foreground backdrop-blur-md flex items-center gap-1.5"
          title="Reset view"
        >
          <Maximize2 size={12} /> Reset
        </button>
      </div>

      {/* Hint */}
      <div className="absolute bottom-3 left-3 text-[10px] tracking-[0.2em] uppercase text-muted-foreground/70 font-body backdrop-blur-md bg-background/40 px-2 py-1 rounded">
        Drag to orbit · Scroll to zoom
      </div>

      {/* Snapshot button surfaced via window event */}
      <button
        data-snapshot
        onClick={handleSnapshot}
        className="hidden"
        aria-hidden
      />
    </div>
  );
}
