"use client";

import React, { useMemo, useState } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import type { ProceduralRoomSpec } from "@/lib/three/layouts";
import { getArchPbrTextures, type ArchPbrTextures } from "@/lib/three/materials";

function BotanicalPlanter({
  position,
  scale = 1,
  tex,
}: {
  position: [number, number, number];
  scale?: number;
  tex: ArchPbrTextures | null;
}) {
  return (
    <group position={position} scale={scale}>
      {/* Sculpted Travertine Planter Pot */}
      <mesh castShadow receiveShadow position={[0, 0.19, 0]}>
        <cylinderGeometry args={[0.21, 0.16, 0.38, 20]} />
        <meshStandardMaterial
          map={tex?.travertineDiffuse}
          color="#e5ddd0"
          roughness={0.55}
        />
      </mesh>
      {/* Dark Potting Soil */}
      <mesh position={[0, 0.385, 0]}>
        <cylinderGeometry args={[0.19, 0.19, 0.02, 16]} />
        <meshStandardMaterial color="#3b2f26" roughness={0.95} />
      </mesh>
      {/* Trunk Stem */}
      <mesh castShadow position={[0, 0.56, 0]}>
        <cylinderGeometry args={[0.028, 0.04, 0.38, 8]} />
        <meshStandardMaterial color="#59412e" roughness={0.85} />
      </mesh>
      {/* Layered Natural Botanical Crown Clusters */}
      {[
        [0, 0.78, 0, 0.24, "#4b693c"],
        [-0.14, 0.68, 0.1, 0.18, "#567844"],
        [0.15, 0.72, -0.09, 0.19, "#425e34"],
        [0.09, 0.86, 0.11, 0.16, "#5e824c"],
        [-0.1, 0.83, -0.11, 0.17, "#4d6d3e"],
      ].map(([lx, ly, lz, lr, col], i) => (
        <mesh
          key={i}
          castShadow
          position={[lx as number, ly as number, lz as number]}
          scale={[1.15, 0.88, 1.05]}
        >
          <dodecahedronGeometry args={[lr as number, 1]} />
          <meshStandardMaterial color={col as string} roughness={0.78} />
        </mesh>
      ))}
    </group>
  );
}

function WallArtwork({
  position,
  rotationY = 0,
  width = 1.25,
  height = 0.78,
  variant = "horizon",
  tex,
}: {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  height?: number;
  variant?: "horizon" | "warm";
  tex: ArchPbrTextures | null;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Dark Espresso Frame */}
      <mesh castShadow>
        <boxGeometry args={[width + 0.08, height + 0.08, 0.04]} />
        <meshStandardMaterial color="#2a241f" roughness={0.38} metalness={0.18} />
      </mesh>
      {/* Matte White Gallery Passpartout */}
      <mesh position={[0, 0, 0.022]}>
        <planeGeometry args={[width + 0.02, height + 0.02]} />
        <meshStandardMaterial color="#f4f0e8" roughness={0.8} />
      </mesh>
      {/* Framed Fine Art Print */}
      <mesh position={[0, 0, 0.026]}>
        <planeGeometry args={[width - 0.06, height - 0.06]} />
        <meshStandardMaterial
          map={variant === "warm" ? tex?.artWarm : tex?.artHorizon}
          roughness={0.48}
        />
      </mesh>
    </group>
  );
}

function PaneledDoor({
  position,
  rotationY = 0,
  tex,
}: {
  position: [number, number, number];
  rotationY?: number;
  tex: ArchPbrTextures | null;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Door Leaf Slightly Ajar at 26 degrees for Architectural Depth */}
      <group rotation={[0, 0.44, 0]}>
        <mesh castShadow receiveShadow position={[0.38, 0.86, 0]}>
          <boxGeometry args={[0.76, 1.72, 0.055]} />
          <meshStandardMaterial
            map={tex?.walnutDiffuse}
            color="#966c46"
            roughness={0.44}
            metalness={0.05}
          />
        </mesh>
        {/* Brushed Brass Door Lever Handle */}
        <mesh position={[0.68, 0.82, 0.045]}>
          <boxGeometry args={[0.1, 0.025, 0.04]} />
          <meshStandardMaterial color="#e0c28a" metalness={0.85} roughness={0.22} />
        </mesh>
      </group>
    </group>
  );
}

