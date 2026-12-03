import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type * as THREE_NS from 'three';
import { createSpace, type SpaceController } from './createSpace';
import { space } from './spaceBus';
import { themeOf } from './themes';

/** Three.js は CDN から実行時に読み込む（ビルドには含めない） */
export const THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

interface Props {
  themeId: string;
  order: number;
  chaos: number;
  /** WebGL が使えない・CDN に届かないときの代わり（従来の2D粒子） */
  fallback: ReactNode;
}

/** 本物の3D空間の背景。ワイヤーフレームの多面体と光のリングが Z 軸の奥へ何十層も連なる */
export function SpaceBackground({ themeId, order, chaos, fallback }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctrlRef = useRef<SpaceController | null>(null);
  const latest = useRef({ themeId, order, chaos });
  latest.current = { themeId, order, chaos };
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    let disposed = false;
    let ctrl: SpaceController | null = null;
    (async () => {
      try {
        if (!webglAvailable()) throw new Error('WebGL is not available');
        const THREE = (await import(/* @vite-ignore */ THREE_CDN)) as typeof THREE_NS;
        if (disposed || !canvasRef.current) return;
        ctrl = createSpace(THREE, canvasRef.current, {
          reduce: !!reduce,
          mobile: window.matchMedia('(max-width: 720px), (pointer: coarse)').matches,
        });
        const l = latest.current;
        ctrl.setTheme(themeOf(l.themeId), true);
        ctrl.setMood(l.order, l.chaos);
        ctrlRef.current = ctrl;
        space.attach(ctrl);
        setReady(true);
      } catch (e) {
        console.warn('[UNIVERSELF] 3D空間を読み込めなかったため、2D表示に切り替えます', e);
        if (!disposed) setFailed(true);
      }
    })();
    return () => {
      disposed = true;
      if (ctrl) {
        space.detach(ctrl);
        ctrl.dispose();
      }
      ctrlRef.current = null;
    };
  }, [reduce]);

  useEffect(() => { ctrlRef.current?.setTheme(themeOf(themeId)); }, [themeId]);
  useEffect(() => { ctrlRef.current?.setMood(order, chaos); }, [order, chaos]);

  if (failed) return <>{fallback}</>;
  return <canvas ref={canvasRef} className={`space ${ready ? 'is-ready' : ''}`} aria-hidden="true" />;
}
