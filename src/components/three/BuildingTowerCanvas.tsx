"use client";

import React, { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  BUILDING_TYPOLOGIES,
  TOWER_FLOORS,
  getFloorBand,
} from "@/lib/three/layouts";
import { getArchPbrTextures, type ArchPbrTextures } from "@/lib/three/materials";
import type { BuildingModelStyle } from "@/types/domain";

function ArticulatedTowerMesh({
  selectedFloor,
  onSelectFloor,
  tex,
}: {
  selectedFloor: number;
  onSelectFloor: (floor: number) => void;
  tex: ArchPbrTextures | null;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const [hoveredFloor, setHoveredFloor] = useState<number | null>(null);

  useFrame((_, delta) => {
    if (groupRef.current && hoveredFloor === null) {
      groupRef.current.rotation.y += delta * 0.06;
    }
  });

  const floorHeight = 0.26;
  const totalHeight = 24 * floorHeight;
  const floors = useMemo(() => TOWER_FLOORS, []);

  return (
    <group ref={groupRef} position={[0, -3.5, 0]}>
      {/* Dusk Urban Ground Plane & Illuminated Boulevard Streets (Matching Reference Frame 3) */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[18, 64]} />
        <meshStandardMaterial color="#0b1220" roughness={0.62} metalness={0.2} />
      </mesh>
      {/* Glowing Warm Boulevard Curving Avenues */}
      <mesh position={[0, 0.01, 2.8]} rotation={[-Math.PI / 2, 0, 0.14]}>
        <planeGeometry args={[18, 0.72]} />
        <meshStandardMaterial color="#182032" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.016, 2.8]} rotation={[-Math.PI / 2, 0, 0.14]}>
        <planeGeometry args={[16, 0.08]} />
        <meshStandardMaterial emissive="#f4a852" emissiveIntensity={1.4} color="#ffd99c" />
      </mesh>
      <mesh position={[-2.9, 0.01, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2 - 0.1]}>
        <planeGeometry args={[16, 0.6]} />
        <meshStandardMaterial color="#161f30" roughness={0.5} />
      </mesh>

      {/* Landscaped Palm Trees Around Podium Base */}
      {[
        [-2.5, 1.9],
        [-1.3, 2.15],
        [1.4, 2.1],
        [2.6, 1.85],
        [-2.7, -1.7],
        [2.6, -1.7],
      ].map(([tx, tz], idx) => (
        <group key={idx} position={[tx, 0, tz]}>
          <mesh castShadow position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.03, 0.05, 0.44, 6]} />
            <meshStandardMaterial color="#423326" />
          </mesh>
          <mesh castShadow position={[0, 0.48, 0]}>
            <dodecahedronGeometry args={[0.2, 1]} />
            <meshStandardMaterial color="#2c4a2e" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Frosted Contextual Urban Skyline Neighbors */}
      {[
        [-5.6, 1.8, -3.6, 1.5, 3.6, 1.4],
        [5.4, 1.4, -4.1, 1.6, 2.8, 1.3],
        [-4.9, 2.4, 2.9, 1.25, 4.8, 1.2],
        [5.6, 1.1, 2.8, 1.4, 2.2, 1.4],
        [-2.1, 2.9, -4.6, 1.4, 5.8, 1.4],
      ].map(([x, y, z, w, h, d], idx) => (
        <mesh key={idx} position={[x, y, z]}>
          <boxGeometry args={[w, h, d]} />
          <meshPhysicalMaterial
            color="#152238"
            emissive="#1e3150"
            emissiveIntensity={0.22}
            transparent
            opacity={0.78}
            roughness={0.35}
            metalness={0.25}
          />
        </mesh>
      ))}

      {/* Architectural Double-Height Illuminated Lobby & Retail Podium */}
      <group position={[0, 0.34, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[4.4, 0.68, 3.1]} />
          <meshPhysicalMaterial
            map={tex?.curtainWallDiffuse}
            emissiveMap={tex?.curtainWallEmissive}
            emissive="#ffca7a"
            emissiveIntensity={0.65}
            color="#36455c"
            roughness={0.2}
            metalness={0.4}
          />
        </mesh>
        {/* Champagne Bronze Podium Canopy Trim */}
        <mesh position={[0, 0.37, 0]}>
          <boxGeometry args={[4.62, 0.07, 3.32]} />
          <meshStandardMaterial
            color="#e2c286"
            emissive="#b58640"
            emissiveIntensity={0.32}
            metalness={0.78}
            roughness={0.24}
          />
        </mesh>
      </group>

      {/* Continuous Vertical Champagne-Bronze Architectural Structural Fins */}
      {[
        [-1.32, -0.92],
        [1.32, -0.92],
        [-1.32, 0.92],
        [1.32, 0.92],
        [0, 0.94],
        [0, -0.94],
      ].map(([fx, fz], idx) => (
        <mesh
          key={idx}
          castShadow
          position={[fx, 0.72 + totalHeight / 2, fz]}
        >
          <boxGeometry args={[0.1, totalHeight + 0.35, 0.1]} />
          <meshStandardMaterial
            color="#d8b67b"
            metalness={0.82}
            roughness={0.24}
          />
        </mesh>
      ))}

      {/* 24 Individually Interactive Tower Floors + Projecting Cantilevered Balconies + Sky Garden Atrium */}
      {floors.map((f) => {
        const y = 0.8 + (f.floor - 1) * floorHeight;
        const isSelected = selectedFloor === f.floor;
        const isHovered = hoveredFloor === f.floor;
        const active = isSelected || isHovered;
        const isSkyGarden = f.floor === 16;
        const isCrown = f.floor >= 21;
        const w = isCrown ? 2.52 : 2.42;
        const d = isCrown ? 1.72 : 1.62;

        return (
          <group
            key={f.floor}
            position={[0, y, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectFloor(f.floor);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredFloor(f.floor);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHoveredFloor(null);
              document.body.style.cursor = "auto";
            }}
          >
            {/* Curtain Wall Glazing Core (Slightly recessed at Sky Garden Floor 16!) */}
            <mesh castShadow>
              <boxGeometry
                args={[
                  isSkyGarden ? w * 0.78 : w,
                  floorHeight * 0.78,
                  isSkyGarden ? d * 0.78 : d,
                ]}
              />
              <meshPhysicalMaterial
                map={tex?.curtainWallDiffuse}
                emissiveMap={tex?.curtainWallEmissive}
                color={active ? "#ffe6b3" : "#4b678f"}
                emissive={active ? "#f7c979" : isSkyGarden ? "#ffb85c" : "#d99e52"}
                emissiveIntensity={
                  isSelected ? 1.15 : isHovered ? 0.8 : isSkyGarden ? 0.95 : 0.42
                }
                roughness={0.14}
                metalness={0.35}
                clearcoat={0.9}
              />
            </mesh>

            {/* Projecting Cantilevered Balcony Slab with Warm Bronze Lip */}
            <mesh position={[0, -floorHeight * 0.42, 0]}>
              <boxGeometry args={[w + 0.24, floorHeight * 0.14, d + 0.24]} />
              <meshStandardMaterial
                color={active ? "#f5d79c" : "#6c5d49"}
                metalness={0.62}
                roughness={0.28}
              />
            </mesh>

            {/* Tempered Glass Balcony Guardrail */}
            <mesh position={[0, -floorHeight * 0.22, d / 2 + 0.1]}>
              <boxGeometry args={[w + 0.2, floorHeight * 0.34, 0.03]} />
              <meshPhysicalMaterial color="#a6cbe6" transparent opacity={0.38} roughness={0.08} />
            </mesh>
            <mesh position={[0, -floorHeight * 0.22, -d / 2 - 0.1]}>
              <boxGeometry args={[w + 0.2, floorHeight * 0.34, 0.03]} />
              <meshPhysicalMaterial color="#a6cbe6" transparent opacity={0.38} roughness={0.08} />
            </mesh>

            {/* Landscaped Sky Garden Trees on Floor 16 */}
            {isSkyGarden &&
              [-0.9, 0.9].map((gx, gidx) => (
                <mesh key={gidx} position={[gx, 0.02, d * 0.42]}>
                  <dodecahedronGeometry args={[0.14, 1]} />
                  <meshStandardMaterial color="#4e7542" roughness={0.8} />
                </mesh>
              ))}

            {/* Glowing Warm Architectural Highlight Rim on Hovered / Selected Floor */}
            {active && (
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[w + 0.32, floorHeight * 0.88, d + 0.32]} />
                <meshBasicMaterial
                  color="#ffd991"
                  transparent
                  opacity={isSelected ? 0.24 : 0.14}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Sculpted Crown Penthouse Louver Collar */}
      <group position={[0, 0.8 + totalHeight + 0.06, 0]}>
        <mesh castShadow>
          <boxGeometry args={[2.76, 0.24, 1.96]} />
          <meshStandardMaterial
            color="#e7c78e"
            emissive="#c49144"
            emissiveIntensity={0.55}
            metalness={0.82}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <boxGeometry args={[2.25, 0.16, 1.48]} />
          <meshStandardMaterial color="#1f2838" metalness={0.5} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}

function InteractiveDuplexBuildingMesh({
  isMansion,
  selectedFloor,
  onSelectFloor,
  tex,
}: {
  isMansion: boolean;
  selectedFloor: 1 | 2;
  onSelectFloor: (floor: 1 | 2) => void;
  tex: ArchPbrTextures | null;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const [hovered, setHovered] = useState<1 | 2 | null>(null);

  useFrame((_, delta) => {
    if (groupRef.current && hovered === null) {
      groupRef.current.rotation.y += delta * 0.07;
    }
  });

  const w = isMansion ? 4.6 : 4.0;
  const d = isMansion ? 3.4 : 3.0;
  const floorH = 1.38;

  return (
    <group ref={groupRef} position={[0, -1.35, 0]}>
      {/* Textured Stone Paver Courtyard / Motor Court (Matching Reference Image 4!) */}
      <mesh receiveShadow position={[-0.3, -0.06, d * 0.62]}>
        <boxGeometry args={[w + 2.4, 0.12, d * 1.45]} />
        <meshStandardMaterial
          map={tex?.courtyardPaverDiffuse}
          bumpMap={tex?.courtyardPaverBump}
          bumpScale={0.024}
          color="#a7adb6"
          roughness={0.78}
        />
      </mesh>
      {/* Clean White Ground Apron Under Structure */}
      <mesh receiveShadow position={[0, -0.04, 0]}>
        <boxGeometry args={[w + 0.5, 0.1, d + 0.5]} />
        <meshStandardMaterial color="#e7e2d9" roughness={0.55} />
      </mesh>

      {/* Private Plunge Pool beside Driveway on 4 BHK Mansion */}
      {isMansion && (
        <group position={[1.45, 0.01, d * 0.85]}>
          <mesh receiveShadow>
            <boxGeometry args={[2.1, 0.08, 1.3]} />
            <meshStandardMaterial map={tex?.travertineDiffuse} color="#ebe2d4" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <boxGeometry args={[1.82, 0.05, 1.04]} />
            <meshPhysicalMaterial
              map={tex?.poolCaustics}
              color="#2da6c4"
              emissive="#14637a"
              emissiveIntensity={0.42}
              clearcoat={0.9}
              roughness={0.08}
            />
          </mesh>
        </group>
      )}

      {/* Exterior Stacked Limestone / Brick Side Wall & Windows (Left Wing - Reference Image 4) */}
      <mesh castShadow receiveShadow position={[-w / 2 - 0.14, floorH + 0.05, 0]}>
        <boxGeometry args={[0.28, floorH * 2 + 0.24, d + 0.28]} />
        <meshStandardMaterial
          map={tex?.facadeStoneDiffuse}
          bumpMap={tex?.facadeStoneBump}
          bumpScale={0.025}
          color="#ebe5db"
          roughness={0.68}
        />
      </mesh>
      {/* Charcoal Corner Cladding Pier */}
      <mesh castShadow position={[-w / 2 - 0.2, floorH + 0.05, d * 0.48]}>
        <boxGeometry args={[0.2, floorH * 2 + 0.24, 0.52]} />
        <meshStandardMaterial color="#303642" roughness={0.58} />
      </mesh>

      {/* Rear Stucco Enclosure Wall */}
      <mesh castShadow receiveShadow position={[0, floorH + 0.05, -d / 2 - 0.12]}>
        <boxGeometry args={[w + 0.24, floorH * 2 + 0.24, 0.24]} />
        <meshStandardMaterial map={tex?.facadeStoneDiffuse} color="#e8e2d7" roughness={0.68} />
      </mesh>

      {/* Cantilevered Exterior Projecting Balcony + Planter Shrubs */}
      <group position={[-w / 2 - 0.42, floorH + 0.02, 0.52]}>
        <mesh castShadow>
          <boxGeometry args={[0.62, 0.12, 1.5]} />
          <meshStandardMaterial color="#424955" />
        </mesh>
        <mesh position={[-0.28, 0.34, 0]}>
          <boxGeometry args={[0.03, 0.56, 1.46]} />
          <meshPhysicalMaterial color="#b9d4e6" transparent opacity={0.38} roughness={0.08} />
        </mesh>
        <mesh position={[0, 0.3, 0.45]}>
          <dodecahedronGeometry args={[0.18, 1]} />
          <meshStandardMaterial color="#4c6e3c" roughness={0.8} />
        </mesh>
      </group>

      {/* ---------------- LEVEL 1 (Click to Select Ground Floor) ---------------- */}
      <group
        position={[0, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectFloor(1);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(1);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(null);
          document.body.style.cursor = "auto";
        }}
      >
        {/* Oak Floor */}
        <mesh receiveShadow position={[0, 0.04, 0]}>
          <boxGeometry args={[w, 0.08, d]} />
          <meshStandardMaterial
            map={tex?.oakDiffuse}
            color={selectedFloor === 1 ? "#f0dac0" : "#e3cba7"}
            roughness={0.44}
          />
        </mesh>
        {/* Scaled Ground Living Sofa, Table, Dining Set, Kitchen & Stair Flight */}
        <mesh receiveShadow position={[-1.0, 0.1, 0.55]}>
          <boxGeometry args={[1.45, 0.02, 1.1]} />
          <meshStandardMaterial map={tex?.creamRug} color="#ede6db" roughness={0.92} />
        </mesh>
        <mesh castShadow position={[-1.1, 0.26, 0.85]}>
          <boxGeometry args={[1.3, 0.32, 0.48]} />
          <meshStandardMaterial map={tex?.boucleFabric} color="#f5efe6" roughness={0.85} />
        </mesh>
        <mesh castShadow position={[0.95, 0.34, 0.45]}>
          <boxGeometry args={[0.95, 0.06, 0.65]} />
          <meshPhysicalMaterial map={tex?.calacattaDiffuse} color="#f6f1ea" clearcoat={0.6} />
        </mesh>
        <mesh castShadow position={[1.1, 0.38, -0.82]}>
          <boxGeometry args={[1.4, 0.62, 0.54]} />
          <meshPhysicalMaterial map={tex?.calacattaDiffuse} color="#f4efe7" clearcoat={0.65} />
        </mesh>
        {/* Internal Oak Staircase Flight */}
        {[0, 1, 2, 3, 4, 5].map((st) => (
          <mesh key={st} castShadow position={[0, 0.16 + st * 0.2, -0.15 - st * 0.16]}>
            <boxGeometry args={[0.56, 0.05, 0.15]} />
            <meshStandardMaterial map={tex?.walnutDiffuse} color="#8c643e" />
          </mesh>
        ))}
        {/* Selection Rim L1 */}
        {(selectedFloor === 1 || hovered === 1) && (
          <mesh position={[0, floorH / 2, 0]}>
            <boxGeometry args={[w + 0.18, floorH * 0.94, d + 0.18]} />
            <meshBasicMaterial color="#ffd991" transparent opacity={selectedFloor === 1 ? 0.14 : 0.09} />
          </mesh>
        )}
        <pointLight position={[0, 1.05, 0]} intensity={selectedFloor === 1 ? 2.4 : 1.3} color="#ffebc9" />
      </group>

      {/* ---------------- LEVEL 2 (Click to Select Upper Floor) ---------------- */}
      <group
        position={[0, floorH, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectFloor(2);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(2);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(null);
          document.body.style.cursor = "auto";
        }}
      >
        {/* Upper Slab with Crisp Cut Edge Fascia */}
        <mesh castShadow receiveShadow position={[0, 0, 0]}>
          <boxGeometry args={[w + 0.08, 0.14, d + 0.08]} />
          <meshStandardMaterial color="#f2eee6" roughness={0.42} />
        </mesh>
        {/* Oak Upper Flooring */}
        <mesh receiveShadow position={[0, 0.09, 0]}>
          <boxGeometry args={[w - 0.04, 0.05, d - 0.04]} />
          <meshStandardMaterial
            map={tex?.oakDiffuse}
            color={selectedFloor === 2 ? "#f2dcc0" : "#e3cba7"}
            roughness={0.44}
          />
        </mesh>
        {/* Scaled Upper Master Bed + Patterned Rug + Wardrobe + Spa Bathtub + Sky Terrace Glass Rail */}
        <mesh receiveShadow position={[-1.05, 0.125, -0.58]}>
          <boxGeometry args={[1.35, 0.02, 1.15]} />
          <meshStandardMaterial map={tex?.patternedRug} />
        </mesh>
        <mesh castShadow position={[-1.05, 0.28, -0.62]}>
          <boxGeometry args={[1.05, 0.24, 1.12]} />
          <meshStandardMaterial map={tex?.boucleFabric} color="#f5efe6" roughness={0.85} />
        </mesh>
        <mesh castShadow position={[0.25, 0.56, -0.75]}>
          <boxGeometry args={[0.38, 0.92, 0.92]} />
          <meshStandardMaterial map={tex?.walnutDiffuse} color="#8a643f" />
        </mesh>
        <mesh castShadow position={[1.25, 0.34, -0.65]} scale={[1.35, 1, 0.85]}>
          <cylinderGeometry args={[0.25, 0.2, 0.32, 18]} />
          <meshPhysicalMaterial color="#fcfaf5" clearcoat={0.7} />
        </mesh>
        {/* Upper Glass Terrace Rail */}
        <mesh position={[0.85, 0.42, d / 2 - 0.05]}>
          <boxGeometry args={[w * 0.55, 0.52, 0.03]} />
          <meshPhysicalMaterial color="#bfd6e6" transparent opacity={0.34} roughness={0.08} />
        </mesh>
        {/* Interior Dividing Wall Partitions inside Level 1 & Level 2 for Photoreal Depth */}
        <mesh castShadow position={[0.05, 0.65, -0.25]}>
          <boxGeometry args={[0.08, 1.05, d * 0.58]} />
          <meshStandardMaterial color="#f4efe7" roughness={0.65} />
        </mesh>
        {/* Perimeter Stepped Rooftop Crown Parapet (Open Cutaway Top!) */}
        <mesh castShadow position={[0, floorH + 0.05, -d / 2 - 0.08]}>
          <boxGeometry args={[w + 0.28, 0.26, 0.26]} />
          <meshStandardMaterial map={tex?.facadeStoneDiffuse} color="#e5dfd5" roughness={0.58} />
        </mesh>
        <mesh castShadow position={[-w / 2 - 0.08, floorH + 0.05, 0]}>
          <boxGeometry args={[0.26, 0.26, d + 0.28]} />
          <meshStandardMaterial map={tex?.facadeStoneDiffuse} color="#e5dfd5" roughness={0.58} />
        </mesh>
        <mesh castShadow position={[-w * 0.22, floorH + 0.22, -d * 0.28]}>
          <boxGeometry args={[w * 0.56, 0.1, d * 0.34]} />
          <meshStandardMaterial color="#d2c9bc" roughness={0.48} />
        </mesh>

        {/* Selection Rim L2 */}
        {(selectedFloor === 2 || hovered === 2) && (
          <mesh position={[0, floorH / 2, 0]}>
            <boxGeometry args={[w + 0.18, floorH * 0.94, d + 0.18]} />
            <meshBasicMaterial color="#ffd991" transparent opacity={selectedFloor === 2 ? 0.14 : 0.09} />
          </mesh>
        )}
        <pointLight position={[0, 1.05, 0]} intensity={selectedFloor === 2 ? 2.4 : 1.3} color="#ffebc9" />
      </group>

      {/* Landscaped Entry Courtyard Trees */}
      {[
        [-w / 2 - 0.65, d / 2 + 0.9],
        [w / 2 + 0.45, d / 2 + 0.7],
      ].map(([tx, tz], idx) => (
        <group key={idx} position={[tx, 0, tz]}>
          <mesh castShadow position={[0, 0.36, 0]}>
            <cylinderGeometry args={[0.04, 0.06, 0.72, 8]} />
            <meshStandardMaterial color="#58402e" />
          </mesh>
          <mesh castShadow position={[0, 0.82, 0]}>
            <dodecahedronGeometry args={[0.32, 1]} />
            <meshStandardMaterial color="#4b6c3c" roughness={0.82} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function BuildingTowerCanvas({
  buildingStyle = "tower-24",
  selectedFloor,
  onSelectFloor,
  onEnterFloor,
  onBuildingStyleChange,
}: {
  buildingStyle?: BuildingModelStyle;
  selectedFloor: number;
  onSelectFloor: (floor: number) => void;
  onEnterFloor?: (floor: number) => void;
  onBuildingStyleChange?: (style: BuildingModelStyle) => void;
}) {
  const [internalStyle, setInternalStyle] = useState<BuildingModelStyle>(buildingStyle);
  const activeStyle = onBuildingStyleChange ? buildingStyle : internalStyle;
  const [duplexFloor, setDuplexFloor] = useState<1 | 2>(1);
  const tex = useMemo(() => getArchPbrTextures(), []);

  const band = getFloorBand(selectedFloor);
  const activeTypology =
    BUILDING_TYPOLOGIES.find((b) => b.id === activeStyle) || BUILDING_TYPOLOGIES[0];
  const isDuplexBuilding = activeStyle !== "tower-24";

  function handleStylePick(next: BuildingModelStyle) {
    if (onBuildingStyleChange) {
      onBuildingStyleChange(next);
    } else {
      setInternalStyle(next);
    }
  }

  return (
    <div
      className={`relative h-[450px] w-full overflow-hidden rounded-3xl border border-white/15 md:h-[530px] ${
        isDuplexBuilding
          ? "bg-gradient-to-b from-[#3d78c4] via-[#90bae5] to-[#f4f7fb]"
          : "bg-gradient-to-b from-[#17213a] via-[#1c233a] to-[#080d18]"
      }`}
    >
      {/* Top Floating Building Type Switcher Pills */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-full border border-white/20 bg-[#0b101b]/82 p-1 shadow-xl backdrop-blur-xl">
          {BUILDING_TYPOLOGIES.map((typ) => {
            const active = activeStyle === typ.id;
            return (
              <button
                key={typ.id}
                type="button"
                onClick={() => handleStylePick(typ.id)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                  active
                    ? "liquid-glass-gold-cta font-semibold text-[#090b10]"
                    : "text-[#f4efe6]/88 hover:bg-white/[0.1] hover:text-white"
                }`}
              >
                {typ.id === "tower-24"
                  ? "24-Story Tower"
                  : typ.id === "villa-3bhk-2f"
                  ? "2-Floor 3 BHK Villa"
                  : "2-Floor 4 BHK Mansion"}
              </button>
            );
          })}
        </div>
      </div>

      <Canvas
        key={activeStyle}
        shadows="soft"
        dpr={[1, 2]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isDuplexBuilding ? 1.12 : 1.06,
        }}
        camera={{
          position: isDuplexBuilding ? [6.8, 3.8, 7.6] : [8.6, 2.0, 9.6],
          fov: 42,
        }}
      >
        <color
          attach="background"
          args={[isDuplexBuilding ? "#8fb9e3" : "#111a2e"]}
        />
        <fog
          attach="fog"
          args={[isDuplexBuilding ? "#b8d5ef" : "#111a2e", 15, 38]}
        />

        <Environment
          resolution={256}
          frames={1}
          environmentIntensity={isDuplexBuilding ? 0.9 : 0.72}
        >
          <Lightformer
            form="rect"
            intensity={isDuplexBuilding ? 2.5 : 1.6}
            color="#fff6e6"
            position={[0, 10, 4]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[18, 12, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.4}
            color={isDuplexBuilding ? "#bad7f5" : "#4f6d9e"}
            position={[-8, 4, -6]}
            rotation={[0, Math.PI / 3, 0]}
            scale={[12, 8, 1]}
          />
        </Environment>

        <ambientLight
          intensity={isDuplexBuilding ? 0.85 : 0.78}
          color={isDuplexBuilding ? "#fffaf2" : "#b8cce8"}
        />
        <hemisphereLight
          args={[
            isDuplexBuilding ? "#e8f2fc" : "#5e79ad",
            isDuplexBuilding ? "#948470" : "#0e131e",
            isDuplexBuilding ? 0.95 : 1.0,
          ]}
        />
        <directionalLight
          castShadow
          position={[9, 14, 10]}
          intensity={isDuplexBuilding ? 2.2 : 1.85}
          color="#ffe6c0"
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight position={[-9, 6, -7]} intensity={0.7} color="#6b8ec9" />

        {activeStyle === "tower-24" ? (
          <ArticulatedTowerMesh
            selectedFloor={selectedFloor}
            onSelectFloor={(fl) => {
              onSelectFloor(fl);
              onEnterFloor?.(fl);
            }}
            tex={tex}
          />
        ) : (
          <>
            <InteractiveDuplexBuildingMesh
              isMansion={activeStyle === "mansion-4bhk-2f"}
              selectedFloor={duplexFloor}
              onSelectFloor={(fl) => {
                setDuplexFloor(fl);
                onEnterFloor?.(fl);
              }}
              tex={tex}
            />
            <ContactShadows
              position={[0, -1.42, 0]}
              opacity={0.35}
              scale={18}
              blur={2}
              far={6}
            />
          </>
        )}

        <OrbitControls
          enablePan={false}
          enableZoom
          minDistance={5.2}
          maxDistance={16}
          maxPolarAngle={Math.PI / 2 - 0.04}
        />
      </Canvas>

      {/* Bottom Floating Liquid Glass Floor / Building Summary Bar */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#e8cfa0]/25 bg-[#090e18]/85 px-4 py-2.5 text-xs backdrop-blur-xl">
        <div>
          {isDuplexBuilding ? (
            <>
              <span className="font-mono-num font-bold text-[#ecd4a4]">
                {activeTypology.title.toUpperCase()} &bull; LEVEL {duplexFloor}
              </span>
              <span className="ml-2 text-[#f4efe6]/80">
                {activeTypology.extraPriceNote}
              </span>
            </>
          ) : (
            <>
              <span className="font-mono-num font-bold text-[#ecd4a4]">
                FLOOR {String(band.floor).padStart(2, "0")}
              </span>
              <span className="ml-2 text-[#f4efe6]/80">
                &bull; {band.code} ({band.wingLabel})
              </span>
            </>
          )}
        </div>
        <span className="text-[11px] text-[#d9b97c]">
          {isDuplexBuilding
            ? "Click Level 1 or Level 2 on the villa to inspect rooms →"
            : "Click any floor in 3D to enter its apartment cutaway →"}
        </span>
      </div>
    </div>
  );
}