function RoomFurniture({
  preset,
  size,
  isSelected,
  tex,
}: {
  preset: ProceduralRoomSpec["furniturePreset"];
  size: [number, number];
  isSelected: boolean;
  tex: ArchPbrTextures | null;
}) {
  switch (preset) {
    case "living":
      return (
        <group position={[0, 0.08, 0]}>
          {/* Woven Cream Berber Area Rug */}
          <mesh receiveShadow position={[0, 0.012, 0.05]}>
            <boxGeometry args={[size[0] * 0.68, 0.022, size[1] * 0.62]} />
            <meshStandardMaterial
              map={tex?.creamRug}
              color="#ece5da"
              roughness={0.96}
            />
          </mesh>

          {/* Architectural L-Sectional Bouclé Sofa with Cushions, Armrests & Legs */}
          <group position={[-0.25, 0, 0.56]}>
            {/* Walnut Sofa Plinth & Tapered Feet */}
            <mesh castShadow position={[0, 0.06, 0]}>
              <boxGeometry args={[2.32, 0.07, 0.88]} />
              <meshStandardMaterial map={tex?.walnutDiffuse} color="#7d5836" roughness={0.45} />
            </mesh>
            {/* Three Individual Plush Seat Cushions */}
            {[-0.72, 0, 0.72].map((sx, idx) => (
              <mesh key={idx} castShadow receiveShadow position={[sx, 0.21, -0.02]}>
                <boxGeometry args={[0.7, 0.22, 0.82]} />
                <meshStandardMaterial map={tex?.boucleFabric} color="#f5efe6" roughness={0.86} />
              </mesh>
            ))}
            {/* Sculpted Backrest & Individual Back Pillows */}
            <mesh castShadow receiveShadow position={[0, 0.42, 0.36]}>
              <boxGeometry args={[2.34, 0.44, 0.18]} />
              <meshStandardMaterial map={tex?.boucleFabric} color="#ebe3d6" roughness={0.88} />
            </mesh>
            {/* Armrests */}
            {[-1.1, 1.1].map((ax, idx) => (
              <mesh key={idx} castShadow position={[ax, 0.32, 0]}>
                <boxGeometry args={[0.16, 0.44, 0.88]} />
                <meshStandardMaterial map={tex?.boucleFabric} color="#efe7da" roughness={0.88} />
              </mesh>
            ))}
            {/* Accent Leather & Caramel Throw Cushions + Draped Blanket */}
            {[-0.78, -0.15, 0.45].map((cx, idx) => (
              <mesh
                key={idx}
                castShadow
                position={[cx, 0.4, 0.2]}
                rotation={[-0.2, idx === 1 ? 0.12 : -0.1, 0]}
              >
                <boxGeometry args={[0.3, 0.24, 0.12]} />
                <meshStandardMaterial
                  color={idx === 1 ? "#b88250" : "#ded2c0"}
                  roughness={0.72}
                />
              </mesh>
            ))}
            <mesh castShadow position={[0.68, 0.33, 0.02]}>
              <boxGeometry args={[0.48, 0.05, 0.72]} />
              <meshStandardMaterial color="#cbb9a1" roughness={0.9} />
            </mesh>
            {/* Chaise Lounger Wing */}
            <mesh castShadow receiveShadow position={[-0.86, 0.21, -0.66]}>
              <boxGeometry args={[0.74, 0.22, 0.62]} />
              <meshStandardMaterial map={tex?.boucleFabric} color="#f5efe6" roughness={0.86} />
            </mesh>
          </group>

          {/* Accent Armchair at Angle */}
          <group position={[1.18, 0, -0.05]} rotation={[0, -0.65, 0]}>
            <mesh castShadow position={[0, 0.2, 0]}>
              <boxGeometry args={[0.62, 0.24, 0.6]} />
              <meshStandardMaterial map={tex?.boucleFabric} color="#d9c6af" roughness={0.8} />
            </mesh>
            <mesh castShadow position={[0, 0.42, 0.22]}>
              <boxGeometry args={[0.62, 0.38, 0.16]} />
              <meshStandardMaterial map={tex?.boucleFabric} color="#ceb89e" roughness={0.8} />
            </mesh>
          </group>

          {/* Twin Nested Travertine / Calacatta Round Coffee Tables with Art Tray */}
          <group position={[0.05, 0, -0.2]}>
            <mesh castShadow receiveShadow position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.45, 0.45, 0.06, 28]} />
              <meshPhysicalMaterial
                map={tex?.calacattaDiffuse}
                color="#f4eee5"
                roughness={0.18}
                clearcoat={0.75}
                clearcoatRoughness={0.12}
              />
            </mesh>
            <mesh castShadow position={[0, 0.1, 0]}>
              <cylinderGeometry args={[0.18, 0.22, 0.18, 18]} />
              <meshStandardMaterial map={tex?.walnutDiffuse} color="#745132" roughness={0.45} />
            </mesh>
            {/* Table Coffee Books & Ceramic Vessel */}
            <mesh castShadow position={[-0.1, 0.27, 0.04]}>
              <boxGeometry args={[0.24, 0.04, 0.18]} />
              <meshStandardMaterial color="#2a2f3a" roughness={0.5} />
            </mesh>
            <mesh castShadow position={[0.14, 0.31, -0.06]}>
              <cylinderGeometry args={[0.05, 0.07, 0.14, 12]} />
              <meshStandardMaterial color="#c49460" roughness={0.35} metalness={0.2} />
            </mesh>
            {/* Smaller Nested Side Table */}
            <mesh castShadow receiveShadow position={[0.56, 0.16, -0.14]}>
              <cylinderGeometry args={[0.26, 0.26, 0.2, 24]} />
              <meshStandardMaterial map={tex?.travertineDiffuse} color="#e7ddce" roughness={0.35} />
            </mesh>
          </group>

          {/* Ribbed Walnut Media Console & Architectural Framed TV Display */}
          <mesh castShadow receiveShadow position={[0.15, 0.22, -size[1] / 2 + 0.34]}>
            <boxGeometry args={[2.1, 0.34, 0.38]} />
            <meshStandardMaterial map={tex?.walnutDiffuse} color="#7a5634" roughness={0.42} />
          </mesh>
          <mesh position={[0.15, 0.78, -size[1] / 2 + 0.2]}>
            <boxGeometry args={[1.48, 0.72, 0.05]} />
            <meshStandardMaterial color="#181c22" roughness={0.2} metalness={0.4} />
          </mesh>
          <mesh position={[0.15, 0.78, -size[1] / 2 + 0.23]}>
            <planeGeometry args={[1.4, 0.65]} />
            <meshStandardMaterial
              map={tex?.artHorizon}
              emissive="#6d86a8"
              emissiveIntensity={0.25}
              roughness={0.18}
            />
          </mesh>

          {/* Brass Arched Floor Lamp Beside Sofa */}
          <group position={[-size[0] / 2 + 0.5, 0, size[1] / 2 - 0.55]}>
            <mesh position={[0, 0.03, 0]}>
              <cylinderGeometry args={[0.16, 0.18, 0.04, 16]} />
              <meshStandardMaterial color="#d8b982" metalness={0.8} roughness={0.22} />
            </mesh>
            <mesh castShadow position={[0, 0.68, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 1.3, 10]} />
              <meshStandardMaterial color="#d8b982" metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh position={[0, 1.32, 0]}>
              <cylinderGeometry args={[0.15, 0.2, 0.22, 18]} />
              <meshStandardMaterial
                color="#fff6e6"
                emissive="#ffdca2"
                emissiveIntensity={isSelected ? 0.9 : 0.45}
                roughness={0.6}
              />
            </mesh>
          </group>

          {/* Tall Sculptural Potted Plant + Wall Gallery Print */}
          <BotanicalPlanter position={[-size[0] / 2 + 0.48, 0, -size[1] / 2 + 0.48]} scale={1.08} tex={tex} />
          <WallArtwork position={[1.4, 1.0, -size[1] / 2 + 0.14]} width={0.95} height={0.62} variant="warm" tex={tex} />
        </group>
      );

    case "dining":
      return (
        <group position={[0, 0.08, 0]}>
          {/* Dining Area Rug */}
          <mesh receiveShadow position={[0, 0.01, 0]}>
            <boxGeometry args={[size[0] * 0.72, 0.018, size[1] * 0.68]} />
            <meshStandardMaterial map={tex?.creamRug} color="#e5ded3" roughness={0.94} />
          </mesh>
          {/* Architectural Marble/Walnut Top Dining Table */}
          <mesh castShadow receiveShadow position={[0, 0.42, 0]}>
            <boxGeometry args={[1.56, 0.06, 0.96]} />
            <meshPhysicalMaterial
              map={tex?.calacattaDiffuse}
              color="#f6f1ea"
              roughness={0.2}
              clearcoat={0.7}
              clearcoatRoughness={0.12}
            />
          </mesh>
          {/* Dual Sculptural Walnut Legs */}
          {[-0.48, 0.48].map((lx, idx) => (
            <mesh key={idx} castShadow position={[lx, 0.2, 0]}>
              <boxGeometry args={[0.16, 0.4, 0.54]} />
              <meshStandardMaterial map={tex?.walnutDiffuse} color="#755233" roughness={0.45} />
            </mesh>
          ))}
          {/* Centerpiece Bowl */}
          <mesh castShadow position={[0, 0.48, 0]}>
            <cylinderGeometry args={[0.16, 0.1, 0.07, 18]} />
            <meshStandardMaterial color="#d8b982" metalness={0.65} roughness={0.25} />
          </mesh>
          {/* 6 Upholstered Boucle & Oak Dining Chairs */}
          {[
            [-0.48, 0.62, Math.PI],
            [0, 0.62, Math.PI],
            [0.48, 0.62, Math.PI],
            [-0.48, -0.62, 0],
            [0, -0.62, 0],
            [0.48, -0.62, 0],
          ].map(([cx, cz, ry], idx) => (
            <group key={idx} position={[cx, 0, cz]} rotation={[0, ry, 0]}>
              <mesh castShadow position={[0, 0.24, 0]}>
                <boxGeometry args={[0.36, 0.06, 0.34]} />
                <meshStandardMaterial map={tex?.boucleFabric} color="#ebe3d7" roughness={0.82} />
              </mesh>
              <mesh castShadow position={[0, 0.42, -0.14]}>
                <boxGeometry args={[0.36, 0.34, 0.05]} />
                <meshStandardMaterial map={tex?.boucleFabric} color="#dfd5c6" roughness={0.82} />
              </mesh>
              <mesh position={[0, 0.11, 0]}>
                <boxGeometry args={[0.3, 0.22, 0.28]} />
                <meshStandardMaterial map={tex?.walnutDiffuse} color="#6b4a2f" roughness={0.5} />
              </mesh>
            </group>
          ))}
          {/* Suspended Linear Champagne Pendant Halo */}
          <mesh position={[0, 1.34, 0]}>
            <boxGeometry args={[1.15, 0.04, 0.09]} />
            <meshStandardMaterial
              color="#fff0d4"
              emissive="#ffdfa6"
              emissiveIntensity={isSelected ? 1.2 : 0.7}
            />
          </mesh>
          <WallArtwork position={[0, 1.0, -size[1] / 2 + 0.14]} width={1.3} height={0.75} variant="horizon" tex={tex} />
        </group>
      );

    case "kitchen":
      return (
        <group position={[0, 0.08, 0]}>
          {/* Back Cabinetry Wall + Upper Cabinets + Matte Fridge Tower */}
          <mesh castShadow receiveShadow position={[-0.25, 0.45, -size[1] / 2 + 0.44]}>
            <boxGeometry args={[size[0] * 0.58, 0.86, 0.62]} />
            <meshStandardMaterial map={tex?.oakDiffuse} color="#d6c5ae" roughness={0.42} />
          </mesh>
          {/* Upper Overhead Wall Cabinets */}
          <mesh castShadow position={[-0.25, 1.24, -size[1] / 2 + 0.34]}>
            <boxGeometry args={[size[0] * 0.58, 0.44, 0.38]} />
            <meshStandardMaterial color="#f2ece2" roughness={0.35} />
          </mesh>
          {/* Matte Charcoal Integrated Double Fridge */}
          <mesh castShadow receiveShadow position={[size[0] * 0.34, 0.74, -size[1] / 2 + 0.46]}>
            <boxGeometry args={[0.64, 1.46, 0.66]} />
            <meshStandardMaterial color="#232830" metalness={0.55} roughness={0.28} />
          </mesh>
          {/* Calacatta Perimeter Counter + Sink */}
          <mesh position={[-0.25, 0.9, -size[1] / 2 + 0.44]}>
            <boxGeometry args={[size[0] * 0.6, 0.06, 0.66]} />
            <meshPhysicalMaterial
              map={tex?.calacattaDiffuse}
              color="#f7f3ec"
              roughness={0.14}
              clearcoat={0.75}
            />
          </mesh>
          {/* Stainless Undermount Sink & Gooseneck Faucet */}
          <mesh position={[-0.45, 0.935, -size[1] / 2 + 0.44]}>
            <boxGeometry args={[0.46, 0.02, 0.34]} />
            <meshStandardMaterial color="#3c434e" metalness={0.75} roughness={0.2} />
          </mesh>
          <mesh position={[-0.45, 1.04, -size[1] / 2 + 0.25]}>
            <cylinderGeometry args={[0.02, 0.02, 0.2, 10]} />
            <meshStandardMaterial color="#d9c091" metalness={0.9} roughness={0.18} />
          </mesh>
          {/* Under-Cabinet Warm Task LED */}
          <mesh position={[-0.25, 1.0, -size[1] / 2 + 0.22]}>
            <boxGeometry args={[size[0] * 0.54, 0.025, 0.03]} />
            <meshStandardMaterial emissive="#ffd99e" emissiveIntensity={1.15} color="#fff5e0" />
          </mesh>

          {/* Calacatta Waterfall Kitchen Island + Induction Stovetop */}
          <mesh castShadow receiveShadow position={[-0.1, 0.43, 0.38]}>
            <boxGeometry args={[1.66, 0.82, 0.76]} />
            <meshPhysicalMaterial
              map={tex?.calacattaDiffuse}
              color="#f5f0e7"
              roughness={0.16}
              clearcoat={0.75}
            />
          </mesh>
          <mesh position={[-0.1, 0.85, 0.38]}>
            <boxGeometry args={[0.62, 0.02, 0.4]} />
            <meshStandardMaterial color="#181b21" metalness={0.7} roughness={0.14} />
          </mesh>
          {/* 3 Upholstered Barstools with Brass Footrests */}
          {[-0.6, -0.1, 0.4].map((bx, idx) => (
            <group key={idx} position={[bx, 0, 0.96]}>
              <mesh castShadow position={[0, 0.3, 0]}>
                <cylinderGeometry args={[0.05, 0.08, 0.56, 12]} />
                <meshStandardMaterial color="#2a2e35" metalness={0.6} roughness={0.3} />
              </mesh>
              <mesh castShadow position={[0, 0.6, 0]}>
                <cylinderGeometry args={[0.17, 0.16, 0.08, 16]} />
                <meshStandardMaterial map={tex?.boucleFabric} color="#ebe3d7" roughness={0.82} />
              </mesh>
            </group>
          ))}
        </group>
      );

    case "master_bed":
    case "guest_bed": {
      const isMaster = preset === "master_bed";
      return (
        <group position={[0, 0.08, 0]}>
          {/* Geometric Architectural Patterned Rug (matching Reference Photo 1) */}
          <mesh receiveShadow position={[0, 0.012, 0]}>
            <boxGeometry args={[size[0] * 0.74, 0.02, size[1] * 0.7]} />
            <meshStandardMaterial map={tex?.patternedRug} roughness={0.9} />
          </mesh>
          {/* Upholstered Bed Platform & Crisp Layered Mattress */}
          <mesh castShadow receiveShadow position={[0, 0.15, -0.05]}>
            <boxGeometry args={[isMaster ? 1.82 : 1.52, 0.24, isMaster ? 1.96 : 1.72]} />
            <meshStandardMaterial map={tex?.walnutDiffuse} color="#7f5b3a" roughness={0.5} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.31, -0.04]}>
            <boxGeometry args={[isMaster ? 1.72 : 1.44, 0.16, isMaster ? 1.86 : 1.62]} />
            <meshStandardMaterial color="#fbf8f3" roughness={0.78} />
          </mesh>
          {/* Fluffy Folded Duvet & Warm Accent Throw */}
          <mesh castShadow position={[0, 0.36, 0.24]}>
            <boxGeometry args={[isMaster ? 1.76 : 1.46, 0.12, 1.18]} />
            <meshStandardMaterial
              map={tex?.boucleFabric}
              color={isMaster ? "#e8dcc9" : "#d8d6c4"}
              roughness={0.86}
            />
          </mesh>
          <mesh castShadow position={[0, 0.41, 0.66]}>
            <boxGeometry args={[isMaster ? 1.78 : 1.48, 0.05, 0.34]} />
            <meshStandardMaterial color={isMaster ? "#b88e60" : "#89a39f"} roughness={0.82} />
          </mesh>
          {/* Plump Sleeping Pillows */}
          {[-0.42, 0.42].map((px, idx) => (
            <mesh key={idx} castShadow position={[px, 0.43, -0.72]} rotation={[0.18, 0, 0]}>
              <boxGeometry args={[0.64, 0.12, 0.36]} />
              <meshStandardMaterial color="#ffffff" roughness={0.8} />
            </mesh>
          ))}
          {/* Fluted Timber Headboard + Cove Halo */}
          <mesh castShadow position={[0, 0.64, -1.04]}>
            <boxGeometry args={[isMaster ? 2.26 : 1.78, 0.98, 0.12]} />
            <meshStandardMaterial map={tex?.walnutDiffuse} color="#8c6742" roughness={0.48} />
          </mesh>
          <mesh position={[0, 1.15, -1.02]}>
            <boxGeometry args={[isMaster ? 2.18 : 1.7, 0.03, 0.06]} />
            <meshStandardMaterial color="#fff3d6" emissive="#ffd89c" emissiveIntensity={1.1} />
          </mesh>
          {/* Framed Artwork above Bed */}
          <WallArtwork
            position={[0, 1.15, -size[1] / 2 + 0.14]}
            width={1.15}
            height={0.58}
            variant="horizon"
            tex={tex}
          />
          {/* Walnut Wardrobe with Smoked Glass Closet Doors */}
          <group position={[size[0] / 2 - 0.36, 0.76, -0.1]}>
            <mesh castShadow>
              <boxGeometry args={[0.48, 1.48, size[1] * 0.64]} />
              <meshStandardMaterial map={tex?.walnutDiffuse} color="#8a6440" roughness={0.42} />
            </mesh>
            <mesh position={[-0.25, 0, 0]}>
              <boxGeometry args={[0.02, 1.38, size[1] * 0.56]} />
              <meshPhysicalMaterial
                color="#333c4a"
                transparent
                opacity={0.42}
                roughness={0.1}
                metalness={0.25}
              />
            </mesh>
          </group>
          {/* Twin Walnut Nightstands + Bedside Shade Lamps */}
          {[isMaster ? -1.16 : -0.98, isMaster ? 1.16 : 0.98].map((nx, idx) => (
            <group key={idx} position={[nx, 0, -0.84]}>
              <mesh castShadow position={[0, 0.2, 0]}>
                <boxGeometry args={[0.38, 0.34, 0.36]} />
                <meshStandardMaterial map={tex?.walnutDiffuse} color="#7c5735" roughness={0.45} />
              </mesh>
              <mesh position={[0, 0.42, 0]}>
                <cylinderGeometry args={[0.02, 0.03, 0.12, 10]} />
                <meshStandardMaterial color="#dec086" metalness={0.85} roughness={0.22} />
              </mesh>
              <mesh position={[0, 0.52, 0]}>
                <cylinderGeometry args={[0.1, 0.13, 0.16, 16]} />
                <meshStandardMaterial
                  color="#fff6e0"
                  emissive="#ffda9e"
                  emissiveIntensity={0.95}
                />
              </mesh>
            </group>
          ))}
          <BotanicalPlanter position={[-size[0] / 2 + 0.42, 0, size[1] / 2 - 0.42]} scale={0.78} tex={tex} />
        </group>
      );
    }

    case "bath":
      return (
        <group position={[0, 0.08, 0]}>
          {/* Veined Nero/Honey Vanity & Vessel Basin */}
          <mesh castShadow position={[0, 0.38, -size[1] / 2 + 0.32]}>
            <boxGeometry args={[size[0] * 0.78, 0.6, 0.46]} />
            <meshStandardMaterial map={tex?.walnutDiffuse} color="#8a6642" roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.69, -size[1] / 2 + 0.32]}>
            <boxGeometry args={[size[0] * 0.8, 0.05, 0.48]} />
            <meshPhysicalMaterial
              map={tex?.calacattaDiffuse}
              color="#f8f4ed"
              roughness={0.14}
              clearcoat={0.7}
            />
          </mesh>
          {/* Twin Ceramic Vessel Bowls & Brass Mixers */}
          {[-size[0] * 0.18, size[0] * 0.18].map((vx, idx) => (
            <group key={idx} position={[vx, 0.74, -size[1] / 2 + 0.34]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.14, 0.11, 0.08, 18]} />
                <meshStandardMaterial color="#ffffff" roughness={0.12} />
              </mesh>
              <mesh position={[0, 0.06, -0.14]}>
                <cylinderGeometry args={[0.015, 0.015, 0.14, 8]} />
                <meshStandardMaterial color="#dfc188" metalness={0.9} roughness={0.16} />
              </mesh>
            </group>
          ))}
          {/* Twin Backlit Circular Halo Mirrors */}
          {[-size[0] * 0.18, size[0] * 0.18].map((mx, idx) => (
            <group key={idx} position={[mx, 1.12, -size[1] / 2 + 0.14]}>
              <mesh>
                <torusGeometry args={[0.25, 0.025, 12, 28]} />
                <meshStandardMaterial
                  color="#fff6e0"
                  emissive="#ffdfa8"
                  emissiveIntensity={1.25}
                />
              </mesh>
              <mesh>
                <circleGeometry args={[0.23, 24]} />
                <meshStandardMaterial color="#d2dbe6" metalness={0.92} roughness={0.08} />
              </mesh>
            </group>
          ))}
          {/* Sculpted Oval Freestanding Porcelain Soaking Tub */}
          <group position={[size[0] * 0.2, 0.24, 0.42]} scale={[1.38, 0.9, 0.84]}>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[0.38, 0.31, 0.42, 28]} />
              <meshPhysicalMaterial color="#fcfaf6" roughness={0.12} clearcoat={0.8} />
            </mesh>
            <mesh position={[0, 0.21, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.33, 24]} />
              <meshStandardMaterial color="#b4dbe8" roughness={0.1} metalness={0.2} />
            </mesh>
          </group>
          {/* Architectural Wall-Hung WC */}
          <group position={[-size[0] * 0.22, 0.2, 0.56]}>
            <mesh castShadow position={[0, 0.12, -0.16]}>
              <boxGeometry args={[0.3, 0.28, 0.16]} />
              <meshStandardMaterial color="#fbf8f2" roughness={0.18} />
            </mesh>
            <mesh castShadow position={[0, 0, 0.04]}>
              <cylinderGeometry args={[0.16, 0.13, 0.28, 16]} />
              <meshStandardMaterial color="#ffffff" roughness={0.16} />
            </mesh>
          </group>
          {/* Frameless Glass Shower Enclosure */}
          <mesh position={[-size[0] * 0.05, 0.78, 0.38]}>
            <boxGeometry args={[0.04, 1.4, 0.92]} />
            <meshPhysicalMaterial
              color="#d4e7f4"
              transparent
              opacity={0.3}
              roughness={0.06}
              metalness={0.1}
            />
          </mesh>
        </group>
      );

    case "pool_deck":
      return (
        <group position={[0, 0.06, 0]}>
          {/* Plunge Pool Coping Border & Caustic Water Surface */}
          <mesh receiveShadow position={[-2.15, 0.04, 0.04]}>
            <boxGeometry args={[4.75, 0.08, 1.66]} />
            <meshStandardMaterial map={tex?.travertineDiffuse} color="#ebe2d4" roughness={0.35} />
          </mesh>
          <mesh position={[-2.15, 0.09, 0.04]}>
            <boxGeometry args={[4.45, 0.06, 1.38]} />
            <meshPhysicalMaterial
              map={tex?.poolCaustics}
              color="#2da6c4"
              emissive="#14637a"
              emissiveIntensity={0.45}
              roughness={0.08}
              clearcoat={0.95}
              clearcoatRoughness={0.06}
            />
          </mesh>
          {/* Twin Padded Teak Sun Loungers */}
          {[1.45, 2.55].map((lx, idx) => (
            <group key={idx} position={[lx, 0, 0]}>
              <mesh castShadow position={[0, 0.12, 0]}>
                <boxGeometry args={[0.68, 0.12, 1.45]} />
                <meshStandardMaterial map={tex?.walnutDiffuse} color="#966c45" roughness={0.5} />
              </mesh>
              <mesh castShadow position={[0, 0.2, 0.04]}>
                <boxGeometry args={[0.62, 0.06, 1.32]} />
                <meshStandardMaterial map={tex?.boucleFabric} color="#f5efe7" roughness={0.85} />
              </mesh>
              <mesh castShadow position={[0, 0.34, -0.52]} rotation={[0.42, 0, 0]}>
                <boxGeometry args={[0.62, 0.06, 0.42]} />
                <meshStandardMaterial map={tex?.boucleFabric} color="#f5efe7" roughness={0.85} />
              </mesh>
            </group>
          ))}
          {/* Tempered Glass Railing + Bronze Handrail */}
          <mesh position={[0, 0.44, size[1] / 2 - 0.06]}>
            <boxGeometry args={[size[0] - 0.14, 0.78, 0.04]} />
            <meshPhysicalMaterial color="#cce0ee" transparent opacity={0.28} roughness={0.08} />
          </mesh>
          <mesh position={[0, 0.84, size[1] / 2 - 0.06]}>
            <boxGeometry args={[size[0] - 0.1, 0.04, 0.06]} />
            <meshStandardMaterial color="#d8ba82" metalness={0.75} roughness={0.25} />
          </mesh>
          <BotanicalPlanter position={[size[0] / 2 - 0.55, 0, -size[1] / 2 + 0.45]} scale={0.9} tex={tex} />
        </group>
      );

    case "balcony":
    default:
      return (
        <group position={[0, 0.06, 0]}>
          {/* Bistro Stone Table + Lounge Armchairs */}
          <mesh castShadow position={[0, 0.26, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 0.05, 20]} />
            <meshStandardMaterial map={tex?.calacattaDiffuse} color="#f2ece2" roughness={0.28} />
          </mesh>
          <mesh castShadow position={[0, 0.13, 0]}>
            <cylinderGeometry args={[0.06, 0.12, 0.24, 12]} />
            <meshStandardMaterial color="#2a2d34" metalness={0.6} />
          </mesh>
          {[-0.68, 0.68].map((cx, idx) => (
            <group key={idx} position={[cx, 0, 0]}>
              <mesh castShadow position={[0, 0.2, 0]}>
                <boxGeometry args={[0.48, 0.28, 0.46]} />
                <meshStandardMaterial map={tex?.boucleFabric} color="#ebe3d7" roughness={0.82} />
              </mesh>
              <mesh castShadow position={[0, 0.4, idx === 0 ? -0.18 : 0.18]}>
                <boxGeometry args={[0.48, 0.22, 0.08]} />
                <meshStandardMaterial map={tex?.boucleFabric} color="#dfd5c6" roughness={0.82} />
              </mesh>
            </group>
          ))}
          <BotanicalPlanter position={[-size[0] / 2 + 0.42, 0, -size[1] / 2 + 0.35]} scale={0.72} tex={tex} />
          <BotanicalPlanter position={[size[0] / 2 - 0.42, 0, -size[1] / 2 + 0.35]} scale={0.72} tex={tex} />
          {/* Tempered Glass Railing + Handrail */}
          <mesh position={[0, 0.44, size[1] / 2 - 0.05]}>
            <boxGeometry args={[size[0] - 0.14, 0.76, 0.04]} />
            <meshPhysicalMaterial color="#cce0ee" transparent opacity={0.28} roughness={0.08} />
          </mesh>
          <mesh position={[0, 0.83, size[1] / 2 - 0.05]}>
            <boxGeometry args={[size[0] - 0.1, 0.04, 0.06]} />
            <meshStandardMaterial color="#d8ba82" metalness={0.75} roughness={0.25} />
          </mesh>
        </group>
      );
  }
}

