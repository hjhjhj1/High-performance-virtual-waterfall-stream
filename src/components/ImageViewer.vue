<template>
  <div 
    class="image-viewer-overlay" 
    @click.self="handleClose"
    @keydown="handleKeydown"
    tabindex="0"
    ref="overlayRef"
  >
    <!-- 关闭按钮 -->
    <button 
      class="close-btn" 
      @click="handleClose"
      aria-label="关闭"
    >
      <svg viewBox="0 0 24 24" width="24" height="24">
        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
      </svg>
    </button>
    
    <!-- 图片内容 -->
    <div class="image-container">
      <img
        :src="image.url"
        :alt="image.title"
        class="viewer-image"
        @load="handleImageLoad"
        @error="handleImageError"
      />
      
      <!-- 加载指示器 -->
      <div class="loading-indicator" v-if="isLoading">
        <div class="loading-spinner"></div>
        <span>图片加载中...</span>
      </div>
      
      <!-- 加载失败提示 -->
      <div class="error-indicator" v-if="hasError">
        <div class="error-icon">⚠️</div>
        <span>图片加载失败</span>
      </div>
    </div>
    
    <!-- 图片信息 -->
    <div class="image-info-panel">
      <div class="info-title">{{ image.title }}</div>
      <div class="info-description">{{ image.description }}</div>
      <div class="info-details">
        <span class="detail-item">
          <strong>原始尺寸:</strong> {{ image.originalWidth }} × {{ image.originalHeight }} px
        </span>
        <span class="detail-item">
          <strong>显示尺寸:</strong> {{ Math.round(image.displayWidth) }} × {{ Math.round(image.displayHeight) }} px
        </span>
        <span class="detail-item">
          <strong>图片ID:</strong> #{{ image.id }}
        </span>
      </div>
    </div>
    
    <!-- 导航提示 -->
    <div class="navigation-hint">
      <span>按 ESC 或点击背景关闭</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import type { ImageViewerProps, ImageViewerEmits } from '../types';

// 定义Props并解构image
const { image } = defineProps<ImageViewerProps>();

// 定义Emits
const emit = defineEmits<ImageViewerEmits>();

// 响应式状态
const isLoading = ref(true);
const hasError = ref(false);
const overlayRef = ref<HTMLElement | null>(null);

// 方法
const handleClose = () => {
  emit('close');
};

const handleImageLoad = () => {
  isLoading.value = false;
  hasError.value = false;
};

const handleImageError = () => {
  isLoading.value = false;
  hasError.value = true;
};

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    handleClose();
  }
};

// 生命周期钩子
onMounted(() => {
  // 自动聚焦到覆盖层，以便键盘事件能被捕获
  if (overlayRef.value) {
    overlayRef.value.focus();
  }
  
  // 阻止背景滚动
  document.body.style.overflow = 'hidden';
});

onUnmounted(() => {
  // 恢复背景滚动
  document.body.style.overflow = '';
});
</script>

<style scoped>
.image-viewer-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
  outline: none;
}

.close-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s ease, transform 0.3s ease;
  z-index: 10;
  
  &:hover {
    background: rgba(255, 255, 255, 0.2);
    transform: scale(1.1);
  }
  
  svg {
    fill: currentColor;
  }
}

.image-container {
  position: relative;
  max-width: 90vw;
  max-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: scaleIn 0.3s ease;
}

.viewer-image {
  max-width: 100%;
  max-height: 70vh;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

.loading-indicator,
.error-indicator {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: white;
  font-size: 16px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.error-icon {
  font-size: 40px;
}

.image-info-panel {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
  padding: 30px 40px 20px;
  color: white;
  animation: slideUp 0.3s ease;
}

.info-title {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 8px;
}

.info-description {
  font-size: 14px;
  opacity: 0.8;
  margin-bottom: 16px;
  line-height: 1.5;
}

.info-details {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.detail-item {
  font-size: 13px;
  opacity: 0.7;
  
  strong {
    opacity: 1;
    font-weight: 500;
  }
}

.navigation-hint {
  position: absolute;
  bottom: 10px;
  left: 50%;
  transform: translateX(-50%);
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
