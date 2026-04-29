/**
 * 瀑布流图片数据接口
 */
export interface WaterfallImage {
  // 唯一标识符
  id: number;
  // 图片URL
  url: string;
  // 原始宽度（像素）
  originalWidth: number;
  // 原始高度（像素）
  originalHeight: number;
  // 计算后的显示宽度
  displayWidth: number;
  // 计算后的显示高度
  displayHeight: number;
  // 列索引
  columnIndex: number;
  // 在列中的位置
  top: number;
  // 左侧位置
  left: number;
  // 是否已经加载
  isLoaded: boolean;
  // 是否正在加载
  isLoading: boolean;
  // 是否在可视区域内
  isInViewport: boolean;
  // 图片标题
  title: string;
  // 图片描述
  description: string;
}

/**
 * 列数据接口
 */
export interface Column {
  // 列索引
  index: number;
  // 列宽度
  width: number;
  // 当前列高度
  height: number;
  // 列中的图片
  images: WaterfallImage[];
}

/**
 * 性能数据接口
 */
export interface PerformanceData {
  // 当前渲染的图片数量
  renderedImages: number;
  // 加载中的图片数量
  loadingImages: number;
  // 已加载的图片数量
  loadedImages: number;
  // 内存估算（MB）
  memoryEstimate: number;
  // 滚动速度（像素/秒）
  scrollSpeed: number;
  // 当前列数
  columnCount: number;
  // 当前滚动位置
  scrollPosition: number;
  // 总图片数量
  totalImages: number;
}

/**
 * 模拟图片数据配置接口
 */
export interface MockImageConfig {
  // 最小宽度
  minWidth: number;
  // 最大宽度
  maxWidth: number;
  // 最小高度比例（相对于宽度）
  minHeightRatio: number;
  // 最大高度比例（相对于宽度）
  maxHeightRatio: number;
}

/**
 * 加载状态枚举
 */
export enum LoadState {
  // 空闲状态
  IDLE = 'idle',
  // 加载中
  LOADING = 'loading',
  // 没有更多数据
  NO_MORE = 'noMore'
}

/**
 * 虚拟瀑布流组件Props接口
 */
export interface VirtualWaterfallProps {
  // 总图片数量
  totalImages: number;
  // 每页加载数量
  pageSize: number;
  // 列间距
  gap?: number;
  // 最小列宽度
  minColumnWidth?: number;
  // 缓冲屏幕数
  bufferScreens?: number;
  // 显示性能面板
  showPerformancePanel?: boolean;
}

/**
 * 虚拟瀑布流组件Emits接口
 */
export interface VirtualWaterfallEmits {
  (e: 'image-click', image: WaterfallImage): void;
  (e: 'load-more'): void;
  (e: 'scroll', position: number): void;
}

/**
 * 图片查看器组件Props接口
 */
export interface ImageViewerProps {
  // 要显示的图片
  image: WaterfallImage;
}

/**
 * 图片查看器组件Emits接口
 */
export interface ImageViewerEmits {
  (e: 'close'): void;
}
