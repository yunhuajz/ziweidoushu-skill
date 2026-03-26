// ============================================================================
// 紫微斗数测试用例
// ============================================================================

import { paiPan, Calculator, ZiweiChart } from '../src';
import { getWuXingJu, getZiweiPosition } from '../src/data';

describe('紫微斗数排盘测试', () => {
  // 测试五行局查表
  describe('五行局查表', () => {
    test('甲子命宫应为水二局', () => {
      const ju = getWuXingJu('甲', '子');
      expect(ju).toBe('水二局');
    });

    test('丙寅命宫应为火六局', () => {
      const ju = getWuXingJu('丙', '寅');
      expect(ju).toBe('火六局');
    });

    test('戊辰命宫应为木三局', () => {
      const ju = getWuXingJu('戊', '辰');
      expect(ju).toBe('木三局');
    });
  });

  // 测试紫微星定位
  describe('紫微星定位', () => {
    test('水二局初一，紫微在午', () => {
      const zhi = getZiweiPosition('水二局', 1);
      expect(zhi).toBe('午');
    });

    test('水二局十五，紫微在辰', () => {
      const zhi = getZiweiPosition('水二局', 15);
      expect(zhi).toBe('辰');
    });

    test('火六局初一，紫微在戌', () => {
      const zhi = getZiweiPosition('火六局', 1);
      expect(zhi).toBe('戌');
    });
  });

  // 测试命宫计算
  describe('命宫计算', () => {
    test('寅月子时，命宫在寅', () => {
      const calculator = new Calculator({
        year: 2024,
        month: 2,  // 立春后，寅月
        day: 10,
        hour: 0    // 子时
      });
      const mingGong = calculator.calculateMingGong();
      // 寅起正月逆数到寅（0位），再顺数到子（0位）= 寅（0位）
      expect(mingGong).toBe(0);
    });
  });

  // 测试完整排盘
  describe('完整排盘', () => {
    test('基础排盘返回完整结果', () => {
      const result = paiPan({
        year: 1990,
        month: 5,
        day: 15,
        hour: 12,
        isFemale: false
      });

      expect(result).toHaveProperty('mingGong');
      expect(result).toHaveProperty('shenGong');
      expect(result).toHaveProperty('wuXingJu');
      expect(result).toHaveProperty('siZhu');
      expect(result).toHaveProperty('palaces');
      expect(result).toHaveProperty('daXian');

      expect(result.palaces).toHaveLength(12);
      expect(result.daXian).toHaveLength(12);
    });

    test('每个宫位都有星曜', () => {
      const result = paiPan({
        year: 1985,
        month: 3,
        day: 20,
        hour: 8,
        isFemale: true
      });

      const totalStars = result.palaces.reduce((sum, p) => sum + p.stars.length, 0);
      expect(totalStars).toBeGreaterThan(14); // 至少14主星+若干辅星
    });

    test('紫微星必定存在', () => {
      const result = paiPan({
        year: 2000,
        month: 1,
        day: 1,
        hour: 0
      });

      let hasZiwei = false;
      for (const palace of result.palaces) {
        if (palace.stars.some(s => s.name === '紫微')) {
          hasZiwei = true;
          break;
        }
      }
      expect(hasZiwei).toBe(true);
    });

    test('四化星曜数量正确', () => {
      const result = paiPan({
        year: 1990,
        month: 6,
        day: 10,
        hour: 14
      });

      const sihuaStars = result.palaces.flatMap(p =>
        p.stars.filter(s => s.sihua)
      );

      expect(sihuaStars).toHaveLength(4); // 四化=4颗星
    });
  });

  // 测试大限排列
  describe('大限排列', () => {
    test('阳男顺行', () => {
      // 甲年生男（阳男）应顺行
      const result = paiPan({
        year: 1984,  // 甲子年
        month: 2,
        day: 4,
        hour: 12,
        isFemale: false
      });

      // 检查第一限是否是命宫
      expect(result.daXian[0].palaceIndex).toBe(result.mingGong);
      // 检查方向
      expect(result.daXian[0].direction).toBe('forward');
    });

    test('阴女顺行', () => {
      // 乙年生女（阴女）应顺行
      const result = paiPan({
        year: 1985,  // 乙丑年
        month: 2,
        day: 4,
        hour: 12,
        isFemale: true
      });

      expect(result.daXian[0].direction).toBe('forward');
    });

    test('起运年龄正确', () => {
      const result = paiPan({
        year: 1990,
        month: 5,
        day: 15,
        hour: 12
      });

      const qiYunAge = parseInt(result.wuXingJu.charAt(1)); // 水"二"局取2
      expect(result.daXian[0].startAge).toBe(qiYunAge);
    });
  });

  // 测试 ZiweiChart 类
  describe('ZiweiChart 类', () => {
    test('可以查找星曜位置', () => {
      const chart = new ZiweiChart({
        year: 1995,
        month: 8,
        day: 20,
        hour: 14
      });

      const ziwei = chart.findStar('紫微');
      expect(ziwei).not.toBeNull();
      expect(ziwei?.star.name).toBe('紫微');
      expect(ziwei?.palace).toBeDefined();
    });

    test('可以获取当前大限', () => {
      const chart = new ZiweiChart({
        year: 2000,
        month: 1,
        day: 1,
        hour: 0
      });

      const daXian = chart.getCurrentDaXian(30);
      expect(daXian).not.toBeNull();
      expect(daXian?.startAge).toBeLessThanOrEqual(30);
      expect(daXian?.endAge).toBeGreaterThanOrEqual(30);
    });

    test('可以生成字符串输出', () => {
      const chart = new ZiweiChart({
        year: 1990,
        month: 5,
        day: 15,
        hour: 12
      });

      const output = chart.toString();
      expect(output).toContain('紫微斗数');
      expect(output).toContain('命宫');
      expect(output).toContain('五行局');
    });
  });
});
