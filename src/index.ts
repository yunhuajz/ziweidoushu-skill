// ============================================================================
// ziweidoushu-skill - 紫微斗数排盘与分析工具
// ============================================================================

// 类型导出
export * from './types';

// 数据模块导出
export * from './data';

// 日历模块导出
export * from './calendar/lunar';
export * from './calendar/solar-time';
export * from './calendar/ganzhi';

// 核心模块导出
export * from './core';

// 工具函数导出
export * from './utils';

// ============================================================================
// 主要API
// ============================================================================

import { ZiweiInput, ZiweiResult } from './types';
import { Calculator } from './core/Calculator';
import { ZiweiChart } from './core/ZiweiChart';

/**
 * 紫微斗数排盘 - 主要入口函数
 * @param input 排盘输入参数
 * @returns 排盘结果
 */
export function paiPan(input: ZiweiInput): ZiweiResult {
  const calculator = new Calculator(input);
  return calculator.calculate();
}

/**
 * 紫微斗数排盘 - 字符串输出
 * @param input 排盘输入参数
 * @returns 格式化字符串
 */
export function paiPanString(input: ZiweiInput): string {
  const chart = new ZiweiChart(input);
  return chart.toString();
}

/**
 * 使用城市名称进行紫微斗数排盘
 * @param year 年份
 * @param month 月份
 * @param day 日期
 * @param hour 小时
 * @param cityName 城市名称
 * @param options 其他选项
 * @returns 排盘结果
 */
export function paiPanByCity(
  year: number,
  month: number,
  day: number,
  hour: number,
  cityName: string,
  options?: {
    minute?: number;
    isLunar?: boolean;
    isLeapMonth?: boolean;
    isFemale?: boolean;
  }
): ZiweiResult {
  return paiPan({
    year,
    month,
    day,
    hour,
    minute: options?.minute,
    isLunar: options?.isLunar,
    isLeapMonth: options?.isLeapMonth,
    isFemale: options?.isFemale,
    location: { cityName }
  });
}

/**
 * 使用经纬度进行紫微斗数排盘
 * @param year 年份
 * @param month 月份
 * @param day 日期
 * @param hour 小时
 * @param longitude 经度
 * @param options 其他选项
 * @returns 排盘结果
 */
export function paiPanByLocation(
  year: number,
  month: number,
  day: number,
  hour: number,
  longitude: number,
  options?: {
    latitude?: number;
    minute?: number;
    isLunar?: boolean;
    isLeapMonth?: boolean;
    isFemale?: boolean;
  }
): ZiweiResult {
  return paiPan({
    year,
    month,
    day,
    hour,
    minute: options?.minute,
    isLunar: options?.isLunar,
    isLeapMonth: options?.isLeapMonth,
    isFemale: options?.isFemale,
    location: { longitude, latitude: options?.latitude }
  });
}

// ============================================================================
// 版本信息
// ============================================================================
export const VERSION = '1.0.0';