export function ProceduralRoomMesh({
  room,
  isSelected,
  isDimmed,
  showPins = true,
  elevationY = 0,
  onSelect,
  onHoverChange,
}: {
  room: ProceduralRoomSpec;
  isSelected: boolean;
  isDimmed: boolean;
  showPins?: boolean;
  elevationY?: number;
  onSelect: (roomKey: string) => void;
  onHoverChange?: (roomName: string | null) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const tex = useMemo(() => getArchPbrTextures(), []);

  const floorProps = useMemo(() => {
    switch (room.floorTone) {
      case "oak":
        return {
          map: tex?.oakDiffuse,
          bumpMap: tex?.oakBump,
          bumpScale: 0.014,
          color: isSelected ? "#f0dcc0" : "#e3cba7",
          roughness: 0.44,
        };
      case "travertine":
        return {
          map: tex?.travertineDiffuse,
          bumpMap: tex?.travertineBump,
          bumpScale: 0.012,
          color: isSelected ? "#f7f0e4" : "#ece2d3",
          roughness: 0.34,
        };
      case "spa_stone":
        return {
          map: tex?.neroMarbleDiffuse,
          color: isSelected ? "#d6d9e0" : "#ffffff",
          roughness: 0.16,
          metalness: 0.08,
        };
      case "deck":
        return {
          map: tex?.teakDeckDiffuse,
          color: isSelected ? "#d9b38c" : "#c79e77",
          roughness: 0.56,
        };
      case "linen":
      default:
        return {
          map: tex?.oakDiffuse,
          bumpMap: tex?.oakBump,
          bumpScale: 0.01,
          color: isSelected ? "#eddcc5" : "#e2ceb4",
          roughness: 0.48,
        };
    }
  }, [isSelected, room.floorTone, tex]);

  const [w, d] = room.size;
  const wallHeight = room.category === "balcony" ? 0.36 : 1.68;
  const wallOpacity = isDimmed && !isSelected ? 0.45 : 1;

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(room.roomKey);
  };

  return (
    <group
      position={[room.center[0], elevationY, room.center[1]]}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        onHoverChange?.(room.name);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        onHoverChange?.(null);
        document.body.style.cursor = "auto";
      }}
    >
      {/* Photoreal PBR Textured Floor Slab */}
      <mesh receiveShadow position={[0, 0.04, 0]}>
        <boxGeometry args={[w - 0.04, 0.08, d - 0.04]} />
        <meshStandardMaterial {...floorProps} />
      </mesh>

      {/* Architectural Selection / Hover Illumination Border */}
      {(isSelected || hovered) && (
        <mesh position={[0, 0.092, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[Math.min(w, d) * 0.25, Math.min(w, d) * 0.45, 4]} />
          <meshBasicMaterial
            color={isSelected ? "#e5bd73" : "#d9b97c"}
            transparent
            opacity={isSelected ? 0.52 : 0.28}
          />
        </mesh>
      )}

      {/* Detailed Architectural Cutaway Interior Walls + Skirting Baseboards + Wall Tops + Doors */}
      {room.category !== "balcony" && (
        <group>
          {/* North Cutaway Wall */}
          <mesh castShadow receiveShadow position={[0, wallHeight / 2 + 0.08, -d / 2 + 0.065]}>
            <boxGeometry args={[w - 0.04, wallHeight, 0.13]} />
            <meshStandardMaterial
              color={isSelected ? "#fbf8f2" : "#f2ede5"}
              roughness={0.62}
              transparent={wallOpacity < 1}
              opacity={wallOpacity}
            />
          </mesh>
          {/* North Baseboard Skirting Trim */}
          <mesh position={[0, 0.125, -d / 2 + 0.135]}>
            <boxGeometry args={[w - 0.06, 0.09, 0.02]} />
            <meshStandardMaterial map={tex?.walnutDiffuse} color="#cbbba4" roughness={0.48} />
          </mesh>

          {/* West Cutaway Wall */}
          <mesh castShadow receiveShadow position={[-w / 2 + 0.065, wallHeight / 2 + 0.08, 0]}>
            <boxGeometry args={[0.13, wallHeight, d - 0.04]} />
            <meshStandardMaterial
              color={isSelected ? "#f6f2eb" : "#eae3d8"}
              roughness={0.62}
              transparent={wallOpacity < 1}
              opacity={wallOpacity}
            />
          </mesh>
          {/* West Baseboard Skirting Trim */}
          <mesh position={[-w / 2 + 0.135, 0.125, 0]}>
            <boxGeometry args={[0.02, 0.09, d - 0.06]} />
            <meshStandardMaterial map={tex?.walnutDiffuse} color="#cbbba4" roughness={0.48} />
          </mesh>

          {/* Architectural Charcoal / Champagne Top Section Cut Caps */}
          <mesh position={[0, wallHeight + 0.095, -d / 2 + 0.065]}>
            <boxGeometry args={[w - 0.03, 0.035, 0.14]} />
            <meshStandardMaterial
              color={isSelected ? "#e8c888" : "#d9cfc2"}
              roughness={0.35}
              metalness={0.18}
            />
          </mesh>
          <mesh position={[-w / 2 + 0.065, wallHeight + 0.095, 0]}>
            <boxGeometry args={[0.14, 0.035, d - 0.03]} />
            <meshStandardMaterial
              color={isSelected ? "#e8c888" : "#d9cfc2"}
              roughness={0.35}
              metalness={0.18}
            />
          </mesh>

          {/* Open Architectural Doors on Suites, Bathrooms & Kitchen */}
          {(room.category === "master_bedroom" ||
            room.category === "bedroom" ||
            room.category === "bathroom") && (
            <PaneledDoor position={[-w / 2 + 0.25, 0.08, d / 2 - 0.1]} tex={tex} />
          )}
        </group>
      )}

      {/* High-Detail Multi-Part Furniture */}
      <RoomFurniture
        preset={room.furniturePreset}
        size={room.size}
        isSelected={isSelected}
        tex={tex}
      />

      {/* Interactive Native 3D Selection Beacon */}
      {showPins && !isSelected && (
        <mesh position={[0, 2.02, 0]}>
          <octahedronGeometry args={[hovered ? 0.21 : 0.14, 0]} />
          <meshStandardMaterial
            color={hovered ? "#fff0cf" : "#e2c086"}
            emissive="#f0cb89"
            emissiveIntensity={hovered ? 1.25 : 0.55}
            metalness={0.55}
            roughness={0.2}
          />
        </mesh>
      )}

      {/* Soft Warm Architectural Interior Lighting */}
      <pointLight
        position={[0, 2.35, 0]}
        intensity={isSelected ? 4.4 : 1.5}
        distance={7.5}
        color="#ffefd4"
      />
    </group>
  );
}
