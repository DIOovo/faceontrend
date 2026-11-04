"use client";

import { useEffect, useRef } from "react";

/**
 * FilmNoise 组件
 * 生成老电影风格的动态噪点背景效果
 * 使用 Canvas 实现真实的胶片噪点和闪烁效果
 */
export function FilmNoise() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // 设置 canvas 尺寸
    const updateCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    updateCanvasSize();

    // 处理窗口大小变化
    const handleResize = () => {
      updateCanvasSize();
    };

    window.addEventListener("resize", handleResize);

    /**
     * 绘制噪点效果
     * 生成随机的灰度噪点，模拟胶片颗粒
     */
    const drawNoise = () => {
      const imageData = ctx.createImageData(canvas.width, canvas.height);
      const data = imageData.data;

      // 遍历每个像素
      for (let i = 0; i < data.length; i += 4) {
        // 生成随机噪点值 (0-255)
        // 使用不同的随机强度创建更自然的噪点分布
        const noise = Math.floor(Math.random() * 255);

        data[i] = noise; // R
        data[i + 1] = noise; // G
        data[i + 2] = noise; // B
        data[i + 3] = 12; // Alpha (透明度，12 = ~5% 不透明度)
      }

      ctx.putImageData(imageData, 0, 0);
    };

    // 动画循环：持续更新噪点以创建闪烁效果
    // 使用 requestAnimationFrame 以获得最佳性能
    let animationId: number;
    const animate = () => {
      // 每帧调用 drawNoise 以创建持续的闪烁效果
      // 约 60fps 的更新频率
      drawNoise();
      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[9999]"
      style={{
        mixBlendMode: "multiply",
        opacity: 0.6,
      }}
    />
  );
}
