# 高性能虚拟瀑布流 (High-performance Virtual Waterfall Stream)

一个基于 Vue 3 + TypeScript 实现的高性能虚拟瀑布流组件，支持 10 万+ 图片的流畅滚动。

## ✨ 功能特性

### 🚀 核心性能优化

- **虚拟滚动**: 仅渲染可视区域 + 上下 3 屏缓冲区的图片，大幅减少 DOM 节点数量
- **智能懒加载**: 图片进入缓冲区才开始加载，优化网络请求
- **图片不销毁**: 已加载的图片保留在内存中，提升用户体验（滚动回来无需重新加载）

### 📐 动态布局

- **自动列数计算**: 根据容器宽度自动计算最优列数（最小 1 列，最大 6 列）
- **最短列分配算法**: 新图片始终放入高度最短的列，保持整体布局平衡
- **响应式调整**: 窗口大小变化时自动重新计算列数并重新布局

### 🖼️ 图片处理

- **占位符机制**: 图片高度未知时显示占位符，加载完成后自动调整布局
- **加载状态管理**: 清晰的加载中/已加载/加载失败状态
- **点击放大**: 点击图片进入全屏查看模式，支持 ESC 键关闭

### 📊 性能监控

- **实时性能面板**: 显示当前渲染图片数、加载中图片数、已加载图片数
- **内存估算**: 基于图片尺寸估算内存占用（MB）
- **滚动速度**: 实时显示滚动速度（像素/秒）
- **额外信息**: 当前列数、滚动位置、总图片数

### 🔄 无限滚动

- **触底加载**: 滚动接近底部时自动加载下一页数据
- **加载状态提示**: 显示"加载中..."和"没有更多数据了"状态
- **分页控制**: 可配置每页加载数量

### 🎯 用户体验

- **回到顶部按钮**: 滚动超过 5 屏后显示，点击平滑滚动回顶部
- **平滑动画**: 图片悬停效果、过渡动画、加载动画
- **自定义滚动条**: 美观的自定义滚动条样式

## 📦 项目结构

```
├── src/
│   ├── components/
│   │   ├── VirtualWaterfall.vue    # 虚拟瀑布流核心组件
│   │   ├── PerformancePanel.vue     # 性能面板组件
│   │   └── ImageViewer.vue          # 图片查看器组件
│   ├── types/
│   │   └── index.ts                 # TypeScript 类型定义
│   ├── utils/
│   │   └── mockData.ts              # 模拟数据生成器
│   ├── App.vue                      # 根组件
│   ├── main.ts                      # 应用入口
│   ├── style.css                    # 全局样式
│   └── vite-env.d.ts                # Vite 环境类型声明
├── index.html                       # HTML 入口
├── package.json                     # 项目配置
├── tsconfig.json                    # TypeScript 配置
├── tsconfig.node.json               # TypeScript Node 配置
└── vite.config.ts                   # Vite 配置
```

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 📚 组件 API

### VirtualWaterfall 组件

#### Props

| 属性名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| totalImages | number | 100000 | 总图片数量 |
| pageSize | number | 50 | 每页加载数量 |
| gap | number | 12 | 列间距（像素） |
| minColumnWidth | number | 200 | 最小列宽度（像素） |
| bufferScreens | number | 3 | 缓冲屏幕数（上下各 N 屏） |
| showPerformancePanel | boolean | true | 是否显示性能面板 |

#### Events

| 事件名 | 参数 | 说明 |
|--------|------|------|
| image-click | `image: WaterfallImage` | 图片被点击时触发 |
| load-more | - | 加载更多数据时触发 |
| scroll | `position: number` | 滚动时触发，返回当前滚动位置 |

### PerformancePanel 组件

#### Props

| 属性名 | 类型 | 说明 |
|--------|------|------|
| performanceData | PerformanceData | 性能数据对象 |

### ImageViewer 组件

#### Props

| 属性名 | 类型 | 说明 |
|--------|------|------|
| image | WaterfallImage | 要显示的图片对象 |

#### Events

| 事件名 | 说明 |
|--------|------|
| close | 关闭查看器时触发 |

## 🔧 核心实现原理

### 1. 虚拟滚动 (Virtual Scrolling)

虚拟滚动是实现高性能的核心技术：

- **总高度占位符**: 创建一个与所有图片总高度相同的占位元素，维持滚动条的正确行为
- **可视区域计算**: 根据当前滚动位置和视口高度，计算需要渲染的图片范围
- **缓冲区机制**: 在可视区域上下各保留 3 屏的缓冲区，减少滚动时的白屏现象
- **动态渲染**: 只渲染在可视区域 + 缓冲区内的图片，大幅减少 DOM 节点

```typescript
// 核心代码示意
const visibleRange = computed(() => {
  const top = Math.max(0, scrollTop.value - bufferHeight.value);
  const bottom = scrollTop.value + viewportHeight.value + bufferHeight.value;
  return { top, bottom };
});

const updateVisibleImages = () => {
  const { top, bottom } = visibleRange.value;
  visibleImages.value = allImages.value.filter(image => {
    const imageBottom = image.top + image.displayHeight;
    return image.top <= bottom && imageBottom >= top;
  });
};
```

### 2. 最短列分配算法

确保瀑布流布局的视觉平衡：

- **列高度追踪**: 维护每一列的当前高度
- **最短列选择**: 每张新图片都放入高度最短的列
- **位置计算**: 计算图片在列中的精确位置（top 和 left）

