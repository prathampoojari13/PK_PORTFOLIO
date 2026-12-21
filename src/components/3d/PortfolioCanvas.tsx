import { Component, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useViewportTier } from '../../hooks/useViewportTier';
import { useWebGLSupport } from '../../hooks/useWebGLSupport';
import { useScrollProgress } from '../../hooks/useScrollProgress';
import { SceneEnvironment } from './SceneEnvironment';
import { CameraRig } from './CameraRig';
import { VoxelBust } from './VoxelBust';
import { OpenSourceGallery3D } from './OpenSourceGallery3D';
import { ProjectsShowcase3D, type ProjectId } from './ProjectsShowcase3D';
import { AboutSkills3D } from './AboutSkills3D';
import { ResumeVault3D } from './ResumeVault3D';
import { ContactAlley3D } from './ContactAlley3D';
import './PortfolioCanvas.css';

interface PortfolioCanvasProps {
  activeContributionId: string;
  onSelectContribution: (id: string) => void;
  activeProjectId: ProjectId | null;
  onSelectProject: (id: ProjectId) => void;
}

class CanvasErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/**
 * Triggers single-frame renders on scroll/resize when frameloop is 'demand'
 * (e.g., under prefers-reduced-motion).
 */
function DemandInvalidator({ active }: { active: boolean }) {
  const { invalidate } = useThree();

  useEffect(() => {
    if (!active) return;
    invalidate();
    const onScrollOrResize = () => invalidate();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [active, invalidate]);

  return null;
}

function FallbackBackdrop() {
  return (
    <div className="canvas-fallback" aria-hidden="true">
      <div className="canvas-fallback-glow" />
      <div className="canvas-fallback-grid" />
    </div>
  );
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
  const zoneProgressRef = useScrollProgress(webglSupported);
  const [isPageHidden, setIsPageHidden] = useState<boolean>(
    typeof document !== 'undefined' ? document.hidden : false
  );

  useEffect(() => {
    const onVisibilityChange = () => setIsPageHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  if (!webglSupported) {
    return <FallbackBackdrop />;
  }

  const useDemandLoop = isPageHidden || reducedMotion;

  return (
    <CanvasErrorBoundary fallback={<FallbackBackdrop />}>
      <div className="canvas-shell" aria-hidden="true">
        <Canvas
          frameloop={useDemandLoop ? 'demand' : 'always'}
          dpr={tier === 'mobile' ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 0.35, 5.4], fov: tier === 'mobile' ? 50 : 42, near: 0.1, far: 100 }}
          gl={{
            antialias: tier !== 'mobile',
            powerPreference: 'high-performance',
            alpha: false,
          }}
        >
          <Suspense fallback={null}>
            <DemandInvalidator active={useDemandLoop} />
            <SceneEnvironment
              zoneProgressRef={zoneProgressRef}
              tier={tier}
              reducedMotion={reducedMotion}
            />
            <CameraRig
              zoneProgressRef={zoneProgressRef}
              tier={tier}
              reducedMotion={reducedMotion}
            />
            <VoxelBust tier={tier} reducedMotion={reducedMotion} />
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
            <AboutSkills3D tier={tier} reducedMotion={reducedMotion} />
            <ResumeVault3D tier={tier} reducedMotion={reducedMotion} />
            <ContactAlley3D tier={tier} reducedMotion={reducedMotion} />
          </Suspense>
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
