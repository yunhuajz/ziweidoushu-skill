// ============================================================================
// 工具函数
// ============================================================================

import { Zhi, Gan } from '../types';

// 十二地支
const ZHI_LIST: Zhi[] = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

// 十天干
const GAN_LIST: Gan[] = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];

/**
 * 获取地支索引
 */
export function getZhiIndex(zhi: Zhi): number {
  return ZHI_LIST.indexOf(zhi);
}

/**
 * 根据索引获取地支
 */
export function getZhiByIndex(index: number): Zhi {
  return ZHI_LIST[(index + 12) % 12];
}

/**
 * 获取天干索引
 */
export function getGanIndex(gan: Gan): number {
  return GAN_LIST.indexOf(gan);
}

/**
 * 根据索引获取天干
 */
export function getGanByIndex(index: number): Gan {
  return GAN_LIST[(index + 10) % 10];
}

/**
 * 地支顺数n位
 */
export function forwardZhi(zhi: Zhi, n: number): Zhi {
  return getZhiByIndex(getZhiIndex(zhi) + n);
}

/**
 * 地支逆数n位
 */
export function backwardZhi(zhi: Zhi, n: number): Zhi {
  return getZhiByIndex(getZhiIndex(zhi) - n);
}

/**
 * 天干顺数n位
 */
export function forwardGan(gan: Gan, n: number): Gan {
  return getGanByIndex(getGanIndex(gan) + n);
}

/**
 * 天干逆数n位
 */
export function backwardGan(gan: Gan, n: number): Gan {
  return getGanByIndex(getGanIndex(gan) - n);
}

/**
 * 判断天干阴阳
 */
export function isYangGan(gan: Gan): boolean {
  return ['甲', '丙', '戊', '庚', '壬'].includes(gan);
}

/**
 * 判断地支阴阳
 */
export function isYangZhi(zhi: Zhi): boolean {
  return ['子', '寅', '辰', '午', '申', '戌'].includes(zhi);
}

/**
 * 格式化年龄范围
 */
export function formatAgeRange(startAge: number, endAge: number): string {
  return `${startAge}-${endAge}岁`;
}

/**
 * 获取生肖
 */
export function getShengXiao(zhi: Zhi): string {
  const map: Record<Zhi, string> = {
    '子': '鼠', '丑': '牛', '寅': '虎', '卯': '兔',
    '辰': '龙', '巳': '蛇', '午': '马', '未': '羊',
    '申': '猴', '酉': '鸡', '戌': '狗', '亥': '猪'
  };
  return map[zhi];
}
