import React, { useEffect, useRef } from 'react';
import type { CrossGameState, HopDirection, MovingObstacle } from '../types/game.ts';

export const CANVAS_WIDTH = 540;
export const CANVAS_HEIGHT = 672; // 12 rows * 56px

interface CrossCanvasBoardProps {
  gameState: CrossGameState;
  onHop: (dir: HopDirection) => void;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawLog(ctx: CanvasRenderingContext2D, _log: MovingObstacle, dir: 1 | -1, xPx: number, yPx: number, wPx: number, rowH: number) {
  const logH = rowH * 0.66;
  const topY = yPx + (rowH - logH) / 2;

  // Drop shadow on water
  ctx.fillStyle = 'rgba(7, 89, 133, 0.35)';
  drawRoundedRect(ctx, xPx + 2, topY + 5, wPx, logH, logH / 2);
  ctx.fill();

  // Main bark cylinder
  ctx.fillStyle = '#B45309';
  drawRoundedRect(ctx, xPx, topY, wPx, logH, logH / 2);
  ctx.fill();

  // Top wood highlight stripe
  ctx.fillStyle = '#D97706';
  drawRoundedRect(ctx, xPx + 6, topY + 3, Math.max(10, wPx - 12), logH * 0.42, 6);
  ctx.fill();

  // Cut wood end ring facing direction of travel
  const endCx = dir > 0 ? xPx + wPx - logH * 0.48 : xPx + logH * 0.48;
  const endCy = topY + logH / 2;
  ctx.fillStyle = '#FDE68A';
  ctx.beginPath();
  ctx.arc(endCx, endCy, logH * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(endCx, endCy, logH * 0.22, 0, Math.PI * 2);
  ctx.stroke();

  // Outer outline
  ctx.strokeStyle = '#451A03';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, xPx, topY, wPx, logH, logH / 2);
  ctx.stroke();
}

function drawVehicle(ctx: CanvasRenderingContext2D, veh: MovingObstacle, dir: 1 | -1, xPx: number, yPx: number, wPx: number, rowH: number) {
  const carH = rowH * 0.66;
  const topY = yPx + (rowH - carH) / 2;

  // Asphalt shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  drawRoundedRect(ctx, xPx + 2, topY + 5, wPx, carH, 10);
  ctx.fill();

  // Wheels
  ctx.fillStyle = '#18181B';
  ctx.fillRect(xPx + 8, topY - 3, 14, 5);
  ctx.fillRect(xPx + wPx - 22, topY - 3, 14, 5);
  ctx.fillRect(xPx + 8, topY + carH - 2, 14, 5);
  ctx.fillRect(xPx + wPx - 22, topY + carH - 2, 14, 5);

  // Vehicle body
  ctx.fillStyle = veh.color;
  drawRoundedRect(ctx, xPx, topY, wPx, carH, 10);
  ctx.fill();

  // Cabin roof & windshield
  const roofW = wPx * 0.56;
  const roofX = dir > 0 ? xPx + wPx * 0.24 : xPx + wPx * 0.2;
  ctx.fillStyle = veh.accentColor;
  drawRoundedRect(ctx, roofX, topY + 5, roofW, carH - 10, 6);
  ctx.fill();

  // Front windshield strip
  ctx.fillStyle = '#1E293B';
  const glassX = dir > 0 ? roofX + roofW - 10 : roofX + 3;
  ctx.fillRect(glassX, topY + 7, 7, carH - 14);

  // Warm glowing headlights
  ctx.fillStyle = '#FEF08A';
  const headX = dir > 0 ? xPx + wPx - 5 : xPx + 1;
  ctx.fillRect(headX, topY + 6, 4, 7);
  ctx.fillRect(headX, topY + carH - 13, 4, 7);

  ctx.strokeStyle = '#23292D';
  ctx.lineWidth = 2.2;
  drawRoundedRect(ctx, xPx, topY, wPx, carH, 10);
  ctx.stroke();
}

function drawYellowHedges(ctx: CanvasRenderingContext2D, colW: number, canvasH: number) {
  // Golden leafy bushes along left and right edges (like screenshot)
  ctx.fillStyle = '#EAB308';
  for (let y = 14; y < canvasH; y += 26) {
    // Left bush cluster
    ctx.beginPath();
    ctx.arc(colW * 0.35, y, 22, 0, Math.PI * 2);
    ctx.fill();
    // Right bush cluster
    ctx.beginPath();
    ctx.arc(CANVAS_WIDTH - colW * 0.35, y, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#FACC15';
  for (let y = 6; y < canvasH; y += 26) {
    ctx.beginPath();
    ctx.arc(colW * 0.22, y, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(CANVAS_WIDTH - colW * 0.22, y, 17, 0, Math.PI * 2);
    ctx.fill();
  }
}

export const CrossCanvasBoard: React.FC<CrossCanvasBoardProps> = ({ gameState, onHop }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const totalRows = gameState.lanes.length;
    const colW = CANVAS_WIDTH / gameState.cols;
    const rowH = CANVAS_HEIGHT / totalRows;
    const timeSec = gameState.elapsedSeconds;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw rows from bottom (row 0) to top (row 11)
    for (const lane of gameState.lanes) {
      const yPx = CANVAS_HEIGHT - (lane.row + 1) * rowH;

      if (lane.type === 'safe') {
        if (lane.row === 0) {
          ctx.fillStyle = '#C80E67';
          ctx.fillRect(0, yPx, CANVAS_WIDTH, rowH);
        } else {
          // Checkered bright patio strip
          for (let c = 0; c < gameState.cols; c++) {
            const xPx = c * colW;
            const halfH = rowH / 2;
            const halfW = colW / 2;
            ctx.fillStyle = (c + lane.row) % 2 === 0 ? '#FCE7F3' : '#F9A8D4';
            ctx.fillRect(xPx, yPx, halfW, halfH);
            ctx.fillRect(xPx + halfW, yPx + halfH, halfW, halfH);
            ctx.fillStyle = (c + lane.row) % 2 === 0 ? '#F9A8D4' : '#FCE7F3';
            ctx.fillRect(xPx + halfW, yPx, halfW, halfH);
            ctx.fillRect(xPx, yPx + halfH, halfW, halfH);
          }
        }
      } else if (lane.type === 'goal') {
        // Golden Finish Meadow Strip
        for (let c = 0; c < gameState.cols; c++) {
          ctx.fillStyle = c % 2 === 0 ? '#8FC975' : '#A7F3A0';
          ctx.fillRect(c * colW, yPx, colW, rowH);
        }
        ctx.fillStyle = '#14532D';
        ctx.font = '800 15px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('★ GOAL', colW * 2.1, yPx + rowH * 0.76);
        ctx.fillText('GOAL ★', CANVAS_WIDTH - colW * 2.1, yPx + rowH * 0.76);
      } else if (lane.type === 'river') {
        ctx.fillStyle = '#0EA5E9';
        ctx.fillRect(0, yPx, CANVAS_WIDTH, rowH);

        // Animated water ripple lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 2.5;
        const shift = ((timeSec * 24 * lane.dir) % 60 + 60) % 60;
        for (let rx = shift - 60; rx < CANVAS_WIDTH + 60; rx += 60) {
          ctx.beginPath();
          ctx.moveTo(rx, yPx + rowH * 0.3);
          ctx.quadraticCurveTo(rx + 14, yPx + rowH * 0.45, rx + 28, yPx + rowH * 0.3);
          ctx.stroke();
        }

        // Draw floating wooden logs
        for (const log of lane.items) {
          drawLog(ctx, log, lane.dir, log.x * colW, yPx, log.width * colW, rowH);
        }
      } else if (lane.type === 'road') {
        ctx.fillStyle = '#6D0849';
        ctx.fillRect(0, yPx, CANVAS_WIDTH, rowH);

        // Dashed lane divider
        ctx.fillStyle = 'rgba(249, 168, 212, 0.72)';
        for (let dx = 18; dx < CANVAS_WIDTH; dx += 48) {
          ctx.fillRect(dx, yPx + rowH / 2 - 2.5, 26, 5);
        }

        for (const veh of lane.items) {
          drawVehicle(ctx, veh, lane.dir, veh.x * colW, yPx, veh.width * colW, rowH);
        }
      }
    }

    // Target next-tile outline indicator ahead of mascot (as in screenshot)
    const nextRow = Math.min(totalRows - 1, Math.round(gameState.playerRow) + 1);
    if (nextRow > Math.round(gameState.playerRow)) {
      const hintX = Math.round(gameState.playerX) * colW + 4;
      const hintY = CANVAS_HEIGHT - (nextRow + 1) * rowH + 4;
      ctx.strokeStyle = 'rgba(35, 41, 45, 0.38)';
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, hintX, hintY, colW - 8, rowH - 8, 10);
      ctx.stroke();
    }

    // Draw effects (water splash rings / sparkles)
    for (const fx of gameState.effects) {
      const fxX = (fx.x + 0.5) * colW;
      const fxY = CANVAS_HEIGHT - (fx.row + 0.5) * rowH;
      const radius = (1 - fx.ttl) * 28 + 10;
      ctx.strokeStyle = fx.kind === 'sparkle' ? '#F4B840' : '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(fxX, fxY, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Fluffy golden bush borders on left and right
    drawYellowHedges(ctx, colW, CANVAS_HEIGHT);

    // Draw Cute Hopping Blue Mascot
    const centerX = (gameState.playerX + 0.5) * colW;
    const baseY = CANVAS_HEIGHT - (gameState.playerRow + 0.45) * rowH;
    const hopArc =
      gameState.hopProgress < 1 ? Math.sin(gameState.hopProgress * Math.PI) * 16 : 0;
    const drawY = baseY - hopArc;

    const blinkFlicker =
      gameState.invulnerableTimer > 0 && Math.floor(gameState.invulnerableTimer * 12) % 2 === 0;
    ctx.save();
    if (blinkFlicker) ctx.globalAlpha = 0.55;

    // Ground drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    const shadowScale = Math.max(0.65, 1 - hopArc / 32);
    ctx.beginPath();
    ctx.ellipse(centerX, baseY + 13, 18 * shadowScale, 7 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mascot rounded teardrop body with tiny ears
    ctx.fillStyle = '#0EA5E9';
    ctx.beginPath();
    ctx.moveTo(centerX - 18, drawY + 6);
    ctx.bezierCurveTo(centerX - 19, drawY - 11, centerX - 11, drawY - 21, centerX - 4, drawY - 25);
    ctx.quadraticCurveTo(centerX, drawY - 19, centerX + 4, drawY - 25);
    ctx.bezierCurveTo(centerX + 11, drawY - 21, centerX + 19, drawY - 11, centerX + 18, drawY + 6);
    ctx.quadraticCurveTo(centerX, drawY + 16, centerX - 18, drawY + 6);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#075985';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Top dome highlight
    ctx.fillStyle = '#7DD3FC';
    ctx.beginPath();
    ctx.ellipse(centerX - 6, drawY - 12, 5, 3, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Big expressive eyes (periodically blink gently)
    const isBlinking = timeSec % 3.4 > 3.25;
    if (isBlinking) {
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(centerX - 10, drawY - 3);
      ctx.lineTo(centerX - 3, drawY - 3);
      ctx.moveTo(centerX + 3, drawY - 3);
      ctx.lineTo(centerX + 10, drawY - 3);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(centerX - 6.5, drawY - 3, 5.8, 0, Math.PI * 2);
      ctx.arc(centerX + 6.5, drawY - 3, 5.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(centerX - 5.5, drawY - 3, 2.7, 0, Math.PI * 2);
      ctx.arc(centerX + 5.5, drawY - 3, 2.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gentle smile
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, drawY + 4.5, 4.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    ctx.restore();
  }, [gameState]);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const start = swipeStartRef.current;
    swipeStartRef.current = null;

    if (start) {
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (Math.hypot(dx, dy) > 24) {
        if (Math.abs(dx) > Math.abs(dy)) {
          onHop(dx > 0 ? 'right' : 'left');
        } else {
          onHop(dy < 0 ? 'up' : 'down');
        }
        return;
      }
    }

    // Single tap directional zones relative to character's canvas screen position
    const rect = canvas.getBoundingClientRect();
    const normX = ((e.clientX - rect.left) / rect.width) * gameState.cols;
    const normRowFromBottom =
      (1 - (e.clientY - rect.top) / rect.height) * gameState.lanes.length;

    const dxCols = normX - (gameState.playerX + 0.5);
    const dyRows = normRowFromBottom - (gameState.playerRow + 0.5);

    if (Math.abs(dxCols) > Math.abs(dyRows) && Math.abs(dxCols) > 0.65) {
      onHop(dxCols > 0 ? 'right' : 'left');
    } else if (dyRows < -0.65) {
      onHop('down');
    } else {
      onHop('up');
    }
  };

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      className="ctr-canvas"
      onPointerDown={handleCanvasPointerDown}
      onPointerUp={handleCanvasPointerUp}
      aria-label="Cross The Road game board. Tap ahead or use arrow keys to hop."
    />
  );
};
