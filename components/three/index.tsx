'use client';

// Entry points for the pages. three.js is only fetched when a scene is actually
// shown, and pages stay fully usable when WebGL is missing or crashes.

import { Component, ReactNode, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';

const Hero = dynamic(() => import('./scenes').then((m) => m.HeroScene), { ssr: false });
const Lesson = dynamic(() => import('./scenes').then((m) => m.LessonScene), { ssr: false });
const Solo = dynamic(() => import('./scenes').then((m) => m.SoloScene), { ssr: false });

let supported: boolean | null = null;
function hasWebGL() {
  if (supported === null) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      supported = gl !== null;
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      supported = false;
    }
  }
  return supported;
}

class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const noop = () => () => {};
export function useWebGL() {
  return useSyncExternalStore(noop, hasWebGL, () => false);
}

function guard<P extends object>(Scene: React.ComponentType<P>) {
  return function Guarded(props: P) {
    return useWebGL() ? (
      <Quiet>
        <Scene {...props} />
      </Quiet>
    ) : null;
  };
}

export const HeroStage = guard(Hero);
export const LessonStage = guard(Lesson);
export const SoloStage = guard(Solo);

/** Matches a media query, false during SSR. */
export function useMedia(query: string) {
  return useSyncExternalStore(
    (notify) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', notify);
      return () => mq.removeEventListener('change', notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
