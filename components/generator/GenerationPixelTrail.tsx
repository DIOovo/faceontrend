"use client";

import { useEffect, useRef } from "react";
import { GENERATION_PIXEL_SHAPES } from "./generationPixelShapes";

const CELL_SIZE = 8;
const PIXEL_SIZE = 4;
const SHAPE_PIXEL_SIZE = 6;
const TRAIL_LIFETIME = 900;
const FRAME_INTERVAL = 1000 / 30;
const WAVELETS = [[0, 0.31], [0.46, 0.69]] as const;
const FIRST_SHAPE_AT = 350;
const SHAPE_LIFETIME = 2350;

type Cell = { column: number; row: number };
type Shape = Cell & {
  index: number;
  flipped: boolean;
  birth: number;
};

function smoothstep(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

export function GenerationPixelTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const trail = new Map<number, number>();
    const ink = getComputedStyle(canvas).getPropertyValue("--pixel-trail-ink").trim();
    let columns = 0;
    let rows = 0;
    let width = 0;
    let height = 0;
    let offsetX = 0;
    let offsetY = 0;
    let previous: Cell | null = null;
    let visible = false;
    let frame: number | null = null;
    let lastFrame = 0;
    let elapsed = 0;
    let shape: Shape | null = null;
    let lastShape = -1;
    let nextShapeAt = FIRST_SHAPE_AT;

    function pixel(column: number, row: number, opacity: number, size = PIXEL_SIZE) {
      if (column < 0 || column >= columns || row < 0 || row >= rows || !context) return;
      const inset = (CELL_SIZE - size) / 2;
      const x = offsetX + column * CELL_SIZE + inset;
      const y = offsetY + row * CELL_SIZE + inset;
      context.globalAlpha = opacity;
      context.beginPath();
      if (typeof context.roundRect === "function") {
        context.roundRect(x, y, size, size, 1);
      } else {
        context.rect(x, y, size, size);
      }
      context.fill();
    }

    function placeShape() {
      const { length } = GENERATION_PIXEL_SHAPES;
      const index = lastShape < 0
        ? Math.floor(Math.random() * length)
        : (lastShape + 1 + Math.floor(Math.random() * (length - 1))) % length;
      const mask = GENERATION_PIXEL_SHAPES[index];
      if (columns < mask[0].length + 4 || rows < mask.length + 2) return;

      lastShape = index;
      shape = {
        index,
        column: 2 + Math.floor(Math.random() * (columns - mask[0].length - 3)),
        row: 1 + Math.floor(Math.random() * (rows - mask.length - 1)),
        flipped: Math.random() < 0.5,
        birth: elapsed,
      };
      nextShapeAt = elapsed + SHAPE_LIFETIME + 550 + Math.random() * 1250;
    }

    function paintShape() {
      if (motion.matches) return;
      if (shape && elapsed - shape.birth >= SHAPE_LIFETIME) shape = null;
      if (!shape && elapsed >= nextShapeAt) placeShape();
      if (!shape) return;

      const { index, column, row, flipped, birth } = shape;
      const age = elapsed - birth;
      const fadeOut = smoothstep((SHAPE_LIFETIME - age) / 750);
      const mask = GENERATION_PIXEL_SHAPES[index];
      for (let y = 0; y < mask.length; y++) {
        for (let x = 0; x < mask[y].length; x++) {
          if (mask[y][x] !== "#") continue;
          const delay = ((x * 5 + y * 7) % 11) * 17;
          const fadeIn = smoothstep((age - delay) / 420);
          const opacity = (0.32 + ((x * 3 + y * 5) % 8) * 0.026) * fadeIn * fadeOut;
          if (opacity > 0) {
            const flipX = flipped ? mask[y].length - 1 - x : x;
            pixel(column + flipX, row + y, opacity, SHAPE_PIXEL_SIZE);
          }
        }
      }
    }

    function paint(now: number) {
      if (!context) return;
      context.clearRect(0, 0, width, height);
      context.fillStyle = ink;
      const distance = elapsed / 74;

      // Slow, faint wavelets continue while the user waits for a result.
      for (let column = 0; column < columns; column += 1) {
        if (column % 4 === 0) {
          const shimmer = Math.sin(elapsed / 780 + column * 0.87) * 0.027;
          pixel(column, (column * 13 + 3) % rows, 0.06 + shimmer);
        }

        for (const [phase, lane] of WAVELETS) {
          const span = columns + 16;
          const head = (distance + span * phase + columns * 0.4) % span;
          const age = head - column;
          if (age < 0 || age >= 18) continue;
          const wave = Math.sin(column * 0.17 + phase * 8) * 0.21;
          const row = Math.round((lane + wave) * (rows - 1));
          const strength = 1 - age / 18;
          pixel(column, row, strength * 0.27);
          if (column % 4 === 1) pixel(column, row + 1, strength * 0.09);
        }
      }

      paintShape();

      for (const [index, timestamp] of trail) {
        const strength = 1 - (now - timestamp) / TRAIL_LIFETIME;
        if (strength <= 0) {
          trail.delete(index);
          continue;
        }
        pixel(index % columns, Math.floor(index / columns), strength ** 2 * 0.86);
      }
    }

    function canAnimate() {
      return visible && !document.hidden && !motion.matches;
    }

    function tick(now: number) {
      frame = null;
      if (!canAnimate()) {
        syncPlayback();
        return;
      }
      if (!lastFrame || now - lastFrame >= FRAME_INTERVAL) {
        elapsed += lastFrame ? Math.min(now - lastFrame, 80) : 0;
        lastFrame = now;
        paint(now);
      }
      frame = requestAnimationFrame(tick);
    }

    function syncPlayback() {
      if (canAnimate()) {
        if (frame === null) frame = requestAnimationFrame(tick);
        return;
      }
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      lastFrame = 0;
      trail.clear();
      previous = null;
      if (motion.matches) {
        elapsed = 0;
        shape = null;
        nextShapeAt = FIRST_SHAPE_AT;
        paint(performance.now());
      }
    }

    function resize() {
      if (!canvas || !context) return;
      const nextWidth = canvas.clientWidth;
      const nextHeight = canvas.clientHeight;
      if (nextWidth === 0 || nextHeight === 0) return;
      width = nextWidth;
      height = nextHeight;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      columns = Math.max(1, Math.floor(width / CELL_SIZE));
      rows = Math.max(1, Math.floor(height / CELL_SIZE));
      offsetX = (width - columns * CELL_SIZE) / 2;
      offsetY = (height - rows * CELL_SIZE) / 2;
      shape = null;
      nextShapeAt = elapsed + FIRST_SHAPE_AT;
      trail.clear();
      previous = null;
      paint(performance.now());
    }

    function addPoint(clientX: number, clientY: number) {
      if (!canvas || !canAnimate() || columns === 0 || rows === 0) return;
      const bounds = canvas.getBoundingClientRect();
      const x = clientX - bounds.left - canvas.clientLeft;
      const y = clientY - bounds.top - canvas.clientTop;
      if (x < 0 || x >= width || y < 0 || y >= height) {
        previous = null;
        return;
      }
      const to: Cell = {
        column: Math.max(0, Math.min(columns - 1, Math.floor((x - offsetX) / CELL_SIZE))),
        row: Math.max(0, Math.min(rows - 1, Math.floor((y - offsetY) / CELL_SIZE))),
      };
      const from = previous ?? to;
      const steps = Math.max(1, Math.abs(to.column - from.column), Math.abs(to.row - from.row));
      const now = performance.now();
      for (let i = 0; i <= steps; i++) {
        const column = Math.round(from.column + (to.column - from.column) * i / steps);
        const row = Math.round(from.row + (to.row - from.row) * i / steps);
        trail.set(row * columns + column, now);
      }
      previous = to;
    }

    function onPointer(event: PointerEvent) {
      if (event.pointerType !== "touch") addPoint(event.clientX, event.clientY);
    }

    function stopTrace() {
      previous = null;
    }

    function onTouch(event: TouchEvent) {
      if (event.touches.length !== 1) {
        stopTrace();
        return;
      }
      const touch = event.touches[0];
      addPoint(touch.clientX, touch.clientY);
    }

    const size = new ResizeObserver(resize);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    resize();
    size.observe(canvas);
    visibility.observe(canvas);
    document.addEventListener("visibilitychange", syncPlayback);
    motion.addEventListener("change", syncPlayback);
    canvas.addEventListener("pointermove", onPointer);
    canvas.addEventListener("pointerleave", stopTrace);
    canvas.addEventListener("touchstart", onTouch, { passive: true });
    canvas.addEventListener("touchmove", onTouch, { passive: true });
    canvas.addEventListener("touchend", stopTrace);
    canvas.addEventListener("touchcancel", stopTrace);

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      size.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      motion.removeEventListener("change", syncPlayback);
      canvas.removeEventListener("pointermove", onPointer);
      canvas.removeEventListener("pointerleave", stopTrace);
      canvas.removeEventListener("touchstart", onTouch);
      canvas.removeEventListener("touchmove", onTouch);
      canvas.removeEventListener("touchend", stopTrace);
      canvas.removeEventListener("touchcancel", stopTrace);
    };
  }, []);

  return <canvas ref={canvasRef} className="generation-pixel-trail" data-generation-pixel-trail aria-hidden="true" />;
}
