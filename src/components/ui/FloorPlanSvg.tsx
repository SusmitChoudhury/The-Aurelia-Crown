"use client";

import React, { useState } from "react";
import { APARTMENT_3D_BLUEPRINTS, formatApartmentBadge, type ProceduralRoomSpec } from "@/lib/three/layouts";
import type { ApartmentCode, RoomConfig } from "@/types/domain";

function CadRoomSymbol({
  room,
  stroke,
  faintStroke,
}: {
  room: ProceduralRoomSpec;
  stroke: string;
  faintStroke: string;
}) {
  const [cx, cy] = room.center;
  const [w, h] = room.size;
  const hw = w * 0.42;
  const hh = h * 0.42;

  switch (room.furniturePreset) {
    case "living":
      return (
        <g stroke={faintStroke} fill="none" strokeWidth={0.032}>
          {/* Rug Outline */}
          <rect x={cx - hw * 0.72} y={cy - hh * 0.55} width={hw * 1.44} height={hh * 1.1} strokeDasharray="0.12 0.08" />
          {/* L-Sectional Sofa */}
          <rect x={cx - hw * 0.65} y={cy + hh * 0.16} width={hw * 1.15} height={hh * 0.42} rx={0.05} />
          <rect x={cx - hw * 0.65} y={cy - hh * 0.25} width={hw * 0.36} height={hh * 0.41} rx={0.04} />
          {/* Round Coffee Table */}
          <circle cx={cx + hw * 0.06} cy={cy - hh * 0.1} r={Math.min(w, h) * 0.1} />
          {/* Media Wall Console */}
          <rect x={cx - hw * 0.45} y={cy - hh + 0.14} width={hw * 0.9} height={0.22} />
          <line x1={cx - hw * 0.32} y1={cy - hh + 0.1} x2={cx + hw * 0.32} y2={cy - hh + 0.1} strokeWidth={0.05} />
        </g>
      );

    case "dining":
      return (
        <g stroke={faintStroke} fill="none" strokeWidth={0.032}>
          <rect x={cx - hw * 0.42} y={cy - hh * 0.28} width={hw * 0.84} height={hh * 0.56} rx={0.04} />
          {[-0.28, 0, 0.28].map((ox, i) => (
            <React.Fragment key={i}>
              <rect x={cx + hw * ox - 0.14} y={cy - hh * 0.46} width={0.28} height={0.14} rx={0.02} />
              <rect x={cx + hw * ox - 0.14} y={cy + hh * 0.32} width={0.28} height={0.14} rx={0.02} />
            </React.Fragment>
          ))}
        </g>
      );

    case "kitchen":
      return (
        <g stroke={faintStroke} fill="none" strokeWidth={0.032}>
          {/* Perimeter Counter + Sink */}
          <rect x={cx - hw * 0.82} y={cy - hh * 0.82} width={hw * 1.2} height={0.5} />
          <rect x={cx - hw * 0.68} y={cy - hh * 0.74} width={0.38} height={0.28} />
          <circle cx={cx - hw * 0.49} cy={cy - hh * 0.6} r={0.04} />
          {/* Built-in Fridge */}
          <rect x={cx + hw * 0.42} y={cy - hh * 0.82} width={0.48} height={0.5} />
          <line x1={cx + hw * 0.42} y1={cy - hh * 0.82} x2={cx + hw * 0.42 + 0.48} y2={cy - hh * 0.82 + 0.5} />
          {/* Island + 4 Burner Hob */}
          <rect x={cx - hw * 0.62} y={cy + 0.05} width={hw * 1.24} height={0.58} />
          <circle cx={cx - 0.12} cy={cy + 0.24} r={0.07} />
          <circle cx={cx + 0.1} cy={cy + 0.24} r={0.07} />
          <circle cx={cx - 0.12} cy={cy + 0.42} r={0.07} />
          <circle cx={cx + 0.1} cy={cy + 0.42} r={0.07} />
        </g>
      );

    case "master_bed":
    case "guest_bed": {
      const isMaster = room.furniturePreset === "master_bed";
      const bw = isMaster ? hw * 0.86 : hw * 0.76;
      const bh = isMaster ? hh * 0.96 : hh * 0.88;
      return (
        <g stroke={faintStroke} fill="none" strokeWidth={0.032}>
          {/* Bed Platform + Folded Duvet Line */}
          <rect x={cx - bw * 0.5} y={cy - hh * 0.65} width={bw} height={bh} rx={0.05} />
          <line x1={cx - bw * 0.5} y1={cy - hh * 0.08} x2={cx + bw * 0.5} y2={cy - hh * 0.08} />
          {/* Pillows */}
          <rect x={cx - bw * 0.4} y={cy - hh * 0.56} width={bw * 0.34} height={0.22} rx={0.03} />
          <rect x={cx + bw * 0.06} y={cy - hh * 0.56} width={bw * 0.34} height={0.22} rx={0.03} />
          {/* Side Nightstands */}
          <rect x={cx - bw * 0.5 - 0.28} y={cy - hh * 0.62} width={0.22} height={0.22} />
          <rect x={cx + bw * 0.5 + 0.06} y={cy - hh * 0.62} width={0.22} height={0.22} />
          {/* Wardrobe with Diagonal Hatch Symbol */}
          <rect x={cx + hw * 0.65} y={cy - hh * 0.65} width={0.34} height={hh * 1.3} />
          <line x1={cx + hw * 0.65} y1={cy - hh * 0.65} x2={cx + hw * 0.65 + 0.34} y2={cy + hh * 0.65} />
        </g>
      );
    }

    case "bath":
      return (
        <g stroke={faintStroke} fill="none" strokeWidth={0.032}>
          {/* Vanity + Dual Sinks */}
          <rect x={cx - hw * 0.7} y={cy - hh * 0.85} width={hw * 1.4} height={0.36} />
          <circle cx={cx - hw * 0.28} cy={cy - hh * 0.67} r={0.11} />
          <circle cx={cx + hw * 0.28} cy={cy - hh * 0.67} r={0.11} />
          {/* Freestanding Oval Tub */}
          <ellipse cx={cx + hw * 0.36} cy={cy + hh * 0.28} rx={hw * 0.38} ry={hh * 0.42} />
          <ellipse cx={cx + hw * 0.36} cy={cy + hh * 0.28} rx={hw * 0.29} ry={hh * 0.32} strokeDasharray="0.06 0.05" />
          {/* Shower Zone X Drain + WC */}
          <rect x={cx - hw * 0.72} y={cy + hh * 0.02} width={hw * 0.64} height={hh * 0.76} />
          <line x1={cx - hw * 0.72} y1={cy + hh * 0.02} x2={cx - hw * 0.08} y2={cy + hh * 0.78} />
          <line x1={cx - hw * 0.08} y1={cy + hh * 0.02} x2={cx - hw * 0.72} y2={cy + hh * 0.78} />
        </g>
      );

    case "pool_deck":
      return (
        <g stroke={stroke} fill="none" strokeWidth={0.03}>
          {/* Pool Water Rect + Parallel CAD Water Wave Hatches */}
          <rect x={cx - hw * 0.85} y={cy - hh * 0.58} width={hw * 0.92} height={hh * 1.15} />
          {[-0.3, 0, 0.3].map((yy, i) => (
            <line
              key={i}
              x1={cx - hw * 0.78}
              y1={cy + hh * yy}
              x2={cx + hw * 0.02}
              y2={cy + hh * yy}
              stroke={faintStroke}
              strokeDasharray="0.22 0.1"
            />
          ))}
          {/* Loungers */}
          <rect x={cx + hw * 0.22} y={cy - hh * 0.52} width={0.5} height={hh * 1.05} />
          <rect x={cx + hw * 0.56} y={cy - hh * 0.52} width={0.5} height={hh * 1.05} />
        </g>
      );

    case "balcony":
    default:
      return (
        <g stroke={faintStroke} fill="none" strokeWidth={0.028}>
          <circle cx={cx} cy={cy} r={0.28} />
          <rect x={cx - 0.68} y={cy - 0.16} width={0.3} height={0.32} rx={0.03} />
          <rect x={cx + 0.38} y={cy - 0.16} width={0.3} height={0.32} rx={0.03} />
          <line x1={cx - hw} y1={cy + hh} x2={cx + hw} y2={cy + hh} strokeWidth={0.06} />
        </g>
      );
  }
}

