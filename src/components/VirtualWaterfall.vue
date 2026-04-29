<template>
  <div class="virtual-waterfall-container" ref="containerRef">
    <!-- 滚动容器 -->
    <div 
      class="scroll-container" 
      ref="scrollContainerRef"
      @scroll="handleScroll"
    >
      <!-- 总高度占位符，用于维持滚动条 -->
      <div 
        class="total-height-placeholder" 
        :style="{ height: `${totalHeight}px` }"
      ></div>
      
      <!-- 可视区域图片容器 -->
      <div 
        class="visible-container"
        :style="{ transform: `translateY(${scrollTop}px)` }"
      >
        <!-- 渲染可视区域内的图片 -->
        <div
          v-for="image in visibleImages"
          :key="image.id"
          class="waterfall-item"
          :style="{
            left: `${image.left}px`,
            top: `${image.top}px`,
            width: `${image.displayWidth}px`,
            height: image.isLoaded ? `${image.displayHeight}px` : `${placeholderHeight}px`
          }"
          @click="handleImageClick(image)"
        >
          <!-- 图片占位符或加载中的图片 -->
          <div 
            v-if="!image.isLoaded" 
            class="image-placeholder"
            :class="{ 'is-loading': image.isLoading }"
          >
            <div class="placeholder-content">
              <div class="loading-spinner" v-if="image.isLoading"></div>
              <span class="placeholder-text">
                {{ image.isLoading ? '加载中...' : '等待加载' }}
              </span>
            </div>
          </div>
          
          <!-- 已加载的图片 -->
          <img
            v-else
            :src="image.url"
            :alt="image.title"
            class="waterfall-image"
            :style="{
              width: `${image.displayWidth}px`,
              height: `${image.displayHeight}px`
            }"
            loading="lazy"
          />
          
          <!-- 图片信息遮罩 -->
          <div class="image-overlay">
            <div class="image-info">
              <h3 class="image-title">{{ image.title }}</h3>
              <p class="image-dimensions">
                {{ image.originalWidth }} × {{ image.originalHeight }}
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 加载状态提示 -->
      <div class="load-status" v-if="loadState !== LoadState.IDLE">
        <template v-if="loadState === LoadState.LOADING">
          <div class="loading-spinner"></div>
          <span>加载中...</span>
        </template>
        <template v-else-if="loadState === LoadState.NO_MORE">
          <span>没有更多数据了</span>
        </template>
      </div>
    </div>
    
    <!-- 性能面板 -->
    <PerformancePanel 
      v-if="showPerformancePanel"
      :performance-data="performanceData"
    />
    
    <!-- 回到顶部按钮 -->
    <button
      v-if="showBackToTop"
      class="back-to-top-btn"
      @click="scrollToTop"
      :aria-label="'回到顶部'"
    >
      <svg viewBox="0 0 24 24" width="24" height="24">
        <path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z"/>
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import type { WaterfallImage, Column, PerformanceData, VirtualWaterfallProps, VirtualWaterfallEmits } from '../types';
import { LoadState } from '../types';
import { generateMockImages, estimateImageMemory } from '../utils/mockData';
import PerformancePanel from './PerformancePanel.vue';

// 定义Props
const props = withDefaults(defineProps<VirtualWaterfallProps>(), {
  totalImages: 100000,
  pageSize: 50,
  gap: 12,
  minColumnWidth: 200,
  bufferScreens: 3,
  showPerformancePanel: true
});

// 定义Emits
const emit = defineEmits<VirtualWaterfallEmits>();

// ==================== 响应式状态 ====================

// DOM引用
const containerRef = ref<HTMLElement | null>(null);
const scrollContainerRef = ref<HTMLElement | null>(null);

// 滚动相关状态
const scrollTop = ref(0);
const lastScrollTop = ref(0);
const lastScrollTime = ref(Date.now());
const scrollSpeed = ref(0);

// 列相关状态
const columnCount = ref(2);
const columns = ref<Column[]>([]);
const columnWidth = ref(200);

// 图片数据状态
const allImages = ref<WaterfallImage[]>([]);
const loadedImagesCount = ref(0);
const loadingImagesCount = ref(0);

// 虚拟滚动相关
const totalHeight = ref(0);
const visibleImages = ref<WaterfallImage[]>([]);
const viewportHeight = ref(0);
const bufferHeight = ref(0);

// 加载状态
const loadState = ref<LoadState>(LoadState.IDLE);
const currentPage = ref(0);
const loadedPages = ref(0);

// UI控制
const showBackToTop = ref(false);
const placeholderHeight = ref(300);

// 性能监控
const performanceData = ref<PerformanceData>({
  renderedImages: 0,
  loadingImages: 0,
  loadedImages: 0,
  memoryEstimate: 0,
  scrollSpeed: 0,
  columnCount: 2,
  scrollPosition: 0,
  totalImages: props.totalImages
});

// ==================== 计算属性 ====================

/**
 * 计算可视区域 + 缓冲区的范围
 */
