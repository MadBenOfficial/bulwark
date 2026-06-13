'use client';

import { useEffect, useRef } from 'react';

type Kind = 'check' | 'bar' | 'cross';

interface Mark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  kind: Kind;
  alpha: number;
}

const ACID = '#c6f135';
const WARN = '#ffb01f';
const DANGER = '#ff3b2f';

function colorFor(kind: Kind): string {
  if (kind === 'check') return ACID;
  if (kind === 'bar') return WARN;
  return DANGER;
}

export function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let marks: Mark[] = [];
    let raf = 0;
    let running = true;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      w = parent.clientWidth;
      h = parent.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(14, Math.floor((w * h) / 32000));
      const kinds: Kind[] = ['check', 'check', 'bar', 'cross'];
      marks = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        size: 10 + Math.random() * 26,
        kind: kinds[Math.floor(Math.random() * kinds.length)],
        alpha: 0.12 + Math.random() * 0.4,
      }));
    };

    const drawHalftone = () => {
      const step = 22;
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      for (let x = 0; x < w; x += step) {
        for (let y = 0; y < h; y += step) {
          ctx.beginPath();
          ctx.arc(x, y, 1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const drawMark = (m: Mark) => {
      const c = colorFor(m.kind);
      ctx.globalAlpha = m.alpha;
      ctx.strokeStyle = c;
      ctx.lineWidth = 2.5;
      const s = m.size;
      ctx.save();
      ctx.translate(m.x, m.y);
      if (m.kind === 'check') {
        ctx.beginPath();
        ctx.moveTo(-s * 0.4, 0);
        ctx.lineTo(-s * 0.1, s * 0.35);
        ctx.lineTo(s * 0.45, -s * 0.4);
        ctx.stroke();
      } else if (m.kind === 'cross') {
        ctx.beginPath();
        ctx.moveTo(-s * 0.4, -s * 0.4);
        ctx.lineTo(s * 0.4, s * 0.4);
        ctx.moveTo(s * 0.4, -s * 0.4);
        ctx.lineTo(-s * 0.4, s * 0.4);
        ctx.stroke();
      } else {
        ctx.strokeRect(-s * 0.45, -s * 0.18, s * 0.9, s * 0.36);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    };

    const frame = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      drawHalftone();
      for (const m of marks) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.x < -40) m.x = w + 40;
        if (m.x > w + 40) m.x = -40;
        if (m.y < -40) m.y = h + 40;
        if (m.y > h + 40) m.y = -40;
        drawMark(m);
      }
      raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      running = !document.hidden;
      if (running && !reduce) {
        raf = requestAnimationFrame(frame);
      } else {
        cancelAnimationFrame(raf);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);

    if (reduce) {
      ctx.clearRect(0, 0, w, h);
      drawHalftone();
      marks.forEach(drawMark);
    } else {
      raf = requestAnimationFrame(frame);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden />;
}
