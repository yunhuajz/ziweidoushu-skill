// ============================================================================
// 紫微斗数命盘主类
// ============================================================================

import { ZiweiInput, ZiweiResult } from '../types';
import { Calculator } from './Calculator';

export class ZiweiChart {
  private input: ZiweiInput;
  private result: ZiweiResult;

  constructor(input: ZiweiInput) {
    this.input = input;
    const calculator = new Calculator(input);
    this.result = calculator.calculate();
  }

  /**
   * 获取排盘结果
   */
  getResult(): ZiweiResult {
    return this.result;
  }

  /**
   * 获取命宫信息
   */
  getMingGong() {
    return this.result.palaces[this.result.mingGong];
  }

  /**
   * 获取身宫信息
   */
  getShenGong() {
    return this.result.palaces[this.result.shenGong];
  }

  /**
   * 获取当前大限（根据年龄）
   */
  getCurrentDaXian(age: number) {
    return this.result.daXian.find(dx => age >= dx.startAge && age <= dx.endAge);
  }

  /**
   * 查找星曜所在宫位
   */
  findStar(starName: string) {
    for (const palace of this.result.palaces) {
      const star = palace.stars.find(s => s.name === starName);
      if (star) {
        return { palace, star };
      }
    }
    return null;
  }

  /**
   * 获取四化星曜
   */
  getSiHuaStars() {
    const result: { star: string; sihua: string; palace: string }[] = [];

    for (const palace of this.result.palaces) {
      for (const star of palace.stars) {
        if (star.sihua) {
          result.push({
            star: star.name,
            sihua: star.sihua,
            palace: palace.name
          });
        }
      }
    }

    return result;
  }

  /**
   * 格式化输出命盘
   */
  toString(): string {
    const { wuXingJu, mingGong, shenGong, siZhu, palaces, daXian, conversions } = this.result;

    let output = '';

    // 时间转换信息
    if (conversions && conversions.length > 0) {
      output += `\n═══════════════════════════════════════════════════════════\n`;
      output += `                        时 间 转 换\n`;
      output += `═══════════════════════════════════════════════════════════\n`;
      conversions.forEach(c => {
        output += `  • ${c}\n`;
      });
    }

    // 基本信息
    output += `\n═══════════════════════════════════════════════════════════\n`;
    output += `                      紫 微 斗 数 命 盘\n`;
    output += `═══════════════════════════════════════════════════════════\n`;
    output += `\n【基本信息】\n`;
    output += `  五行局：${wuXingJu}\n`;
    output += `  命宫：${palaces[mingGong].gan}${palaces[mingGong].zhi}宫 (${mingGong + 1}号宫)\n`;
    output += `  身宫：${palaces[shenGong].gan}${palaces[shenGong].zhi}宫 (${shenGong + 1}号宫)\n`;

    // 四柱
    output += `\n【四柱八字】\n`;
    output += `  年柱：${siZhu.nianZhu.gan}${siZhu.nianZhu.zhi}\n`;
    output += `  月柱：${siZhu.yueZhu.gan}${siZhu.yueZhu.zhi}\n`;
    output += `  日柱：${siZhu.riZhu.gan}${siZhu.riZhu.zhi}\n`;
    output += `  时柱：${siZhu.shiZhu.gan}${siZhu.shiZhu.zhi}\n`;

    // 十二宫
    output += `\n【十二宫】\n`;
    output += `───────────────────────────────────────────────────────────\n`;
    output += `  宫号 │ 宫位     │ 干支 │ 星曜\n`;
    output += `───────────────────────────────────────────────────────────\n`;

    // 按地支顺序输出
    const zhiOrder = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
    for (const zhi of zhiOrder) {
      const palace = palaces.find(p => p.zhi === zhi);
      if (palace) {
        const marker = palace.isMingGong ? '(命)' : palace.isShenGong ? '(身)' : '    ';
        const starsStr = palace.stars.map(s => {
          let str = s.name;
          if (s.brightness) str += `(${s.brightness})`;
          if (s.sihua) str += `[${s.sihua}]`;
          return str;
        }).join('、');

        output += `  ${palace.index + 1}号  │ ${marker}${palace.name.padEnd(6)} │ ${palace.gan}${palace.zhi} │ ${starsStr}\n`;
      }
    }

    output += `───────────────────────────────────────────────────────────\n`;

    // 大限
    output += `\n【大限】\n`;
    output += `  方向：${daXian[0].direction === 'forward' ? '阳男阴女顺行' : '阴男阳女逆行'}\n`;
    output += `  `;
    for (const dx of daXian.slice(0, 6)) {
      output += `${dx.palaceName.replace('宫', '')}(${dx.startAge}-${dx.endAge}) `;
    }
    output += `\n  `;
    for (const dx of daXian.slice(6)) {
      output += `${dx.palaceName.replace('宫', '')}(${dx.startAge}-${dx.endAge}) `;
    }
    output += `\n`;

    // 四化
    const sihuaStars = this.getSiHuaStars();
    if (sihuaStars.length > 0) {
      output += `\n【四化】\n`;
      sihuaStars.forEach(s => {
        output += `  ${s.star} → ${s.sihua} (${s.palace})\n`;
      });
    }

    return output;
  }
}
