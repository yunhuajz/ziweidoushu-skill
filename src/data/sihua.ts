// ============================================================================
// 四化表 - 根据年干确定四化星曜
// ============================================================================

import { Gan, SiHua } from '../types';

/** 四化定义 */
export interface SiHuaDefinition {
  lu: string;    // 化禄
  quan: string;  // 化权
  ke: string;    // 化科
  ji: string;    // 化忌
}

/** 四化表 - 根据年干查四化 */
export const SIHUA_TABLE: Record<Gan, SiHuaDefinition> = {
  '甲': { lu: '廉贞', quan: '破军', ke: '武曲', ji: '太阳' },
  '乙': { lu: '天机', quan: '天梁', ke: '紫微', ji: '太阴' },
  '丙': { lu: '天同', quan: '天机', ke: '文昌', ji: '廉贞' },
  '丁': { lu: '太阴', quan: '天同', ke: '天机', ji: '巨门' },
  '戊': { lu: '贪狼', quan: '太阴', ke: '右弼', ji: '天机' },
  '己': { lu: '武曲', quan: '贪狼', ke: '天梁', ji: '文曲' },
  '庚': { lu: '太阳', quan: '武曲', ke: '太阴', ji: '天同' },
  '辛': { lu: '巨门', quan: '太阳', ke: '文曲', ji: '文昌' },
  '壬': { lu: '天梁', quan: '紫微', ke: '左辅', ji: '武曲' },
  '癸': { lu: '破军', quan: '巨门', ke: '太阴', ji: '贪狼' }
};

/**
 * 获取年干的四化信息
 * @param yearGan 年干
 * @returns 四化定义
 */
export function getSiHua(yearGan: Gan): SiHuaDefinition {
  return SIHUA_TABLE[yearGan];
}

/**
 * 检查某星曜是否有四化
 * @param starName 星曜名称
 * @param yearGan 年干
 * @returns 四化类型或undefined
 */
export function getStarSiHua(starName: string, yearGan: Gan): SiHua | undefined {
  const sihua = SIHUA_TABLE[yearGan];
  if (sihua.lu === starName) return '禄';
  if (sihua.quan === starName) return '权';
  if (sihua.ke === starName) return '科';
  if (sihua.ji === starName) return '忌';
  return undefined;
}

/**
 * 获取四化星曜列表
 * @param yearGan 年干
 * @returns 四化星曜列表
 */
export function getSiHuaStars(yearGan: Gan): { star: string; sihua: SiHua }[] {
  const sihua = SIHUA_TABLE[yearGan];
  return [
    { star: sihua.lu, sihua: '禄' },
    { star: sihua.quan, sihua: '权' },
    { star: sihua.ke, sihua: '科' },
    { star: sihua.ji, sihua: '忌' }
  ];
}
