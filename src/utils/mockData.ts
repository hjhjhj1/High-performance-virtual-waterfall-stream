import type { WaterfallImage, MockImageConfig } from '../types';

/**
 * 模拟图片数据生成器
 * 用于生成符合要求的瀑布流图片数据
 */

// 默认配置
const DEFAULT_CONFIG: MockImageConfig = {
  minWidth: 200,
  maxWidth: 400,
  minHeightRatio: 0.75, // 4:3
  maxHeightRatio: 1.777 // 16:9
};

// 图片主题列表，用于生成多样化的图片
const IMAGE_THEMES = [
  'nature', 'city', 'architecture', 'people', 'animals',
  'food', 'travel', 'art', 'technology', 'fashion',
  'landscape', 'portrait', 'abstract', 'vintage', 'minimal'
];

// 图片标题模板
const TITLE_TEMPLATES = [
  '美丽的{theme}风景',
  '令人惊叹的{theme}照片',
  '精彩的{theme}瞬间',
  '精美的{theme}作品',
  '迷人的{theme}场景',
  '震撼的{theme}画面',
  '优雅的{theme}构图',
  '生动的{theme}记录'
];

// 图片描述模板
const DESCRIPTION_TEMPLATES = [
  '这是一张精美的{theme}图片，展示了丰富的细节和独特的视角。',
  '通过这张{theme}照片，我们可以感受到摄影师的匠心独运。',
  '这幅{theme}作品完美地捕捉了瞬间的美丽与永恒。',
  '这张{theme}图片呈现了令人难忘的视觉体验。',
  '精致的{theme}画面，展现了艺术与技术的完美结合。'
];

/**
 * 生成随机整数
 * @param min - 最小值
 * @param max - 最大值
 * @returns 随机整数
 */
const getRandomInt = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * 从数组中随机选择一个元素
 * @param array - 源数组
 * @returns 随机选择的元素
 */
const getRandomItem = <T>(array: T[]): T => {
  return array[Math.floor(Math.random() * array.length)];
};

/**
 * 生成单个模拟图片数据
 * @param id - 图片ID
 * @param config - 配置选项
 * @returns 模拟图片数据
 */
export const generateMockImage = (
  id: number,
  config: Partial<MockImageConfig> = {}
): WaterfallImage => {
  const mergedConfig = { ...DEFAULT_CONFIG, ...config };
  const theme = getRandomItem(IMAGE_THEMES);
  
  // 生成随机尺寸
  const originalWidth = getRandomInt(mergedConfig.minWidth, mergedConfig.maxWidth);
  const heightRatio = mergedConfig.minHeightRatio + Math.random() * (mergedConfig.maxHeightRatio - mergedConfig.minHeightRatio);
  const originalHeight = Math.round(originalWidth * heightRatio);
  
  // 生成标题和描述
  const titleTemplate = getRandomItem(TITLE_TEMPLATES);
  const descriptionTemplate = getRandomItem(DESCRIPTION_TEMPLATES);
  
  return {
    id,
    // 使用 picsum.photos 作为模拟图片源
    url: `https://picsum.photos/seed/${id}/${originalWidth}/${originalHeight}`,
    originalWidth,
    originalHeight,
    displayWidth: 0, // 初始为0，后续根据列宽计算
    displayHeight: 0, // 初始为0，后续根据列宽计算
    columnIndex: -1, // 初始为-1，后续分配列
    top: 0,
    left: 0,
    isLoaded: false,
    isLoading: false,
    isInViewport: false,
    title: titleTemplate.replace('{theme}', theme),
    description: descriptionTemplate.replace('{theme}', theme)
  };
};

/**
 * 批量生成模拟图片数据
 * @param count - 生成数量
 * @param startId - 起始ID
 * @param config - 配置选项
 * @returns 模拟图片数据数组
 */
export const generateMockImages = (
  count: number,
  startId: number = 1,
  config: Partial<MockImageConfig> = {}
): WaterfallImage[] => {
  const images: WaterfallImage[] = [];
  
  for (let i = 0; i < count; i++) {
    images.push(generateMockImage(startId + i, config));
  }
  
  return images;
};

/**
 * 异步模拟图片加载
 * 用于模拟网络请求延迟
 * @param image - 图片对象
 * @param minDelay - 最小延迟（毫秒
 * @param maxDelay - 最大延迟（毫秒）
 * @returns Promise<void>
 */
export const simulateImageLoad = (
  _image: WaterfallImage,
  minDelay: number = 500,
  maxDelay: number = 2000
): Promise<void> => {
  return new Promise((resolve) => {
    const delay = minDelay + Math.random() * (maxDelay - minDelay);
    setTimeout(resolve, delay);
  });
};

/**
 * 估算图片内存占用
 * 基于图片尺寸和格式估算内存占用
 * @param width - 图片宽度
 * @param height - 图片高度
 * @param bitsPerPixel - 每像素位数（默认24位，即RGB）
 * @returns 内存占用（MB）
 */
export const estimateImageMemory = (
  width: number,
  height: number,
  bitsPerPixel: number = 24
): number => {
  // 计算公式：(宽 × 高 × 每像素位数) / (8 × 1024 × 1024)
  // 8是字节转换，1024×1024是MB转换
  const bytes = (width * height * bitsPerPixel) / 8;
  return bytes / (1024 * 1024);
};