const visibleRange = computed(() => {
  const top = Math.max(0, scrollTop.value - bufferHeight.value);
  const bottom = scrollTop.value + viewportHeight.value + bufferHeight.value;
  return { top, bottom };
});

// ==================== 核心方法 ====================

/**
 * 计算列数和列宽
 * 根据容器宽度自动计算最优列数
 */
const calculateColumns = () => {
  if (!containerRef.value) return;
  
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
  
  // 初始化列数据
  columns.value = [];
  for (let i = 0; i < columnCount.value; i++) {
    columns.value.push({
      index: i,
      width: columnWidth.value,
      height: 0,
      images: []
    });
  }
};

/**
 * 分配图片到最短列
 * 实现最短列分配算法
 * @param image - 要分配的图片
 */
const assignToShortestColumn = (image: WaterfallImage) => {
  if (columns.value.length === 0) return;
  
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
  shortestColumn.images.push(image);
  
  // 更新总高度
  updateTotalHeight();
};

/**
 * 更新总高度
 * 取最高列的高度作为总高度
 */
const updateTotalHeight = () => {
  if (columns.value.length === 0) {
    totalHeight.value = 0;
    return;
  }
  
  let maxHeight = 0;
  for (const column of columns.value) {
    if (column.height > maxHeight) {
      maxHeight = column.height;
    }
  }
  totalHeight.value = maxHeight;
};

/**
 * 加载更多图片
 * 分页加载模拟数据
 */
const loadMoreImages = async () => {
  if (loadState.value !== LoadState.IDLE) return;
  if (loadedPages.value * props.pageSize >= props.totalImages) {
    loadState.value = LoadState.NO_MORE;
    return;
  }
  
  loadState.value = LoadState.LOADING;
  
  // 模拟网络延迟
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const startId = loadedPages.value * props.pageSize + 1;
  const remaining = props.totalImages - loadedPages.value * props.pageSize;
  const count = Math.min(props.pageSize, remaining);
  
  // 生成新的图片数据
  const newImages = generateMockImages(count, startId);
  
  // 分配到各列
  for (const image of newImages) {
    assignToShortestColumn(image);
    allImages.value.push(image);
  }
  
  loadedPages.value++;
  currentPage.value = loadedPages.value;
  loadState.value = LoadState.IDLE;
  
  // 触发加载更多事件
  emit('load-more');
  
  // 更新可视区域图片
  updateVisibleImages();
};

/**
 * 更新可视区域图片
 * 只渲染可视区域 + 上下缓冲区的图片
 */
const updateVisibleImages = () => {
  const { top, bottom } = visibleRange.value;
  
  visibleImages.value = allImages.value.filter(image => {
    // 检查图片是否在可视区域 + 缓冲区内
    const imageBottom = image.top + image.displayHeight;
    const isInRange = image.top <= bottom && imageBottom >= top;
    
    // 更新图片的可视状态
    if (isInRange !== image.isInViewport) {
      image.isInViewport = isInRange;
      
      // 如果进入可视区域且未加载，开始加载
      if (isInRange && !image.isLoaded && !image.isLoading) {
        startImageLoad(image);
      }
    }
    
    return isInRange;
  });
  
  // 更新性能数据
  updatePerformanceData();
};

/**
 * 开始加载图片
 * 模拟图片加载过程
 * @param image - 要加载的图片
 */
const startImageLoad = (image: WaterfallImage) => {
  if (image.isLoaded || image.isLoading) return;
  
  image.isLoading = true;
  loadingImagesCount.value++;
  
  // 模拟图片加载
  const img = new Image();
  img.src = image.url;
  
  img.onload = () => {
    image.isLoaded = true;
    image.isLoading = false;
    loadedImagesCount.value++;
    loadingImagesCount.value--;
    
    // 图片加载完成后，如果尺寸有变化，重新布局
    // 这里我们使用预定义的尺寸，所以不需要重新计算
    // 但在实际应用中，可能需要根据实际加载的图片尺寸调整
    
    updateVisibleImages();
  };
  
  img.onerror = () => {
    image.isLoading = false;
    loadingImagesCount.value--;
    // 加载失败，使用占位符高度
    image.displayHeight = placeholderHeight.value;
    updateVisibleImages();
  };
};

/**
 * 处理滚动事件
 * @param event - 滚动事件对象
 */
const handleScroll = (event: Event) => {
  const target = event.target as HTMLElement;
  const currentScrollTop = target.scrollTop;
  
  // 计算滚动速度
  const now = Date.now();
  const timeDiff = now - lastScrollTime.value;
  const scrollDiff = Math.abs(currentScrollTop - lastScrollTop.value);
  
  if (timeDiff > 0) {
    scrollSpeed.value = (scrollDiff / timeDiff) * 1000; // 像素/秒
  }
  
  lastScrollTop.value = currentScrollTop;
  lastScrollTime.value = now;
  scrollTop.value = currentScrollTop;
  
  // 检查是否触底
  const scrollHeight = target.scrollHeight;
  const clientHeight = target.clientHeight;
  const isNearBottom = currentScrollTop + clientHeight >= scrollHeight - 200;
  
  if (isNearBottom && loadState.value === LoadState.IDLE) {
    loadMoreImages();
  }
  
  // 检查是否显示回到顶部按钮（滚动超过5屏）
  showBackToTop.value = currentScrollTop > viewportHeight.value * 5;
  
  // 更新可视区域图片
  updateVisibleImages();
  
  // 触发滚动事件
  emit('scroll', currentScrollTop);
};

