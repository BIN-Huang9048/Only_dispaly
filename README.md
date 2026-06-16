# 锐鹰数视 RuiYing — 落地页设计文档

> Next.js 16 + Tailwind CSS v4 + shadcn/ui 打造的 SaaS 着陆页，面向「AI 智能数据可视化平台」产品定位。

## 目录

- [色彩体系](#色彩体系)
- [字体方案](#字体方案)
- [导航栏设计](#导航栏设计)
- [首屏 Hero 设计](#首屏-hero-设计)
- [动画系统](#动画系统)
- [Canvas 粒子与波形](#canvas-粒子与波形)
- [交互动效](#交互动效)
- [响应式策略](#响应式策略)
- [性能工程](#性能工程)
- [Lighthouse 审计报告](#lighthouse-审计报告)
- [项目结构](#项目结构)
- [启动与构建](#启动与构建)

---

## 色彩体系

### 设计决策：oklch 色彩空间 + 纯暗色主题

```css
/* 背景：深蓝黑 */
--background: oklch(0.06 0.008 260);   /* L=6% 近乎纯黑，带微弱蓝紫色调 */

/* 前景：暖白 */
--foreground: oklch(0.94 0.005 90);    /* L=94% 高亮度白 */

/* 层级区分：通过三个 L 值梯度 */
--muted:       oklch(0.12 0.008 260);  /* L=12% — 次级容器背景 */
--secondary:   oklch(0.12 0.008 260);  /* 同上，语义复用 */
--accent:      oklch(0.14 0.01 260);   /* L=14% — hover 高亮 */
```

**为什么选 oklch？** 相比 RGB/HSL，oklch 在暗色调区域的感知均匀性更好 — 相同的数值步进对应相同的肉眼明暗变化，避免暗色主题下的「死黑」或「灰阶跳跃」问题。

### 色相一致性

所有颜色共享同一色相角 `260°`（蓝紫区间），仅通过 `chroma`（0.008→0.015）和 `lightness`（0.06→0.94）做明暗层次。唯一例外是 `--destructive: oklch(0.577 0.245 27.325)`，通过高 chroma + 红色相角 `27°` 制造视觉警示。

### CSS 自定义属性双通道交付

- **构建时**：`globals.css` 中完整定义，供 Tailwind `@theme` 桥接
- **运行时首屏**：`layout.tsx` 的 `<head>` 中内联压缩版 `:root` 变量，消除样式阻塞请求

---

## 字体方案

三类字体的职责分离：

| 字体 | 用途 | CSS 变量 |
|------|------|---------|
| **Instrument Serif** | 大标题（Hero / Section Heading）128px 超大字重 | `--font-display` |
| **Instrument Sans** | 正文、导航、按钮、标签 | `--font-sans` |
| **JetBrains Mono** | 数据、代码、分类标签、副标题点缀 | `--font-mono` |

### 渲染优化

```tsx
// next/font/google 配置
Instrument_Sans({ display: 'swap', variable: '--font-instrument' });
Instrument_Serif({ display: 'swap', weight: '400', variable: '--font-instrument-serif' });
JetBrains_Mono({ display: 'swap', variable: '--font-jetbrains' });
```

`display: 'swap'` 确保文字在字体加载期间使用系统回退字体立即渲染（无 FOIT），字体加载完成后无缝切换。

### 标题层级系统

| 层级 | 字号 | 使用场景 |
|------|------|---------|
| Hero 标题 | `clamp(2rem, 6vw, 7rem)` | 响应式流体字号，最小 32px → 最大 112px |
| Section 标题 | `text-6xl md:text-7xl lg:text-[128px]` | 桌面端超大标题，移动端逐级缩小 |
| 数值/统计 | `text-5xl lg:text-6xl` | Price、Metric 大数字 |
| 正文字号 | `text-xl` / `text-base` / `text-sm` | 描述文案、标签、导航项 |

---

## 导航栏设计

### 双形态切换（无 JavaScript 动画库）

导航栏在两种视觉状态之间平滑过渡，仅用 Tailwind `transition-all duration-500` 驱动：

| 属性 | 吸顶前 (`scrollY ≤ 20`) | 吸顶后 (`scrollY > 20`) |
|------|------------------------|------------------------|
| 位置 | `top:0 left:0 right:0`（全宽贴顶） | `top:4 left:4 right:4`（悬浮圆角卡片） |
| 背景 | `bg-transparent` | `bg-background/80 backdrop-blur-xl`（毛玻璃） |
| 边框 | 无 | `border border-foreground/10 rounded-2xl` |
| Logo 字号 | `text-2xl` | `text-xl` |
| Logo 颜色 | `text-white` | `text-foreground` |
| CTA 按钮 | 白底黑字 | 前景色底 + 背景色字 |
| 容器宽度 | `max-w-[1400px]` | `max-w-[1200px]` |
| 高度 | `h-20`（80px） | `h-14`（56px） |

### 移动端全屏覆盖菜单

不采用传统侧边滑出抽屉，而是**全屏 `bg-background` 覆盖层**：
- 入场：每个链接 `transition-delay` 逐字 stagger 75ms
- 链接字号 `text-5xl`，垂直居中排列
- 退出：`opacity-0 pointer-events-none`，保留 DOM 避免重新挂载

---

## 首屏 Hero 设计

### 背景层级（3 层合成）

```
z-0: 纯黑底色
  ├── CSS radial-gradient（即时渲染，零网络请求）→ 深蓝椭圆光晕
  ├── SVG 噪声纹理（data: URI 内联，opacity: 0.015）→ 颗粒感
  ├── <video> preload="none"（延迟加载 3.3MB MP4）→ 流动光效
  ├── gradient-to-r 左黑右透（保护左侧文字可读性）
  └── gradient-to-b 上透下黑（引导视线向下）

z-[2]: CSS linear-gradient 网格线
  - 12 列 × 8 行，纯 CSS background-image，零 DOM 元素

z-10: 文字内容区
```

### BlurWord 逐字动画

核心机制是 **CSS transition stagger**，而非 rAF 驱动：

1. `wordIndex` 轮播触发：每 2.5s 切换到下一个英文词（analyze → visualize → insight → collaborate）
2. `trigger` 变化 → `visible` 先 `false`（重置所有字母 blur(20px) + opacity(0)）
3. `requestAnimationFrame` 单帧后设 `visible=true`
4. 每个 `<span>` 通过 `transitionDelay: i * 45ms` 实现逐字 cascade 效果
5. 字母颜色在 5 色渐变（#eca8d6 → #a78bfa → #67e8f9 → #fbbf24 → #eca8d6）中按位置 lerp 插值
6. 动画完成后 `showGradient=false`，切换到白色

**关键**：添加 `will-change: filter, opacity` 提示 GPU 合成层，避免重绘。

### 标题排版

- 左对齐，占容器宽度 55%（`lg:max-w-[55%]`）
- `whitespace-nowrap` 防止英文词断行
- `leading-[0.92]` 行高紧凑，匹配 display 字体的视觉节奏

---

## 动画系统

### 入场动画范式：IntersectionObserver + CSS transition

所有 Section 共享同一入场模式：

```tsx
const [isVisible, setIsVisible] = useState(false);
useEffect(() => {
  const observer = new IntersectionObserver(
    ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
    { threshold: 0.1 }
  );
  observer.observe(sectionRef.current);
  return () => observer.disconnect();
}, []);
```

视觉表现为 `opacity-0 translate-y-8` → `opacity-100 translate-y-0`，不同子元素通过 `delay-*` 错开。

### 自定义 CSS 动画（`globals.css` `@layer utilities`）

| 类名 | 实现 | 应用场景 |
|------|------|---------|
| `.marquee` / `.marquee-reverse` | `translateX` 无限循环 30s/25s | 横幅滚动（已被删除的 Metrics 区块使用） |
| `.line-reveal` | `clip-path: inset` → 0 | 文字行从左展开 |
| `.text-stroke` | `-webkit-text-stroke` + `-webkit-text-fill-color: transparent` | 轮廓字效果 |
| `.word-gradient` | `background-clip: text` + 300% gradient 位移动画 | 彩虹渐变文字 |
| `.hover-lift` | `translateY(-4px)` cubic-bezier 弹性缓动 | 卡片 hover 上浮 |
| `.letter-spin` | `rotateY(360deg)` 3D 翻转 | 字母 hover 旋转 |
| `.animate-char-in` / `@keyframes char-in` | `translateY(60%) → 0` + `opacity: 0 → 1` | 字符从下方弹入 |
| `.noise-overlay::after` | SVG `feTurbulence` 伪元素 | 全局噪点纹理 |

### GPU 合成策略

- 所有动画仅使用 `transform` 和 `opacity` 属性（触发 Composite 阶段，跳过 Layout 和 Paint）
- 需要 `blur` 的动画（Hero BlurWord）明确添加 `will-change: filter, opacity`
- 避免 `transition-all` 过渡非合成属性

---

## Canvas 粒子与波形

### 1. Features 背景 — ParticleVisualization（70 粒子系统）

- 使用**确定性伪随机**（`seed = i * 1.618` 黄金比例）生成粒子基准位置，避免每帧 `Math.random()` 的性能开销和视觉抖动
- 鼠标位置通过 `e.clientX/Y` 相对 canvas 坐标计算吸引力影响系数
- 粒子运动叠加三层：基准位置 + 正弦流动 + 鼠标吸引力偏移
- 透明度动态计算：基础 `0.08` + 脉冲 `0.18` + 鼠标影响 `0.3`（最大约 0.56）

### 2. Footer 背景 — AnimatedWaveCanvas（3 波段正弦波）

- 3 条正弦波叠加，周期和相位各不同，模拟流动线条
- 颜色 `rgba(100, 200, 150, 0.3)` 青绿色低透明度

### 关键性能保护

两个 Canvas 组件均遵循以下原则避免强制重排：

```ts
// ❌ 动画循环内读取布局属性
const animate = () => {
  const w = canvas.offsetWidth;  // 每帧触发 Layout
  draw(w);
  rAF(animate);
};

// ✅ 缓存尺寸到 ref，动画循环内仅读内存
sizeRef = useRef({ w: 0, h: 0 });
const updateSize = () => { sizeRef.current = { w: canvas.offsetWidth, h: canvas.offsetHeight }; };
// resize 事件触发 updateSize
const animate = () => {
  const { w, h } = sizeRef.current; // 纯 JS 内存读取，零回流
  draw(w, h);
  rAF(animate);
};
```

同时使用 `ctx.setTransform(dpr, 0, 0, dpr, 0, 0)` 替代累积式 `ctx.scale()`，避免 resize 多次调用后缩放值倍增。

---

## 交互动效

### 集成卡片鼠标光晕（Integrations Section）

```
onMouseEnter → 记录索引 + 计算光标相对卡片偏移
onMouseMove  → 实时更新光标位置
onMouseLeave → 清除状态

渲染：radial-gradient(200px circle at {x}px {y}px, rgba(255,255,255,0.1) → transparent)
```

光晕跟随鼠标在卡片内移动，通过 `pointer-events-none` 避免阻挡交互。

### CTA 按钮聚光灯

与卡片光晕类似，但 gradient 是深色（`rgba(0,0,0,0.15)`），在亮色边框容器上制造「探照灯扫过」效果。

### 导航链接下划线

使用 `absolute -bottom-1` 定位的 `<span>`，`w-0` → `group-hover:w-full` 过渡，配合 `transition-all duration-300`。

---

## 响应式策略

### 断点体系

| 前缀 | 最小宽度 | 定位 |
|------|---------|------|
| 无 | 0px | 手机竖屏 |
| `sm` | 640px | 手机横屏 |
| `md` | 768px | 平板 |
| `lg` | 1024px | 笔记本 / 桌面 |
| `xl` | 1280px | 大屏桌面 |

### 关键响应式规则

- **导航栏**：`md:` 以下显示汉堡菜单，桌面端显示横向链接（`hidden md:flex` / `md:hidden`）
- **标题字号**：`text-6xl md:text-7xl lg:text-[128px]` 三级缩放
- **Hero 标题**：`clamp(2rem, 6vw, 7rem)` 流体字号，无需媒体查询
- **图片尺寸**：`sizes` 属性提供不同视口下的期望显示宽度，供 Next.js Image 自动选择最优尺寸
- **CTA 右侧图片**：`hidden lg:flex` 移动端完全隐藏装饰图

---

## 性能工程

### 首屏加载优化链路

```
请求到达
  ├── 内联 <style> 标签即时渲染背景色和基样式（零网络往返）
  ├── font-display: swap → 系统字体先渲染文字
  ├── <video preload="none"> → 不阻塞首帧
  ├── next/dynamic 拆分 7 个非首屏区块 → 首屏 JS 减少 ~40%
  ├── content-visibility: auto → 浏览器跳过屏幕外区块的样式和布局计算
  └── <link rel="preconnect"> → 预热 Vercel Blob CDN 连接
```

### 图片交付优化

- 所有 `<img>` 替换为 `next/image`，启用自动 WebP/AVIF 格式转换
- `remotePatterns` 白名单 Vercel Blob 域名，通过 Next.js 内置图片优化 API 实时压缩
- `fill` 模式用于背景/装饰图，`width/height` 模式用于固定容器图
- 非首屏图片自动 `loading="lazy"`

### 打包优化

- `browserslist: ">0.2%, not dead"` — 仅为目标现代浏览器生成代码，移除 Legacy JS polyfill
- `experimental.optimizePackageImports` — Radix UI + lucide-react 按需加载
- `compress: true` — gzip/brotli 压缩
- `poweredByHeader: false` — 移除 `X-Powered-By` 响应头

---

## Lighthouse 审计报告

完整的 Google Lighthouse 性能、可访问性、最佳实践及 SEO 审计报告，详见：

📄 [Lighthouse 分析报告.pdf](./Lighthouse分析报告.pdf)

> 报告涵盖桌面端与移动端双端审计，包含 Performance、Accessibility、Best Practices、SEO 四项核心指标评分及优化建议。

---

## 项目结构

```
new_h_create/
├── app/
│   ├── globals.css              # Tailwind 入口 + @theme 配置 + @layer utilities
│   ├── layout.tsx               # 根布局 + 字体声明 + 内联关键 CSS + SEO meta
│   └── page.tsx                 # 首页入口（动态导入编排 + content-visibility wrapper）
├── components/
│   ├── landing/                 # 着陆页组件（均为 "use client"）
│   │   ├── navigation.tsx       # 双形态导航 + 全屏移动菜单
│   │   ├── hero-section.tsx     # 视频背景 + BlurWord CSS 动画 + CSS 网格线
│   │   ├── features-section.tsx # 4 卡片 + Canvas 70 粒子
│   │   ├── how-it-works-section.tsx # 3 步流程 + 自动轮播
│   │   ├── infrastructure-section.tsx # 数据源 + 统计卡片
│   │   ├── integrations-section.tsx   # 供应商网格 + 光标光晕
│   │   ├── developers-section.tsx     # API 特性列表
│   │   ├── cta-section.tsx            # 号召按钮 + 聚光灯效果
│   │   └── footer-section.tsx         # 品牌信息 + Canvas 波形
│   └── ui/                      # shadcn/ui 50+ 组件（基于 Radix UI）
├── public/images/               # 本地静态资源
├── next.config.mjs              # 图片优化 + 包优化 + 压缩
├── package.json                 # pnpm + Next.js 16 + React 19
└── .npmrc                       # 锁文件策略配置
```

---

## 启动与构建

```bash
# 安装
pnpm install

# 开发
pnpm dev          # → http://localhost:3000

# 生产构建（Turbopack）
pnpm build

# 生产运行
pnpm start
```
