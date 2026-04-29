<template>
  <div class="app-container">
    <header class="app-header">
      <h1>高性能虚拟瀑布流</h1>
      <p>支持10万+图片流畅滚动</p>
    </header>
    
    <VirtualWaterfall 
      :total-images="100000"
      :page-size="50"
      @image-click="handleImageClick"
    />
    
    <!-- 图片放大查看器 -->
    <ImageViewer 
      v-if="selectedImage"
      :image="selectedImage"
      @close="handleCloseViewer"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import VirtualWaterfall from './components/VirtualWaterfall.vue';
import ImageViewer from './components/ImageViewer.vue';
import type { WaterfallImage } from './types';

// 选中的图片，用于放大查看
const selectedImage = ref<WaterfallImage | null>(null);

/**
 * 处理图片点击事件
 * @param image - 被点击的图片对象
 */
const handleImageClick = (image: WaterfallImage) => {
  selectedImage.value = image;
};

/**
 * 关闭图片查看器
 */
const handleCloseViewer = () => {
  selectedImage.value = null;
};
</script>

<style scoped>
.app-container {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  text-align: center;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.app-header h1 {
  font-size: 2rem;
  margin-bottom: 8px;
}

.app-header p {
  font-size: 1rem;
  opacity: 0.9;
}
</style>
