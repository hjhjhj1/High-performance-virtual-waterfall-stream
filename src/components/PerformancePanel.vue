<template>
  <div class="performance-panel" :class="{ 'is-collapsed': isCollapsed }">
    <!-- 面板头部 -->
    <div class="panel-header" @click="toggleCollapse">
      <span class="panel-title">性能监控</span>
      <span class="collapse-icon">
        {{ isCollapsed ? '展开 ▼' : '收起 ▲' }}
      </span>
    </div>
    
    <!-- 面板内容 -->
    <div class="panel-content" v-show="!isCollapsed">
      <div class="metric-group">
        <!-- 渲染图片数 -->
        <div class="metric-item">
          <div class="metric-label">当前渲染图片数</div>
          <div class="metric-value">{{ performanceData.renderedImages }}</div>
          <div class="metric-bar">
            <div 
              class="metric-bar-fill"
              :style="{ width: `${Math.min(100, (performanceData.renderedImages / 100) * 100)}%` }"
            ></div>
          </div>
        </div>
        
        <!-- 加载中图片数 -->
        <div class="metric-item">
          <div class="metric-label">加载中图片数</div>
          <div class="metric-value loading-value">{{ performanceData.loadingImages }}</div>
          <div class="metric-bar">
            <div 
              class="metric-bar-fill loading-bar"
              :style="{ width: `${Math.min(100, (performanceData.loadingImages / 20) * 100)}%` }"
            ></div>
          </div>
        </div>
        
        <!-- 已加载图片数 -->
        <div class="metric-item">
          <div class="metric-label">已加载图片数</div>
          <div class="metric-value loaded-value">{{ performanceData.loadedImages }}</div>
          <div class="metric-bar">
            <div 
              class="metric-bar-fill loaded-bar"
              :style="{ width: `${Math.min(100, (performanceData.loadedImages / 1000) * 100)}%` }"
            ></div>
          </div>
        </div>
      </div>
      
      <div class="metric-group">
        <!-- 内存估算 -->
        <div class="metric-item">
          <div class="metric-label">内存估算</div>
          <div class="metric-value">{{ performanceData.memoryEstimate }} <span class="metric-unit">MB</span></div>
          <div class="metric-bar">
            <div 
              class="metric-bar-fill memory-bar"
              :style="{ width: `${Math.min(100, (performanceData.memoryEstimate / 500) * 100)}%` }"
            ></div>
          </div>
        </div>
        
        <!-- 滚动速度 -->
        <div class="metric-item">
          <div class="metric-label">滚动速度</div>
          <div class="metric-value">{{ performanceData.scrollSpeed }} <span class="metric-unit">px/s</span></div>
          <div class="metric-bar">
            <div 
              class="metric-bar-fill speed-bar"
              :style="{ width: `${Math.min(100, (performanceData.scrollSpeed / 3000) * 100)}%` }"
            ></div>
          </div>
        </div>
      </div>
      
      <div class="metric-group info-group">
        <!-- 当前列数 -->
        <div class="info-item">
          <span class="info-label">当前列数:</span>
          <span class="info-value">{{ performanceData.columnCount }}</span>
        </div>
        
        <!-- 滚动位置 -->
        <div class="info-item">
          <span class="info-label">滚动位置:</span>
          <span class="info-value">{{ Math.round(performanceData.scrollPosition) }} px</span>
        </div>
        
        <!-- 总图片数 -->
        <div class="info-item">
          <span class="info-label">总图片数:</span>
          <span class="info-value">{{ performanceData.totalImages.toLocaleString() }}</span>
        </div>
      </div>
      
      <!-- 性能提示 -->
      <div class="performance-tips" v-if="showTips">
        <div class="tip-item" v-if="performanceData.scrollSpeed > 2000">
          <span class="tip-icon">⚡</span>
          <span class="tip-text">快速滚动中，虚拟滚动正在优化性能</span>
        </div>
        <div class="tip-item" v-if="performanceData.memoryEstimate > 200">
          <span class="tip-icon">💡</span>
          <span class="tip-text">内存占用较高，但图片不会销毁以提升用户体验</span>
        </div>
        <div class="tip-item" v-if="performanceData.loadingImages > 10">
          <span class="tip-icon">⏳</span>
          <span class="tip-text">多张图片正在加载，请稍候</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import type { PerformanceData } from '../types';

// 定义Props
interface Props {
  performanceData: PerformanceData;
}

const props = defineProps<Props>();

// 响应式状态
const isCollapsed = ref(false);

// 计算属性
const showTips = computed(() => {
  return (
    props.performanceData.scrollSpeed > 2000 ||
    props.performanceData.memoryEstimate > 200 ||
    props.performanceData.loadingImages > 10
  );
});

// 方法
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};
</script>

<style scoped>
.performance-panel {
  position: fixed;
  top: 100px;
  right: 20px;
  width: 280px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
  backdrop-filter: blur(10px);
  z-index: 50;
  overflow: hidden;
  transition: all 0.3s ease;
  
  &.is-collapsed {
    width: 120px;
  }
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  cursor: pointer;
  user-select: none;
  transition: background 0.3s ease;
  
  &:hover {
    background: linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%);
  }
}

.panel-title {
  font-weight: 600;
  font-size: 14px;
}

.collapse-icon {
  font-size: 12px;
  opacity: 0.8;
}

.panel-content {
  padding: 16px;
}

.metric-group {
  margin-bottom: 16px;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.metric-item {
  margin-bottom: 12px;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.metric-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.metric-value {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 6px;
  
  &.loading-value {
    color: #f59e0b;
  }
  
  &.loaded-value {
    color: #10b981;
  }
}

.metric-unit {
  font-size: 12px;
  font-weight: 400;
  color: #666;
}

.metric-bar {
  height: 4px;
  background: #e5e7eb;
  border-radius: 2px;
  overflow: hidden;
}

.metric-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea, #764ba2);
  border-radius: 2px;
  transition: width 0.3s ease;
  
  &.loading-bar {
    background: linear-gradient(90deg, #fbbf24, #f59e0b);
  }
  
  &.loaded-bar {
    background: linear-gradient(90deg, #34d399, #10b981);
  }
  
  &.memory-bar {
    background: linear-gradient(90deg, #60a5fa, #3b82f6);
  }
  
  &.speed-bar {
    background: linear-gradient(90deg, #f472b6, #ec4899);
  }
}

.info-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid #e5e7eb;
}

.info-item {
  font-size: 12px;
  color: #666;
}

.info-value {
  color: #333;
  font-weight: 500;
}

.performance-tips {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid #e5e7eb;
}

.tip-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px;
  background: #f8fafc;
  border-radius: 6px;
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.tip-icon {
  font-size: 14px;
  flex-shrink: 0;
}

.tip-text {
  line-height: 1.4;
}
</style>
