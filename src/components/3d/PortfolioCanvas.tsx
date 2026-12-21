import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useViewportTier } from '../../hooks/useViewportTier';
import { useWebGLSupport } from '../../hooks/useWebGLSupport';
import { useScrollProgress } from '../../hooks/useScrollProgress';
import { SceneEnvironment } from './SceneEnvironment';
import { CameraRig } from './CameraRig';
import { FacelessSculpture } from './FacelessSculpture';
import { OpenSourceGallery3D } from './OpenSourceGallery3D';
import { ProjectsShowcase3D, type ProjectId } from './ProjectsShowcase3D';
import { OverlookHorizon3D } from './OverlookHorizon3D';
import './PortfolioCanvas.css';

interface PortfolioCanvasProps {
  activeContributionId: string;
  onSelectContribution: (id: string) => void;
  activeProjectId: ProjectId | null;
  onSelectProject: (id: ProjectId) => void;
}

export function PortfolioCanvas({
  activeContributionId,
  onSelectContribution,
  activeProjectId,
  onSelectProject,
}: PortfolioCanvasProps) {
  const webglSupported = useWebGLSupport();
  const reducedMotion = useReducedMotion();
  const tier = useViewportTier();
  const scrollProgressRef = useScrollProgress(webglSupported);

  if (!webglSupported) {
    return (
      <div className="canvas-fallback" aria-hidden="true">
        <div className="canvas-fallback-glow" />
        <div className="canvas-fallback-grid" />
      </div>
    );
  }

  return (
    <div className="canvas-shell" aria-hidden="true">
      <Canvas
        dpr={tier === 'mobile' ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0.35, 5.4], fov: tier === 'mobile' ? 50 : 42, near: 0.1, far: 100 }}
        gl={{
          antialias: tier !== 'mobile',
          powerPreference: 'high-performance',
          alpha: false,
        }}
      >
        <Suspense fallback={null}>
          <SceneEnvironment tier={tier} reducedMotion={reducedMotion} />
          <CameraRig
            scrollProgressRef={scrollProgressRef}
            tier={tier}
            reducedMotion={reducedMotion}
          />
          <FacelessSculpture tier={tier} reducedMotion={reducedMotion} />
          <OpenSourceGallery3D
            activeId={activeContributionId}
            onSelect={onSelectContribution}
            tier={tier}
            reducedMotion={reducedMotion}
          />
          <ProjectsShowcase3D
            activeProjectId={activeProjectId}
            onSelectProject={onSelectProject}
            tier={tier}
            reducedMotion={reducedMotion}
          />
          <OverlookHorizon3D tier={tier} reducedMotion={reducedMotion} />
        </Suspense>
      </Canvas>
    </div>
  );
}
