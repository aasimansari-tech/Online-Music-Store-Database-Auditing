import { useEffect, useRef } from 'react';

interface AcousticCanvasProps {
  accentHex?: string;
}

/**
 * Ambient spatial acoustic wave field rendered on HTML5 Canvas.
 * Responds gently to pointer X position to evoke analog studio telemetry.
 */
export function AcousticCanvas({ accentHex = '#E5A93C' }: AcousticCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerXRef = useRef(0.5);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let t = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const onMouseMove = (e: MouseEvent) => {
      pointerXRef.current = e.clientX / Math.max(window.innerWidth, 1);
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    const draw = () => {
      const { width, height } = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, width, height);

      const waves = 4;
      const pointerBias = (pointerXRef.current - 0.5) * 1.4;

      for (let w = 0; w < waves; w++) {
        ctx.beginPath();
        const alpha = 0.06 + w * 0.025;
        ctx.strokeStyle =
          w === waves - 1
            ? `${accentHex}38`
            : `rgba(243, 239, 234, ${alpha.toFixed(3)})`;
        ctx.lineWidth = w === waves - 1 ? 1.4 : 1;

        const baseY = height * (0.42 + w * 0.11);
        const amp = 14 + w * 6;
        const freq = 0.0045 + w * 0.0016;

        for (let x = 0; x <= width; x += 8) {
          const envelope = Math.sin((x / width) * Math.PI);
          const y =
            baseY +
            Math.sin(x * freq + t * (0.8 + w * 0.18) + pointerBias) *
              amp *
              envelope +
            Math.cos(x * freq * 0.5 - t * 0.5) * (amp * 0.35) * envelope;

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      t += 0.015;
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [accentHex]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-80"
    />
  );
}