```typescript
// 核心代码示意
const assignToShortestColumn = (image: WaterfallImage) => {
  // 找到高度最短的列
  let shortestColumn = columns.value[0];
  for (const column of columns.value) {
    if (column.height < shortestColumn.height) {
      shortestColumn = column;
    }
  }
  
  // 计算图片显示尺寸（保持宽高比）
  const aspectRatio = image.originalWidth / image.originalHeight;
  image.displayWidth = columnWidth.value;
  image.displayHeight = Math.floor(columnWidth.value / aspectRatio);
  
  // 设置图片位置
  image.columnIndex = shortestColumn.index;
  image.top = shortestColumn.height;
  image.left = shortestColumn.index * (columnWidth.value + props.gap);
  
  // 更新列高度
  shortestColumn.height += image.displayHeight + props.gap;
};
```

### 3. 动态列数计算

根据容器宽度自动调整列数：

```typescript
const calculateColumns = () => {
  const containerWidth = containerRef.value.clientWidth;
  const gap = props.gap;
  const minWidth = props.minColumnWidth;
  
  // 计算最大可能的列数
  const maxPossibleColumns = Math.floor(
    (containerWidth + gap) / (minWidth + gap)
  );
  
  // 确保至少有1列，最多不超过6列
  columnCount.value = Math.max(1, Math.min(maxPossibleColumns, 6));
  
  // 计算每列的实际宽度
  const availableWidth = containerWidth - (columnCount.value - 1) * gap;
  columnWidth.value = Math.max(minWidth, Math.floor(availableWidth / columnCount.value));
};
```

### 4. 图片懒加载策略

优化网络请求和内存使用：

- **进入缓冲区才加载**: 图片进入可视区域 + 缓冲区时才开始加载
- **状态管理**: 每张图片有独立的加载状态（isLoading, isLoaded）
- **加载计数**: 统计加载中和已加载的图片数量，用于性能监控

```typescript
const startImageLoad = (image: WaterfallImage) => {
  if (image.isLoaded || image.isLoading) return;
  
  image.isLoading = true;
  loadingImagesCount.value++;
  
  const img = new Image();
  img.src = image.url;
  
  img.onload = () => {
    image.isLoaded = true;
    image.isLoading = false;
    loadedImagesCount.value++;
    loadingImagesCount.value--;
  };
  
  img.onerror = () => {
    image.isLoading = false;
    loadingImagesCount.value--;
  };
};
```

## 📊 性能数据说明

性能面板显示以下指标：

| 指标 | 说明 |
|------|------|
| 当前渲染图片数 | 实际在 DOM 中渲染的图片数量 |
| 加载中图片数 | 正在进行网络请求的图片数量 |
| 已加载图片数 | 已经加载完成的图片数量 |
| 内存估算 | 基于图片尺寸估算的内存占用（MB） |
| 滚动速度 | 当前滚动速度（像素/秒） |
| 当前列数 | 自动计算的列数 |
| 滚动位置 | 当前滚动条位置（像素） |
| 总图片数 | 配置的总图片数量 |

### 内存估算公式

```
内存占用 (MB) = (宽度 × 高度 × 每像素位数) / (8 × 1024 × 1024)
```

- 默认使用 24 位/像素（RGB 格式）
- 这是一个估算值，实际内存占用可能因浏览器实现不同而有所差异

## 🎨 自定义样式

组件使用 CSS 变量和 scoped 样式，便于自定义：

### 主要样式类

| 类名 | 说明 |
|------|------|
| `.virtual-waterfall-container` | 瀑布流容器 |
| `.scroll-container` | 滚动容器 |
| `.waterfall-item` | 图片项 |
| `.image-placeholder` | 图片占位符 |
| `.performance-panel` | 性能面板 |
| `.back-to-top-btn` | 回到顶部按钮 |

### 颜色主题

主要使用渐变色：
- 主色调: `#667eea` → `#764ba2` (蓝紫渐变)
- 加载状态: `#fbbf24` → `#f59e0b` (黄色)
- 成功状态: `#34d399` → `#10b981` (绿色)

## 🔍 调试技巧

### 性能问题排查

1. **查看性能面板**: 观察渲染图片数和滚动速度
2. **检查 DOM 节点**: 使用浏览器开发者工具查看实际渲染的图片数量
3. **网络请求**: 观察 Network 面板，确认图片只在需要时加载
4. **内存使用**: 使用 Memory 面板监控内存变化

### 常见问题

**Q: 为什么已经加载的图片不销毁？**

A: 这是有意设计的。虽然会占用更多内存，但：
- 用户滚动回来时无需重新加载
- 提供更流畅的用户体验
- 符合"已经加载的图片不能销毁"的需求

**Q: 如何调整缓冲区大小？**

A: 通过 `bufferScreens` prop 调整，默认是 3 屏。增大缓冲区可以减少滚动时的白屏，但会增加内存使用。

**Q: 列数如何计算？**

A: 列数 = floor((容器宽度 + 列间距) / (最小列宽 + 列间距))
- 最小 1 列，最大 6 列
- 列宽会根据实际容器宽度平均分配

## 📝 技术栈

- **Vue 3**: 渐进式 JavaScript 框架
- **TypeScript**: 类型安全的 JavaScript 超集
- **Vite**: 下一代前端构建工具
- **picsum.photos**: 模拟图片数据源

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**注意**: 本项目使用 picsum.photos 作为模拟图片源。在实际项目中，请替换为您自己的图片服务。
