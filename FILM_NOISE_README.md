# Film Noise Background 实现

本项目已集成了老电影风格的噪点背景效果。这个效果会在整个应用中提供持续的胶片噪点和闪烁效果，模拟老电影的质感。

## 📋 实现详情

### 创建的文件

1. **`/components/FilmNoise.tsx`** - 主要组件
   - 使用 Canvas API 生成真实的动态噪点
   - 支持响应式窗口大小
   - 使用 `requestAnimationFrame` 进行高效动画
   - 应用 `multiply` blend mode 以获得逼真的效果

2. **修改的文件**
   - `/app/layout.tsx` - 在根布局中引入 FilmNoise 组件

### 核心技术

- **Canvas 2D Context** - 生成像素级别的随机噪点
- **requestAnimationFrame** - 高效的动画循环（约 60fps）
- **CSS Mix Blend Mode** - `multiply` 模式模拟胶片叠加效果
- **React Hooks** - `useEffect` 和 `useRef` 管理 Canvas 生命周期

### 效果特性

| 特性 | 说明 |
|------|------|
| **噪点粒度** | 逐像素随机生成，模拟胶片颗粒 |
| **闪烁效果** | 每帧更新噪点数据，创建持续的闪烁感 |
| **性能** | 使用 Canvas 优化，requestAnimationFrame 节流 |
| **响应式** | 自动适应窗口大小变化 |
| **穿透性** | `pointer-events: none` 不影响页面交互 |
| **分层** | `z-index: 9999` 置于最上层 |

## 🎨 视觉参数

可在 `FilmNoise.tsx` 中调整以下参数：

### Alpha 值（透明度）
```typescript
data[i + 3] = 12; // Alpha 值，范围 0-255
                  // 12 ≈ 5% 不透明度
                  // 增大此值使噪点更明显
```

### Blend Mode
```jsx
mixBlendMode: "multiply"  // 混合模式选项：
                          // - multiply: 叠加（推荐）
                          // - screen: 亮化
                          // - overlay: 叠加加深
```

### 不透明度
```jsx
opacity: 0.6  // 整体不透明度，范围 0-1
              // 增大此值使整体噪点更明显
```

## 🚀 使用方式

该组件已自动集成到应用中，无需额外配置。效果会在所有页面上显示。

### 如果需要禁用效果

注释掉 `/app/layout.tsx` 中的这一行：

```tsx
<FilmNoise />
```

### 自定义效果强度

编辑 `FilmNoise.tsx` 中的 `canvas` 元素 style 属性：

```tsx
<canvas
  ref={canvasRef}
  className="fixed inset-0 pointer-events-none z-[9999]"
  style={{
    mixBlendMode: "multiply",
    opacity: 0.6,  // ← 调整此值（0-1，越大越明显）
  }}
/>
```

## 🔧 性能考虑

- **CPU 使用** - Canvas 持续绘制，但通过 requestAnimationFrame 优化
- **内存** - 使用单个 Canvas 元素，内存占用极小
- **GPU** - 复合操作在 GPU 中处理
- **移动设备** - 可通过降低更新频率进一步优化

### 优化建议

如果在低端设备上性能不佳，可以修改：

```typescript
// 修改这一行以降低更新频率
setInterval(drawNoise, 50); // 改为 100-200 毫秒
```

## 🎬 视觉效果对比

### 启用 FilmNoise
- ✅ 增加怀旧感和电影质感
- ✅ 为现代界面添加复古层次感
- ✅ 匹配 cinecasero.uy 的视觉风格

### 禁用 FilmNoise
- ✅ 页面看起来更清晰
- ✅ 减少 CPU 占用
- ✅ 某些用户可能更喜欢简洁风格

## 📝 代码结构

```
components/
└── FilmNoise.tsx          # 噪点组件（客户端）
    ├── useRef             # Canvas 引用
    ├── useEffect          # 生命周期管理
    └── requestAnimationFrame # 动画循环

app/
└── layout.tsx             # 根布局
    └── <FilmNoise />      # 顶层渲染
```

## 🔍 浏览器兼容性

| 浏览器 | 支持 | 备注 |
|------|------|------|
| Chrome | ✅ | 完全支持 |
| Firefox | ✅ | 完全支持 |
| Safari | ✅ | 完全支持 |
| Edge | ✅ | 完全支持 |
| IE 11 | ❌ | Canvas 不支持 |

## 🎓 实现原理

1. **初始化** - 创建固定尺寸的 Canvas，监听窗口 resize
2. **噪点生成** - 逐像素生成 0-255 的随机值
3. **帧更新** - requestAnimationFrame 循环调用，创建闪烁效果
4. **混合** - CSS `multiply` 模式将噪点与背景混合
5. **清理** - 卸载时移除事件监听和取消动画帧

## 💡 扩展想法

可以进一步改进的方向：

1. **Perlin 噪声** - 使用 Perlin 算法生成更自然的噪点
2. **条纹效果** - 添加水平扫描线效果
3. **颜色偏移** - 添加轻微的色彩变化
4. **闪烁强度动画** - 让噪点强度随时间变化
5. **选择性应用** - 仅在特定页面应用效果

---

**集成日期**: 2026-11-04  
**React 版本**: 19.3.0  
**Next.js 版本**: 16.4.1
