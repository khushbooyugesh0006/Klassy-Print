import React, { useEffect, useRef } from 'react';
import { FestivalId } from '../../types';

interface Props {
  festivalId: FestivalId;
  active: boolean;
  contained?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  rotation: number;
  vRot: number;
  color: string;
  phase: number;
  kind: 'petal' | 'spark' | 'snow' | 'gulal' | 'star' | 'kite' | 'confetti';
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const FESTIVAL_COLORS: Record<FestivalId, string[]> = {
  diwali: ['#fbbf24', '#f59e0b', '#fb923c', '#fde68a', '#f43f5e'],
  'chhath-puja': ['#fb923c', '#fbbf24', '#f59e0b', '#f472b6', '#38bdf8'],
  dussehra: ['#f59e0b', '#ea580c', '#fbbf24', '#dc2626', '#fde047'],
  holi: ['#ec4899', '#f59e0b', '#06b6d4', '#8b5cf6', '#10b981', '#f43f5e'],
  'raksha-bandhan': ['#f43f5e', '#fb7185', '#fbbf24', '#e11d48', '#fda4af'],
  'durga-puja': ['#dc2626', '#f59e0b', '#ffffff', '#fbbf24', '#ef4444'],
  eid: ['#34d399', '#fbbf24', '#fde68a', '#10b981', '#e2e8f0'],
  christmas: ['#ffffff', '#e0f2fe', '#fde68a', '#fca5a5', '#86efac'],
  'new-year': ['#fbbf24', '#38bdf8', '#f472b6', '#a78bfa', '#34d399'],
  'makar-sankranti': ['#f59e0b', '#0284c7', '#ef4444', '#10b981', '#ec4899']
};

export const FestivalAnimationsOverlay: React.FC<Props> = ({
  festivalId,
  active,
  contained = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrame = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const parent = canvas.parentElement;
      width = contained && parent ? parent.clientWidth : window.innerWidth;
      height = contained && parent ? parent.clientHeight : window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const isMobile = width < 768;
    const palette = FESTIVAL_COLORS[festivalId] || FESTIVAL_COLORS.diwali;

    const getParticleKind = (): Particle['kind'] => {
      switch (festivalId) {
        case 'diwali':
          return 'spark';
        case 'chhath-puja':
        case 'dussehra':
        case 'raksha-bandhan':
        case 'durga-puja':
          return 'petal';
        case 'holi':
          return 'gulal';
        case 'christmas':
          return 'snow';
        case 'eid':
          return 'star';
        case 'new-year':
          return 'confetti';
        case 'makar-sankranti':
          return 'kite';
        default:
          return 'spark';
      }
    };

    const kind = getParticleKind();
    const count = contained ? 14 : isMobile ? 16 : 26;

    const spawnParticle = (randomY = false): Particle => {
      const color = palette[Math.floor(Math.random() * palette.length)];
      const baseSize =
        kind === 'gulal'
          ? 6 + Math.random() * 10
          : kind === 'kite'
          ? 9 + Math.random() * 7
          : kind === 'petal'
          ? 5 + Math.random() * 5
          : kind === 'confetti'
          ? 5 + Math.random() * 5
          : kind === 'snow'
          ? 2.5 + Math.random() * 4
          : 2.2 + Math.random() * 3.5;

      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -20 - Math.random() * 40,
        vx:
          kind === 'kite'
            ? 0.4 + Math.random() * 0.6
            : (Math.random() - 0.5) * (kind === 'gulal' ? 0.65 : 0.45),
        vy:
          kind === 'spark' || kind === 'star'
            ? -(0.35 + Math.random() * 0.5)
            : kind === 'kite'
            ? -(0.2 + Math.random() * 0.35)
            : 0.45 + Math.random() * 0.75,
        size: baseSize,
        alpha:
          kind === 'gulal'
            ? 0.25 + Math.random() * 0.32
            : 0.45 + Math.random() * 0.45,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.03,
        color,
        phase: Math.random() * Math.PI * 2,
        kind
      };
    };

    const particles: Particle[] = Array.from({ length: count }, () => spawnParticle(true));
    if (kind === 'spark' || kind === 'star' || kind === 'kite') {
      particles.forEach((p) => {
        p.y = Math.random() * height;
      });
    }

    const fireworks: FireworkSpark[] = [];
    let lastBurstAt = 0;

    const triggerBurst = (bx: number, by: number) => {
      const burstColors =
        festivalId === 'holi'
          ? palette
          : ['#fbbf24', '#fde68a', '#fb923c', '#f43f5e', '#38bdf8'];
      const n = isMobile ? 12 : 18;
      for (let i = 0; i < n; i++) {
        const angle = (Math.PI * 2 * i) / n + Math.random() * 0.25;
        const speed = 0.8 + Math.random() * 2.1;
        fireworks.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 45 + Math.random() * 25,
          color: burstColors[i % burstColors.length],
          size: festivalId === 'holi' ? 3.5 + Math.random() * 3.5 : 1.8 + Math.random() * 1.8
        });
      }
    };

    const drawTopGarland = (timeSec: number) => {
      if (festivalId === 'diwali' || festivalId === 'durga-puja' || festivalId === 'new-year') {
        const spacing = isMobile ? 48 : 64;
        const bulbs = Math.ceil(width / spacing) + 1;
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i < bulbs; i++) {
          const x = i * spacing;
          const y = 6 + Math.sin(i * 0.9) * 3;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        for (let i = 0; i < bulbs; i++) {
          const x = i * spacing;
          const y = 8 + Math.sin(i * 0.9) * 3;
          const glow = 0.45 + 0.45 * Math.sin(timeSec * 3.2 + i * 1.1);
          const bulbColor = palette[i % palette.length];
          ctx.globalAlpha = glow;
          ctx.fillStyle = bulbColor;
          ctx.beginPath();
          ctx.arc(x, y, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (festivalId === 'dussehra') {
        // Subtle marigold toran arcs across very top edge
        const step = isMobile ? 42 : 56;
        const cnt = Math.ceil(width / step) + 1;
        ctx.save();
        ctx.globalAlpha = 0.55;
        for (let i = 0; i < cnt; i++) {
          const x = i * step;
          ctx.fillStyle = i % 2 === 0 ? '#f59e0b' : '#ea580c';
          ctx.beginPath();
          ctx.arc(x, 6, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#15803d';
          ctx.beginPath();
          ctx.ellipse(x + step * 0.5, 4, 4, 2, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    const drawAmbientFestivalMotifs = (timeSec: number) => {
      if (festivalId === 'diwali') {
        // Two subtle glowing diyas in bottom corners
        const spots = [34, width - 34];
        for (const dx of spots) {
          if (dx < 20 || dx > width - 20) continue;
          const dy = height - 24;
          const flicker = 0.85 + 0.15 * Math.sin(timeSec * 7 + dx);
          ctx.save();
          // Aura
          const grad = ctx.createRadialGradient(dx, dy - 8, 2, dx, dy - 8, 26);
          grad.addColorStop(0, `rgba(251, 191, 36, ${0.42 * flicker})`);
          grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(dx, dy - 8, 26, 0, Math.PI * 2);
          ctx.fill();
          // Diya bowl
          ctx.fillStyle = '#9a3412';
          ctx.beginPath();
          ctx.ellipse(dx, dy, 12, 5, 0, 0, Math.PI);
          ctx.fill();
          // Flame
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.ellipse(dx, dy - 7, 3 * flicker, 6 * flicker, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (festivalId === 'chhath-puja') {
        // Gentle golden sun halo at top right + subtle bottom water ripple shimmer
        const sx = width - 58;
        const sy = 56;
        ctx.save();
        const sunGrad = ctx.createRadialGradient(sx, sy, 4, sx, sy, 42);
        sunGrad.addColorStop(0, 'rgba(251, 146, 60, 0.36)');
        sunGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.16)');
        sunGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = sunGrad;
        ctx.beginPath();
        ctx.arc(sx, sy, 42, 0, Math.PI * 2);
        ctx.fill();

        // Subtle bottom river shimmer lines
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.lineWidth = 1.4;
        for (let r = 0; r < 2; r++) {
          const yBase = height - 14 - r * 8;
          ctx.beginPath();
          for (let x = 0; x <= width; x += 28) {
            const wy = yBase + Math.sin(x * 0.025 + timeSec * 1.8 + r) * 2.5;
            if (x === 0) ctx.moveTo(x, wy);
            else ctx.lineTo(x, wy);
          }
          ctx.stroke();
        }
        ctx.restore();
      } else if (festivalId === 'eid') {
        // Subtle crescent moon & shimmer top right
        const cx = width - 52;
        const cy = 54;
        ctx.save();
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(cx, cy, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(cx + 5, cy - 3, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min(2.2, (now - lastTime) / 16.667);
      lastTime = now;
      const timeSec = now / 1000;

      ctx.clearRect(0, 0, width, height);

      drawTopGarland(timeSec);
      drawAmbientFestivalMotifs(timeSec);

      // Gentle occasional bursts for Diwali / New Year / Holi
      if (
        (festivalId === 'diwali' || festivalId === 'new-year' || festivalId === 'holi') &&
        now - lastBurstAt > (contained ? 2600 : 3400)
      ) {
        lastBurstAt = now;
        triggerBurst(width * (0.18 + Math.random() * 0.64), height * (0.16 + Math.random() * 0.36));
      }

      // Update & Draw Particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += 0.03 * dt;
        p.x += (p.vx + Math.sin(p.phase) * 0.25) * dt;
        p.y += p.vy * dt;
        p.rotation += p.vRot * dt;

        // Wrap particles
        if (p.vy > 0 && p.y > height + 24) {
          particles[i] = spawnParticle(false);
          continue;
        }
        if (p.vy < 0 && p.y < -24) {
          const fresh = spawnParticle(false);
          fresh.y = height + 16;
          particles[i] = fresh;
          continue;
        }
        if (p.x < -30) p.x = width + 20;
        if (p.x > width + 30) p.x = -20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (p.kind === 'petal') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'gulal') {
          const g = ctx.createRadialGradient(0, 0, 1, 0, 0, p.size);
          g.addColorStop(0, p.color);
          g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'snow') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.75, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'confetti') {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
        } else if (p.kind === 'kite') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.72, 0);
          ctx.lineTo(0, p.size);
          ctx.lineTo(-p.size * 0.72, 0);
          ctx.closePath();
          ctx.fill();
        } else if (p.kind === 'star') {
          const twinkle = 0.5 + 0.5 * Math.sin(timeSec * 3 + p.phase);
          ctx.globalAlpha = p.alpha * twinkle;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.75, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Warm rising spark
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.7, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      // Update & Draw Firework/Gulal Bursts
      for (let j = fireworks.length - 1; j >= 0; j--) {
        const fw = fireworks[j];
        fw.life += dt;
        if (fw.life >= fw.maxLife) {
          fireworks.splice(j, 1);
          continue;
        }
        fw.x += fw.vx * dt;
        fw.y += fw.vy * dt;
        fw.vy += 0.015 * dt;
        const progress = fw.life / fw.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(0, (1 - progress) * 0.75);
        ctx.fillStyle = fw.color;
        ctx.beginPath();
        ctx.arc(fw.x, fw.y, fw.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animFrame = window.requestAnimationFrame(render);
    };

    animFrame = window.requestAnimationFrame(render);
    window.addEventListener('resize', resize);

    return () => {
      window.cancelAnimationFrame(animFrame);
      window.removeEventListener('resize', resize);
    };
  }, [festivalId, active, contained]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`${
        contained ? 'absolute inset-0 z-20' : 'fixed inset-0 z-30'
      } w-full h-full pointer-events-none select-none`}
    />
  );
};
