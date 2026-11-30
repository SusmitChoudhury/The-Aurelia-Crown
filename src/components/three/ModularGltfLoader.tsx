"use client";

import React, { Component, Suspense } from "react";
import { useGLTF } from "@react-three/drei";

function LoadedGltf({ url }: { url: string }) {
  const gltf = useGLTF(url);
  return <primitive object={gltf.scene} />;
}

interface ErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class GltfErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Modular GLB/GLTF Model Loader.
 * Allows builder Admin CMS uploads to replace procedural architectural cutaway models seamlessly
 * while preserving procedural geometry as fallback if an asset fails to load.
 */
export function ModularGltfLoader({
  modelUrl,
  fallback,
}: {
  modelUrl: string;
  fallback: React.ReactNode;
}) {
  return (
    <GltfErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <LoadedGltf url={modelUrl} />
      </Suspense>
    </GltfErrorBoundary>
  );
}