export function FloorPlanSvg({
  code,
  rooms,
  selectedRoomKey,
  onSelectRoom,
  customFloorPlanUrl,
  projectName = "THE AURELIA CROWN",
  tall = false,
}: {
  code: ApartmentCode;
  rooms: RoomConfig[];
  selectedRoomKey: string | null;
  onSelectRoom?: (roomKey: string) => void;
  customFloorPlanUrl?: string | null;
  projectName?: string;
  tall?: boolean;
}) {
  const bp = APARTMENT_3D_BLUEPRINTS[code] || APARTMENT_3D_BLUEPRINTS["2BHK"];
  const selectedBlueprintRoom = bp.rooms.find((r) => r.roomKey === selectedRoomKey);
  const [floorTab, setFloorTab] = useState<1 | 2>(1);
  const [cadTheme, setCadTheme] = useState<"blueprint" | "vellum">("blueprint");

  if (customFloorPlanUrl) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-[#d9b97c]/25 bg-[#090c12]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={customFloorPlanUrl}
          alt={`${code} architectural floor plan`}
          className="h-auto w-full object-contain"
        />
        <span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-black/75 px-3 py-1 text-[10px] tracking-widest text-[#ecd4a4] uppercase backdrop-blur-md">
          Builder Uploaded Engineering Drawing
        </span>
      </div>
    );
  }

  const activeLevel: 1 | 2 = bp.isMultiFloor
    ? selectedBlueprintRoom?.floorLevel ?? floorTab
    : 1;

  const visibleRooms = bp.isMultiFloor
    ? bp.rooms.filter((r) => (r.floorLevel ?? 1) === activeLevel)
    : bp.rooms;

  const isBlue = cadTheme === "blueprint";
  const paperBg = isBlue ? "#071b36" : "#f6f8fb";
  const gridMinor = isBlue ? "rgba(125, 195, 255, 0.08)" : "rgba(15, 23, 42, 0.06)";
  const gridMajor = isBlue ? "rgba(125, 195, 255, 0.2)" : "rgba(15, 23, 42, 0.14)";
  const linePrimary = isBlue ? "#e2f2ff" : "#0f172a";
  const lineFaint = isBlue ? "rgba(186, 224, 255, 0.52)" : "rgba(30, 41, 59, 0.48)";
  const dimAccent = isBlue ? "#f2cc7c" : "#8c5a12";
  const wallFill = isBlue ? "rgba(125, 195, 255, 0.14)" : "rgba(15, 23, 42, 0.08)";

  const pad = 2.0;
  const minX = -bp.slabWidth / 2 - pad;
  const minZ = -bp.slabDepth / 2 - pad;
  const vbWidth = bp.slabWidth + pad * 2;
  const vbHeight = bp.slabDepth + pad * 2 + 1.1;

  const gridCols = [-0.45, -0.15, 0.15, 0.45].map((f) => f * bp.slabWidth);
  const gridRows = [-0.45, 0, 0.45].map((f) => f * bp.slabDepth);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-3.5 ${
        isBlue
          ? "border-[#5494d4]/40 bg-[#06152b]"
          : "border-slate-300/60 bg-slate-100"
      }`}
    >
      {/* CAD Toolbar */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-[0.16em] uppercase">
        <span className={isBlue ? "font-semibold text-[#9dd2ff]" : "font-semibold text-slate-800"}>
          CAD Engineering Drawing &bull; {formatApartmentBadge(code)}
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {bp.isMultiFloor &&
            ([1, 2] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setFloorTab(lvl)}
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold cursor-pointer ${
                  activeLevel === lvl
                    ? "bg-[#d9b97c] text-[#090b10]"
                    : isBlue
                    ? "border border-[#9dd2ff]/30 text-[#d8ecff]"
                    : "border border-slate-400 text-slate-700"
                }`}
              >
                Level {lvl}
              </button>
            ))}
          <button
            type="button"
            onClick={() => setCadTheme((t) => (t === "blueprint" ? "vellum" : "blueprint"))}
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold cursor-pointer ${
              isBlue
                ? "border border-[#9dd2ff]/35 bg-[#0e2a4f] text-[#e2f2ff]"
                : "border border-slate-400 bg-slate-800 text-white"
            }`}
          >
            {isBlue ? "Day Drafting Paper" : "Blueprint Navy"}
          </button>
        </div>
      </div>

      {/* True Scaled Vector CAD Drawing */}
      <svg
        viewBox={`${minX} ${minZ} ${vbWidth} ${vbHeight}`}
        style={{ background: paperBg }}
        className={`w-full select-none rounded-xl border ${
          isBlue ? "border-[#5694d4]/45" : "border-slate-300"
        } ${tall ? "h-[360px] md:h-[440px]" : "h-72"}`}
      >
        <defs>
          <pattern id="cad-hatch" width="0.22" height="0.22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="0.22" stroke={lineFaint} strokeWidth="0.03" />
          </pattern>
          <pattern id="cad-minor-grid" width="0.5" height="0.5" patternUnits="userSpaceOnUse">
            <path d="M 0.5 0 L 0 0 0 0.5" fill="none" stroke={gridMinor} strokeWidth="0.02" />
          </pattern>
        </defs>

        {/* Drafting Micro-Grid */}
        <rect x={minX} y={minZ} width={vbWidth} height={vbHeight} fill="url(#cad-minor-grid)" />

        {/* Architectural Drawing Outer Border Frame */}
        <rect
          x={minX + 0.16}
          y={minZ + 0.16}
          width={vbWidth - 0.32}
          height={vbHeight - 0.32}
          fill="none"
          stroke={linePrimary}
          strokeWidth={0.05}
        />

        {/* Structural Axis Bubbles (A, B, C, D) Top */}
        {gridCols.map((gx, idx) => {
          const axisLabel = ["A", "B", "C", "D"][idx];
          return (
            <g key={axisLabel}>
              <circle
                cx={gx}
                cy={-bp.slabDepth / 2 - 1.1}
                r={0.32}
                fill="none"
                stroke={dimAccent}
                strokeWidth={0.04}
              />
              <text
                x={gx}
                y={-bp.slabDepth / 2 - 1.1}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={dimAccent}
                fontSize={0.28}
                fontWeight={700}
              >
                {axisLabel}
              </text>
              <line
                x1={gx}
                y1={-bp.slabDepth / 2 - 0.78}
                x2={gx}
                y2={bp.slabDepth / 2 + 0.45}
                stroke={gridMajor}
                strokeWidth={0.025}
                strokeDasharray="0.22 0.1 0.05 0.1"
              />
            </g>
          );
        })}

        {/* Structural Axis Bubbles (1, 2, 3) Left */}
        {gridRows.map((gy, idx) => {
          const rowNum = String(idx + 1);
          return (
            <g key={rowNum}>
              <circle
                cx={-bp.slabWidth / 2 - 1.1}
                cy={gy}
                r={0.32}
                fill="none"
                stroke={dimAccent}
                strokeWidth={0.04}
              />
              <text
                x={-bp.slabWidth / 2 - 1.1}
                y={gy}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={dimAccent}
                fontSize={0.28}
                fontWeight={700}
              >
                {rowNum}
              </text>
              <line
                x1={-bp.slabWidth / 2 - 0.78}
                y1={gy}
                x2={bp.slabWidth / 2 + 0.45}
                y2={gy}
                stroke={gridMajor}
                strokeWidth={0.025}
                strokeDasharray="0.22 0.1 0.05 0.1"
              />
            </g>
          );
        })}

        {/* External Architectural Dimension Witness Lines */}
        <g stroke={dimAccent} strokeWidth={0.032} fill={dimAccent}>
          <line x1={-bp.slabWidth / 2} y1={-bp.slabDepth / 2 - 0.56} x2={bp.slabWidth / 2} y2={-bp.slabDepth / 2 - 0.56} />
          <line x1={-bp.slabWidth / 2} y1={-bp.slabDepth / 2 - 0.7} x2={-bp.slabWidth / 2} y2={-bp.slabDepth / 2 - 0.4} />
          <line x1={bp.slabWidth / 2} y1={-bp.slabDepth / 2 - 0.7} x2={bp.slabWidth / 2} y2={-bp.slabDepth / 2 - 0.4} />
          <text
            x={0}
            y={-bp.slabDepth / 2 - 0.66}
            textAnchor="middle"
            fontSize={0.24}
            stroke="none"
            fontFamily="monospace"
          >
            SPAN CONFIGURABLE (STRUCTURAL GRID A-D)
          </text>
        </g>

        {/* Double-Line Exterior Structural Masonry Slab Shell with Hatch */}
        <rect
          x={-bp.slabWidth / 2 - 0.14}
          y={-bp.slabDepth / 2 - 0.14}
          width={bp.slabWidth + 0.28}
          height={bp.slabDepth + 0.28}
          fill={wallFill}
          stroke={linePrimary}
          strokeWidth={0.08}
        />
        <rect
          x={-bp.slabWidth / 2}
          y={-bp.slabDepth / 2}
          width={bp.slabWidth}
          height={bp.slabDepth}
          fill={paperBg}
          stroke={linePrimary}
          strokeWidth={0.04}
        />

        {/* Structural RCC Columns at Key Slab Corners */}
        {[
          [-bp.slabWidth / 2, -bp.slabDepth / 2],
          [bp.slabWidth / 2 - 0.26, -bp.slabDepth / 2],
          [-bp.slabWidth / 2, bp.slabDepth / 2 - 0.26],
          [bp.slabWidth / 2 - 0.26, bp.slabDepth / 2 - 0.26],
          [-0.13, -bp.slabDepth / 2],
        ].map(([cx, cy], idx) => (
          <rect
            key={idx}
            x={cx}
            y={cy}
            width={0.26}
            height={0.26}
            fill="url(#cad-hatch)"
            stroke={linePrimary}
            strokeWidth={0.045}
          />
        ))}

        {/* Rooms + Door Swings + Glazed Windows + CAD Furniture Plan */}
        {visibleRooms.map((r) => {
          const isSelected = selectedRoomKey === r.roomKey;
          const x = r.center[0] - r.size[0] / 2;
          const y = r.center[1] - r.size[1] / 2;
          const matchedRoom = rooms.find((dbR) => dbR.roomKey === r.roomKey);
          const label = matchedRoom?.name || r.name;
          const dimText = matchedRoom?.dimensionsLabel || null;

          return (
            <g
              key={r.roomKey}
              onClick={() => onSelectRoom?.(r.roomKey)}
              className="cursor-pointer transition-opacity"
            >
              {/* Interior Zone Bounding Partition */}
              <rect
                x={x + 0.06}
                y={y + 0.06}
                width={r.size[0] - 0.12}
                height={r.size[1] - 0.12}
                fill={
                  isSelected
                    ? isBlue
                      ? "rgba(217, 185, 124, 0.22)"
                      : "rgba(217, 185, 124, 0.25)"
                    : "transparent"
                }
                stroke={isSelected ? dimAccent : linePrimary}
                strokeWidth={isSelected ? 0.08 : 0.045}
              />

              {/* CAD Architectural Plan Symbols */}
              <CadRoomSymbol room={r} stroke={linePrimary} faintStroke={lineFaint} />

              {/* 90-deg Door Swing Arc into Enclosed Rooms */}
              {r.category !== "balcony" && (
                <g stroke={dimAccent} fill="none" strokeWidth={0.032}>
                  <line x1={x + 0.24} y1={y + r.size[1] - 0.06} x2={x + 0.24} y2={y + r.size[1] - 0.62} />
                  <path
                    d={`M ${x + 0.24} ${y + r.size[1] - 0.62} A 0.56 0.56 0 0 1 ${x + 0.8} ${y + r.size[1] - 0.06}`}
                    strokeDasharray="0.06 0.05"
                  />
                </g>
              )}

              {/* Recessed Triple-Line Window Glazing along perimeter wall */}
              <g stroke={isBlue ? "#74c2ff" : "#0369a1"} strokeWidth={0.025}>
                <line x1={x + r.size[0] * 0.25} y1={y + 0.04} x2={x + r.size[0] * 0.75} y2={y + 0.04} />
                <line x1={x + r.size[0] * 0.25} y1={y + 0.09} x2={x + r.size[0] * 0.75} y2={y + 0.09} />
              </g>

              {/* Zone Tag & Supplied Dimensions Badge */}
              <rect
                x={r.center[0] - Math.min(r.size[0] * 0.44, 1.45)}
                y={r.center[1] - 0.22}
                width={Math.min(r.size[0] * 0.88, 2.9)}
                height={dimText ? 0.52 : 0.34}
                rx={0.06}
                fill={isBlue ? "rgba(6, 21, 43, 0.86)" : "rgba(255, 255, 255, 0.88)"}
                stroke={isSelected ? dimAccent : lineFaint}
                strokeWidth={0.025}
              />
              <text
                x={r.center[0]}
                y={r.center[1] - (dimText ? 0.04 : 0.04)}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={isSelected ? dimAccent : linePrimary}
                fontSize={0.22}
                fontWeight={700}
              >
                {label}
              </text>
              {dimText && (
                <text
                  x={r.center[0]}
                  y={r.center[1] + 0.18}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={dimAccent}
                  fontSize={0.17}
                  fontFamily="monospace"
                >
                  {dimText}
                </text>
              )}
            </g>
          );
        })}

        {/* Internal Duplex Staircase Plan Symbol for Two-Floor Units */}
        {bp.isMultiFloor && (
          <g transform="translate(-0.6, -0.4)" stroke={dimAccent} fill="none" strokeWidth={0.032}>
            <rect x={0} y={0} width={1.15} height={1.7} fill={paperBg} />
            {[0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4].map((ty) => (
              <line key={ty} x1={0} y1={ty} x2={1.15} y2={ty} />
            ))}
            <line x1={0.57} y1={1.55} x2={0.57} y2={0.18} strokeWidth={0.045} />
            <text x={0.57} y={1.92} textAnchor="middle" fill={dimAccent} fontSize={0.2} stroke="none" fontWeight={700}>
              STAIR {activeLevel === 1 ? "UP ↑" : "DOWN ↓"}
            </text>
          </g>
        )}

        {/* North Compass Rose (Top Right Margin) */}
        <g transform={`translate(${bp.slabWidth / 2 + 1.15}, ${-bp.slabDepth / 2 - 1.0})`}>
          <circle r={0.34} fill="none" stroke={linePrimary} strokeWidth={0.035} />
          <polygon points="0,-0.28 -0.1,0.12 0,0.04 0.1,0.12" fill={dimAccent} />
          <text x={0} y={0.52} textAnchor="middle" fill={linePrimary} fontSize={0.22} fontWeight={700}>
            N
          </text>
        </g>

        {/* Engineering Sheet Title Block (Bottom Edge) */}
        <g transform={`translate(${minX + 0.25}, ${bp.slabDepth / 2 + 0.55})`}>
          <rect
            x={0}
            y={0}
            width={vbWidth - 0.5}
            height={0.78}
            fill={isBlue ? "#041021" : "#e2e8f0"}
            stroke={linePrimary}
            strokeWidth={0.04}
          />
          <text x={0.24} y={0.3} fill={dimAccent} fontSize={0.24} fontWeight={700} fontFamily="monospace">
            {projectName.toUpperCase()} &bull; DWG: ELR-CAD-{code} (LVL {activeLevel})
          </text>
          <text x={0.24} y={0.58} fill={lineFaint} fontSize={0.18} fontFamily="monospace">
            SCALE: INDICATIVE SCHEMATIC CAD &bull; DIMENSIONS CONFIGURABLE IN ADMIN CMS &bull; CLICK ROOM TO INSPECT 3D
          </text>
        </g>
      </svg>
    </div>
  );
}