/**
 * 平滑滚动到顶部
 */
const scrollToTop = () => {
  if (!scrollContainerRef.value) return;
  
  scrollContainerRef.value.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

/**
 * 处理图片点击
 * @param image - 被点击的图片
 */
const handleImageClick = (image: WaterfallImage) => {
  emit('image-click', image);
};

/**
 * 更新性能数据
 */
const updatePerformanceData = () => {
  // 计算已加载图片的内存估算
  let totalMemory = 0;
  const loadedImages = allImages.value.filter(img => img.isLoaded);
  
  for (const image of loadedImages) {
    totalMemory += estimateImageMemory(
      image.displayWidth,
      image.displayHeight
    );
  }
  
  performanceData.value = {
    renderedImages: visibleImages.value.length,
    loadingImages: loadingImagesCount.value,
    loadedImages: loadedImagesCount.value,
    memoryEstimate: parseFloat(totalMemory.toFixed(2)),
    scrollSpeed: parseFloat(scrollSpeed.value.toFixed(2)),
    columnCount: columnCount.value,
    scrollPosition: scrollTop.value,
    totalImages: props.totalImages
  };
};

/**
 * 处理窗口大小变化
 */
const handleResize = () => {
  // 重新计算列数
  const oldColumnCount = columnCount.value;
  calculateColumns();
  
  // 如果列数变化，需要重新分配所有图片
  if (oldColumnCount !== columnCount.value && allImages.value.length > 0) {
    // 重置所有列
    columns.value = columns.value.map(col => ({
      ...col,
      height: 0,
      images: []
    }));
    
    // 重新分配所有图片
    for (const image of allImages.value) {
      assignToShortestColumn(image);
    }
    
    // 更新可视区域图片
    updateVisibleImages();
  }
};

// ==================== 生命周期钩子 ====================

onMounted(() => {
  // 初始化列
  calculateColumns();
  
  // 设置视口高度和缓冲区高度
  if (scrollContainerRef.value) {
    viewportHeight.value = scrollContainerRef.value.clientHeight;
    bufferHeight.value = viewportHeight.value * props.bufferScreens;
  }
  
  // 加载初始数据
  loadMoreImages();
  
  // 监听窗口大小变化
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
});

// ==================== 监听器 ====================

// 监听列数相关props变化
watch(
  () => [props.gap, props.minColumnWidth],
  () => {
    handleResize();
  }
);

// 监听缓冲屏幕数变化
watch(
  () => props.bufferScreens,
  (newVal) => {
    bufferHeight.value = viewportHeight.value * newVal;
    updateVisibleImages();
  }
);
</script>

<style scoped>
.virtual-waterfall-container {
  width: 100%;
  height: calc(100vh - 120px);
  position: relative;
  overflow: hidden;
}

.scroll-container {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  position: relative;
  scroll-behavior: smooth;
  
  /* 自定义滚动条 */
  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 4px;
    
    &:hover {
      background: #a1a1a1;
    }
  }
}

.total-height-placeholder {
  width: 100%;
  pointer-events: none;
}

.visible-container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  will-change: transform;
}

.waterfall-item {
  position: absolute;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  cursor: pointer;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  }
}

.image-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  
  &.is-loading {
    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(
        90deg,
        transparent,
        rgba(255, 255, 255, 0.4),
        transparent
      );
      animation: shimmer 1.5s infinite;
    }
  }
}

.placeholder-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  z-index: 1;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid rgba(102, 126, 234, 0.3);
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.placeholder-text {
  color: #666;
  font-size: 14px;
}

.waterfall-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.image-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
  padding: 20px 12px 12px;
  opacity: 0;
  transition: opacity 0.3s ease;
  
  .waterfall-item:hover & {
    opacity: 1;
  }
}

.image-info {
  color: white;
}

.image-title {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.image-dimensions {
  font-size: 12px;
  opacity: 0.8;
}

.load-status {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  color: #666;
  font-size: 14px;
  z-index: 10;
}

.back-to-top-btn {
  position: fixed;
  bottom: 24px;
  right: 24px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  color: white;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  z-index: 100;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 20px rgba(102, 126, 234, 0.5);
  }
  
  &:active {
    transform: translateY(-2px);
  }
  
  svg {
    fill: currentColor;
  }
}

@keyframes shimmer {
  0% {
    left: -100%;
  }
  100% {
    left: 100%;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
