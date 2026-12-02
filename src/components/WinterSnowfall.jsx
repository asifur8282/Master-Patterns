import React, { useEffect, useRef, useState } from 'react';

function createSnowSprites() {
  // Sprite 0: Detailed 6-pointed ice crystal
  const crystalCanvas = document.createElement('canvas');
  crystalCanvas.width = 48;
  crystalCanvas.height = 48;
  const cCtx = crystalCanvas.getContext('2d');
  cCtx.translate(24, 24);
  cCtx.strokeStyle = 'rgba(240, 249, 255, 0.95)';
  cCtx.lineWidth = 2.2;
  cCtx.lineCap = 'round';
  cCtx.shadowColor = 'rgba(125, 211, 252, 0.85)';
  cCtx.shadowBlur = 6;
  for (let i = 0; i < 6; i++) {
    cCtx.save();
    cCtx.rotate((i * Math.PI) / 3);
    cCtx.beginPath();
    cCtx.moveTo(0, 0);
    cCtx.lineTo(0, -16);
    cCtx.moveTo(0, -8);
    cCtx.lineTo(-4.5, -12.5);
    cCtx.moveTo(0, -8);
    cCtx.lineTo(4.5, -12.5);
    cCtx.stroke();
    cCtx.restore();
  }

  // Sprite 1: Delicate 6-pointed frost star
  const starCanvas = document.createElement('canvas');
  starCanvas.width = 32;
  starCanvas.height = 32;
  const sCtx = starCanvas.getContext('2d');
  sCtx.translate(16, 16);
  sCtx.strokeStyle = 'rgba(224, 242, 254, 0.92)';
  sCtx.lineWidth = 1.8;
  sCtx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    sCtx.save();
    sCtx.rotate((i * Math.PI) / 3);
    sCtx.beginPath();
    sCtx.moveTo(0, -10);
    sCtx.lineTo(0, 10);
    sCtx.stroke();
    sCtx.restore();
  }

  // Sprite 2: Soft glowing snow bokeh orb
  const orbCanvas = document.createElement('canvas');
  orbCanvas.width = 24;
  orbCanvas.height = 24;
  const oCtx = orbCanvas.getContext('2d');
  const grad = oCtx.createRadialGradient(12, 12, 1, 12, 12, 10);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  grad.addColorStop(0.45, 'rgba(224, 242, 254, 0.55)');
  grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
  oCtx.fillStyle = grad;
  oCtx.beginPath();
  oCtx.arc(12, 12, 10, 0, Math.PI * 2);
  oCtx.fill();

  return [crystalCanvas, starCanvas, orbCanvas];
}

function createFlake(w, h, randomY = true) {
  const depth = Math.random(); // 0 = far/small, 1 = close/large
  const spriteIdx = depth > 0.68 ? 0 : depth > 0.35 ? 1 : 2;
  return {
    x: Math.random() * w,
    y: randomY ? Math.random() * h : -30 - Math.random() * 40,
    size: 7 + depth * 17,
    vy: 28 + depth * 58,
    swayAmp: 12 + depth * 22,
    swayFreq: 0.6 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    rotation: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * (spriteIdx === 2 ? 0 : 1.1),
    alpha: 0.32 + depth * 0.52,
    spriteIdx
  };
}

export function WinterSnowfall({ active }) {
  const [shouldRender, setShouldRender] = useState(active);
  const [isVisible, setIsVisible] = useState(active);
  const canvasRef = useRef(null);

  useEffect(() => {
    let fadeOutTimer = null;
    let enterRaf = null;

    if (active) {
      setShouldRender(true);
      enterRaf = requestAnimationFrame(() => {
        setIsVisible(true);
      });
    } else {
      setIsVisible(false);
      fadeOutTimer = setTimeout(() => {
        setShouldRender(false);
      }, 450);
    }

    return () => {
      if (enterRaf) cancelAnimationFrame(enterRaf);
      if (fadeOutTimer) clearTimeout(fadeOutTimer);
    };
  }, [active]);

  useEffect(() => {
    if (!shouldRender) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sprites = createSnowSprites();
    const flakes = [];
    let mouseWind = 0;
    let lastTick = performance.now();
    let rafId = null;

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = w < 640 ? 36 : 70;
      if (flakes.length < targetCount) {
        for (let i = flakes.length; i < targetCount; i++) {
          flakes.push(createFlake(w, h, true));
        }
      } else if (flakes.length > targetCount) {
        flakes.length = targetCount;
      }
    };

    const handlePointerMove = (e) => {
      const x = e.touches && e.touches.length ? e.touches[0].clientX : e.clientX;
      if (typeof x === 'number') {
        mouseWind = ((x / Math.max(window.innerWidth, 1)) - 0.5) * 45;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        lastTick = performance.now();
      }
    };

    const tick = (now) => {
      if (document.visibilityState === 'hidden') {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min((now - lastTick) / 1000, 0.05);
      lastTick = now;

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const timeSec = now * 0.001;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * dt;
        const swayX = Math.sin(timeSec * f.swayFreq + f.phase) * f.swayAmp;
        f.x += (mouseWind * (f.size / 24) + swayX * 0.45) * dt;
        f.rotation += f.vRot * dt;

        if (f.y > h + 30) {
          f.y = -30;
          f.x = Math.random() * w;
        }
        if (f.x > w + 30) f.x = -30;
        if (f.x < -30) f.x = w + 30;

        const sprite = sprites[f.spriteIdx];
        ctx.save();
        ctx.globalAlpha = f.alpha;
        ctx.translate(f.x, f.y);
        if (f.spriteIdx !== 2) {
          ctx.rotate(f.rotation);
        }
        ctx.drawImage(sprite, -f.size / 2, -f.size / 2, f.size, f.size);
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    syncSize();
    window.addEventListener('resize', syncSize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncSize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [shouldRender]);

  if (!shouldRender) return null;

  return (
    <canvas
      id="winterSnowCanvas"
      ref={canvasRef}
      aria-hidden="true"
      className={`winter-snow-canvas ${isVisible ? 'visible' : ''}`}
    />
  );
}
