"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { APARTMENT_3D_BLUEPRINTS, type Apartment3DBlueprint } from "@/lib/three/layouts";
import { getArchPbrTextures, type ArchPbrTextures } from "@/lib/three/materials";
import { ProceduralRoomMesh } from "@/components/three/ProceduralRoomMesh";
import { ModularGltfLoader } from "@/components/three/ModularGltfLoader";
import type { ApartmentCode, ApartmentModelConfig } from "@/types/domain";

export type CameraViewMode = "perspective" | "topdown" | "room" | "interior";
export type StudioLightingMode = "daylight" | "twilight";
export type MultiFloorFocus = "all" | 1 | 2;

interface CameraRigProps {
  desiredPosition: [number, number, number];
  desiredTarget: [number, number, number];
  transitionNonce: number;
  autoRotate: boolean;
}

function SmoothCameraRig({
  desiredPosition,
  desiredTarget,
  transitionNonce,
  autoRotate,
}: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const isAnimatingRef = useRef(true);
  const targetPosVec = useRef(new THREE.Vector3(...desiredPosition));
  const targetLookVec = useRef(new THREE.Vector3(...desiredTarget));

  useEffect(() => {
    targetPosVec.current.set(...desiredPosition);
    targetLookVec.current.set(...desiredTarget);
    isAnimatingRef.current = true;
  }, [desiredPosition, desiredTarget, transitionNonce]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (isAnimatingRef.current) {
      const alpha = Math.min(1, delta * 4.8);
      camera.position.lerp(targetPosVec.current, alpha);
      controls.target.lerp(targetLookVec.current, alpha);
      controls.update();

      const distPos = camera.position.distanceTo(targetPosVec.current);
      const distLook = controls.target.distanceTo(targetLookVec.current);
      if (distPos < 0.04 && distLook < 0.04) {
        isAnimatingRef.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enablePan
      enableZoom
      enableRotate
      autoRotate={autoRotate}
      autoRotateSpeed={0.45}
      minDistance={2.2}
      maxDistance={34}
      maxPolarAngle={Math.PI / 2 - 0.05}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
      onStart={() => {
        isAnimatingRef.current = false;
      }}
    />
  );
}

function ArchitecturalStaircase({
  elevationY,
  tex,
}: {
  elevationY: number;
  tex: ArchPbrTextures | null;
}) {
  const steps = 10;
  return (
    <group position={[-0.2, 0.08, 0.2]}>
      {/* Central Sculptural Steel/Walnut Stringer */}
      <mesh castShadow position={[0, elevationY * 0.48, 0]} rotation={[-0.78, 0, 0]}>
        <boxGeometry args={[0.14, 0.14, elevationY * 1.48]} />
        <meshStandardMaterial color="#2c313b" metalness={0.5} roughness={0.32} />
      </mesh>
      {/* Floating Oak Stair Treads */}
      {Array.from({ length: steps }, (_, i) => {
        const progress = (i + 1) / (steps + 1);
        return (
          <mesh
            key={i}
            castShadow
            receiveShadow
            position={[0, progress * elevationY, 0.9 - progress * 2.15]}
          >
            <boxGeometry args={[1.05, 0.06, 0.24]} />
            <meshStandardMaterial map={tex?.oakDiffuse} color="#d4b38c" roughness={0.4} />
          </mesh>
        );
      })}
      {/* Tempered Glass Staircase Guardrail */}
      <mesh position={[0.54, elevationY * 0.56, -0.15]} rotation={[-0.78, 0, 0]}>
        <boxGeometry args={[0.03, 0.85, elevationY * 1.38]} />
        <meshPhysicalMaterial color="#c8dde9" transparent opacity={0.32} roughness={0.08} />
      </mesh>
    </group>
  );
}

function MultiFloorDuplexEnvelope({
  blueprint,
  showUpperFloor,
  tex,
}: {
  blueprint: Apartment3DBlueprint;
  showUpperFloor: boolean;
  tex: ArchPbrTextures | null;
}) {
  const elev = blueprint.floorElevation ?? 2.35;
  const halfW = blueprint.slabWidth / 2;
  const halfD = blueprint.slabDepth / 2;

  return (
    <group>
      {/* Foreground Interlocking Stone Paver Courtyard / Driveway Apron (Matching Reference Frame 4) */}
      <mesh
        receiveShadow
        position={[-halfW * 0.18, -0.05, halfD + 3.2]}
      >
        <boxGeometry args={[blueprint.slabWidth + 1.4, 0.1, 6.4]} />
        <meshStandardMaterial
          map={tex?.courtyardPaverDiffuse}
          bumpMap={tex?.courtyardPaverBump}
          bumpScale={0.025}
          color="#b2b7be"
          roughness={0.78}
        />
      </mesh>
      {/* Crisp Architectural Driveway Curb Border */}
      <mesh receiveShadow position={[-halfW * 0.18, 0.01, halfD + 6.42]}>
        <boxGeometry args={[blueprint.slabWidth + 1.5, 0.08, 0.18]} />
        <meshStandardMaterial color="#d4cec4" roughness={0.65} />
      </mesh>

      {/* Exterior Stacked Ashlar Stone Left Facade Column Wall (Spans Both Levels) */}
      <group position={[-halfW - 0.16, 0, -0.2]}>
        <mesh
          castShadow
          receiveShadow
          position={[0, (showUpperFloor ? elev * 2 + 0.15 : elev) / 2, 0]}
        >
          <boxGeometry
            args={[
              0.38,
              showUpperFloor ? elev * 2 + 0.3 : elev + 0.1,
              blueprint.slabDepth + 0.5,
            ]}
          />
          <meshStandardMaterial
            map={tex?.facadeStoneDiffuse}
            bumpMap={tex?.facadeStoneBump}
            bumpScale={0.022}
            color="#ede7de"
            roughness={0.68}
          />
        </mesh>

        {/* Charcoal Clad Architectural Pilasters on Left Wall */}
        {[-halfD * 0.55, halfD * 0.58].map((pz, idx) => (
          <mesh
            key={idx}
            castShadow
            position={[-0.18, (showUpperFloor ? elev * 2 : elev) / 2, pz]}
          >
            <boxGeometry
              args={[0.16, showUpperFloor ? elev * 2 + 0.25 : elev, 0.72]}
            />
            <meshStandardMaterial color="#2f3540" roughness={0.6} />
          </mesh>
        ))}

        {/* Projecting Cantilever Balcony & Wood Accent Planter Box on Left Elevation */}
        {showUpperFloor && (
          <group position={[-0.62, elev + 0.04, 1.4]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.92, 0.16, 3.2]} />
              <meshStandardMaterial color="#424852" roughness={0.55} />
            </mesh>
            <mesh position={[-0.44, 0.45, 0]}>
              <boxGeometry args={[0.04, 0.74, 3.16]} />
              <meshPhysicalMaterial color="#bfd6e6" transparent opacity={0.34} roughness={0.08} />
            </mesh>
            <mesh position={[-0.44, 0.84, 0]}>
              <boxGeometry args={[0.06, 0.04, 3.2]} />
              <meshStandardMaterial color="#262b33" metalness={0.5} />
            </mesh>
          </group>
        )}

        {/* Framed Exterior Windows on Left Elevation */}
        {[1.1, ...(showUpperFloor ? [elev + 1.1] : [])].map((wy, idx) => (
          <group key={idx} position={[-0.21, wy, -1.8]}>
            <mesh>
              <boxGeometry args={[0.06, 1.05, 1.42]} />
              <meshStandardMaterial color="#212730" roughness={0.35} metalness={0.4} />
            </mesh>
            <mesh position={[-0.02, 0, 0]}>
              <boxGeometry args={[0.04, 0.92, 1.28]} />
              <meshPhysicalMaterial
                color="#84aac7"
                emissive="#ffe2b5"
                emissiveIntensity={0.22}
                roughness={0.08}
                metalness={0.25}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Rear Exterior Stucco Wall Backing */}
      <mesh
        castShadow
        receiveShadow
        position={[0, (showUpperFloor ? elev * 2 : elev) / 2, -halfD - 0.14]}
      >
        <boxGeometry
          args={[
            blueprint.slabWidth + 0.4,
            showUpperFloor ? elev * 2 + 0.25 : elev + 0.1,
            0.28,
          ]}
        />
        <meshStandardMaterial
          map={tex?.facadeStoneDiffuse}
          color="#ebe5dc"
          roughness={0.68}
        />
      </mesh>

      {/* Second-Floor Structural Cutaway Ceiling/Floor Slab + Crisp White Cut Edge */}
      {showUpperFloor && (
        <group position={[0, elev - 0.09, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[blueprint.slabWidth + 0.14, 0.18, blueprint.slabDepth + 0.14]} />
            <meshStandardMaterial
              map={tex?.travertineDiffuse}
              color="#dfd7ca"
              roughness={0.5}
            />
          </mesh>
          {/* Crisp Cut Section Fascia Edge (Matching Reference Frame 4!) */}
          <mesh position={[0, 0, halfD + 0.08]}>
            <boxGeometry args={[blueprint.slabWidth + 0.16, 0.18, 0.04]} />
            <meshStandardMaterial color="#f5f1ea" roughness={0.42} />
          </mesh>
          <mesh position={[halfW + 0.08, 0, 0]}>
            <boxGeometry args={[0.04, 0.18, blueprint.slabDepth + 0.16]} />
            <meshStandardMaterial color="#d8c096" metalness={0.35} roughness={0.32} />
          </mesh>

          {/* Architectural Modern Stepped Perimeter Roof Parapet (Open Top Cutaway revealing L2 rooms!) */}
          <group position={[0, elev - 0.08, 0]}>
            {/* Rear Parapet Cornice */}
            <mesh castShadow position={[0, 0.16, -halfD - 0.08]}>
              <boxGeometry args={[blueprint.slabWidth + 0.36, 0.34, 0.36]} />
              <meshStandardMaterial map={tex?.facadeStoneDiffuse} color="#e2ddd4" roughness={0.58} />
            </mesh>
            {/* Left Side Stepped Roof Cornice + Canopy Rim */}
            <mesh castShadow position={[-halfW - 0.08, 0.16, -0.2]}>
              <boxGeometry args={[0.42, 0.34, blueprint.slabDepth + 0.35]} />
              <meshStandardMaterial map={tex?.facadeStoneDiffuse} color="#e6e1d8" roughness={0.58} />
            </mesh>
            <mesh castShadow position={[-halfW * 0.45, 0.3, -halfD + 0.45]}>
              <boxGeometry args={[blueprint.slabWidth * 0.56, 0.1, 1.15]} />
              <meshStandardMaterial color="#d0c8bb" roughness={0.5} />
            </mesh>
          </group>
        </group>
      )}

      {/* Sculptural Floating Oak & Glass Staircase Connecting Level 1 -> Level 2 */}
      <ArchitecturalStaircase elevationY={elev} tex={tex} />
    </group>
  );
}

export function ApartmentDollhouseCanvas({
  apartmentCode,
  modelConfig,
  selectedRoomKey,
  viewMode,
  transitionNonce,
  autoRotate,
  studioMood = "daylight",
  floorFocus = "all",
  onSelectRoom,
}: {
  apartmentCode: ApartmentCode;
  modelConfig?: ApartmentModelConfig | null;
  selectedRoomKey: string | null;
  viewMode: CameraViewMode;
  transitionNonce: number;
  autoRotate: boolean;
  studioMood?: StudioLightingMode;
  floorFocus?: MultiFloorFocus;
  onSelectRoom: (roomKey: string) => void;
}) {
  const [hoveredRoomName, setHoveredRoomName] = useState<string | null>(null);
  const tex = useMemo(() => getArchPbrTextures(), []);
  const blueprint = APARTMENT_3D_BLUEPRINTS[apartmentCode] || APARTMENT_3D_BLUEPRINTS["2BHK"];
  const selectedRoom = blueprint.rooms.find((r) => r.roomKey === selectedRoomKey) || null;
  const floorElev = blueprint.floorElevation ?? 2.35;

  // Automatically clear upper slab when zooming inside a Level 1 room on a 2-floor building
  const effectiveFloorFilter: MultiFloorFocus = useMemo(() => {
    if (!blueprint.isMultiFloor) return "all";
    if (floorFocus !== "all") return floorFocus;
    if ((viewMode === "room" || viewMode === "interior") && selectedRoom?.floorLevel === 1) {
      return 1;
    }
    return "all";
  }, [blueprint.isMultiFloor, floorFocus, viewMode, selectedRoom?.floorLevel]);

  const showLevel1 = effectiveFloorFilter === "all" || effectiveFloorFilter === 1;
  const showLevel2 =
    Boolean(blueprint.isMultiFloor) &&
    (effectiveFloorFilter === "all" || effectiveFloorFilter === 2);

  let desiredPosition: [number, number, number] = blueprint.perspectivePos;
  let desiredTarget: [number, number, number] = blueprint.target;

  if (viewMode === "topdown") {
    desiredPosition = blueprint.topDownPos;
    desiredTarget = blueprint.target;
  } else if (viewMode === "interior" && selectedRoom) {
    desiredPosition = selectedRoom.interiorPosition;
    desiredTarget = selectedRoom.interiorTarget;
  } else if (viewMode === "room" && selectedRoom) {
    desiredPosition = selectedRoom.cameraPosition;
    desiredTarget = selectedRoom.cameraTarget;
  } else if (blueprint.isMultiFloor && effectiveFloorFilter === 2) {
    desiredPosition = [blueprint.perspectivePos[0] * 0.9, blueprint.perspectivePos[1] + 2.2, blueprint.perspectivePos[2] * 0.9];
    desiredTarget = [0, floorElev + 0.6, 0];
  } else if (blueprint.isMultiFloor && effectiveFloorFilter === 1) {
    desiredPosition = [blueprint.perspectivePos[0] * 0.92, blueprint.perspectivePos[1] - 1.2, blueprint.perspectivePos[2] * 0.92];
    desiredTarget = [0, 0.5, 0];
  }

  const isDay = studioMood === "daylight";

  const proceduralDollhouse = (
    <group>
      {/* Crisp Architectural Presentation Plinth Slab */}
      <mesh receiveShadow position={[0, -0.14, 0]}>
        <boxGeometry args={[blueprint.slabWidth + 0.52, 0.28, blueprint.slabDepth + 0.52]} />
        <meshStandardMaterial
          color={isDay ? "#d8d3c9" : "#1f2533"}
          roughness={0.5}
          metalness={isDay ? 0.08 : 0.22}
        />
      </mesh>
      <mesh position={[0, 0.012, 0]}>
        <boxGeometry args={[blueprint.slabWidth + 0.58, 0.025, blueprint.slabDepth + 0.58]} />
        <meshStandardMaterial color="#d8ba82" metalness={0.52} roughness={0.28} />
      </mesh>

      {blueprint.isMultiFloor && (
        <MultiFloorDuplexEnvelope
          blueprint={blueprint}
          showUpperFloor={showLevel2}
          tex={tex}
        />
      )}

      {blueprint.rooms
        .filter((room) => {
          const lvl = room.floorLevel ?? 1;
          if (lvl === 1 && !showLevel1) return false;
          if (lvl === 2 && !showLevel2) return false;
          return true;
        })
        .map((room) => {
          const lvl = room.floorLevel ?? 1;
          const elevY = lvl === 2 ? floorElev : 0;
          return (
            <ProceduralRoomMesh
              key={room.roomKey}
              room={room}
              isSelected={selectedRoomKey === room.roomKey}
              isDimmed={Boolean(selectedRoomKey && selectedRoomKey !== room.roomKey)}
              showPins={viewMode === "perspective"}
              elevationY={elevY}
              onSelect={onSelectRoom}
              onHoverChange={setHoveredRoomName}
            />
          );
        })}
    </group>
  );

  const shouldUseExternalGltf =
    modelConfig &&
    (modelConfig.format === "glb" || modelConfig.format === "gltf") &&
    Boolean(modelConfig.modelUrl);

  const stageBgClass = isDay
    ? blueprint.isMultiFloor
      ? "bg-gradient-to-b from-[#3d78c4] via-[#8ab6e3] to-[#f4f7fb]"
      : "bg-gradient-to-b from-[#d8e1ed] via-[#eef2f7] to-[#ffffff]"
    : "bg-gradient-to-b from-[#070b14] via-[#0a111f] to-[#060911]";

  const canvasBgHex = isDay
    ? blueprint.isMultiFloor
      ? "#9fc2e6"
      : "#ecf1f7"
    : "#070b14";

  return (
    <div className={`relative h-full w-full overflow-hidden rounded-3xl ${stageBgClass}`}>
      {hoveredRoomName && !selectedRoomKey && (
        <div className="pointer-events-none absolute left-1/2 top-16 z-20 -translate-x-1/2 rounded-full border border-[#e8cfa0]/60 bg-[#0b101a]/88 px-4 py-1.5 text-xs font-medium text-[#ecd4a4] shadow-xl backdrop-blur-md">
          {hoveredRoomName} &bull; Click to Walk Inside
        </div>
      )}
      <Canvas
        shadows="soft"
        dpr={[1, 2]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isDay ? 1.12 : 1.04,
        }}
        camera={{
          position: blueprint.perspectivePos,
          fov: 40,
          near: 0.1,
          far: 140,
        }}
        className="touch-none"
      >
        <color attach="background" args={[canvasBgHex]} />
        <fog attach="fog" args={[canvasBgHex, 28, 65]} />

        {/* Self-Contained Studio Softbox Environment Reflections (Zero Network Fetches) */}
        <Environment resolution={256} frames={1} environmentIntensity={isDay ? 0.92 : 0.65}>
          <Lightformer
            form="rect"
            intensity={isDay ? 2.6 : 1.5}
            color="#fff7ea"
            position={[0, 10, 4]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[20, 14, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.4}
            color="#b7d2f2"
            position={[-10, 5, -6]}
            rotation={[0, Math.PI / 3, 0]}
            scale={[14, 8, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#ffe5be"
            position={[10, 4, 8]}
            rotation={[0, -Math.PI / 4, 0]}
            scale={[12, 8, 1]}
          />
        </Environment>

        {/* Primary ArchViz Daylight / Twilight Illumination */}
        <ambientLight intensity={isDay ? 0.85 : 0.7} color={isDay ? "#fffcf7" : "#d8e0ef"} />
        <hemisphereLight
          args={[isDay ? "#f4f7fc" : "#a8bfe0", isDay ? "#bfa88a" : "#3a3126", isDay ? 0.95 : 0.8]}
        />
        <directionalLight
          castShadow
          position={[14, 21, 13]}
          intensity={isDay ? 2.15 : 1.85}
          color="#fff4e0"
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-bias={-0.0004}
          shadow-camera-near={2}
          shadow-camera-far={55}
          shadow-camera-left={-15}
          shadow-camera-right={15}
          shadow-camera-top={15}
          shadow-camera-bottom={-15}
        />
        <directionalLight
          position={[-12, 9, -10]}
          intensity={isDay ? 0.72 : 0.65}
          color="#9fc0eb"
        />

        {/* Subtle Architectural Ground Studio Shadow Catcher */}
        <ContactShadows
          position={[0, -0.28, 0]}
          opacity={isDay ? 0.34 : 0.52}
          scale={28}
          blur={2.2}
          far={12}
          color={isDay ? "#2d3748" : "#020408"}
        />

        {shouldUseExternalGltf && modelConfig.modelUrl ? (
          <ModularGltfLoader
            modelUrl={modelConfig.modelUrl}
            fallback={proceduralDollhouse}
          />
        ) : (
          proceduralDollhouse
        )}

        <SmoothCameraRig
          desiredPosition={desiredPosition}
          desiredTarget={desiredTarget}
          transitionNonce={transitionNonce}
          autoRotate={autoRotate && !selectedRoomKey && viewMode === "perspective"}
        />
      </Canvas>
    </div>
  );
}
