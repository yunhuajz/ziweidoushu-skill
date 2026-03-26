// ============================================================================
// 紫微斗数核心排盘算法
// ============================================================================

import {
  Gan, Zhi, GanZhi, Palace, Star, DaXian, WuXingJu,
  ZiweiInput, ZiweiResult, LunarDate
} from '../types';
import {
  MAJOR_STARS, ZIWEI_GROUP, TIANFU_GROUP, STAR_POSITIONS,
  LUCUN_POSITION, TIANKUI_POSITION, TIANYUE_POSITION, TIANMA_POSITION,
  SIHUA_TABLE, getWuXingJu, getQiYunAge, getZiweiPosition,
  BRIGHTNESS_TABLE
} from '../data';
import { lunarToSolar, getLunarYearGanZhi } from '../calendar/lunar';
import { getTrueSolarTime, getLocationByCity } from '../calendar/solar-time';
import {
  getYearGanZhi, getMonthGan, getDayGanZhi, getHourGanZhi, getHourZhi
} from '../calendar/ganzhi';

// 十二地支顺序
const ZHI_LIST: Zhi[] = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

// 宫位名称
const PALACE_NAMES = [
  '命宫', '兄弟宫', '夫妻宫', '子女宫', '财帛宫', '疾厄宫',
  '迁移宫', '交友宫', '官禄宫', '田宅宫', '福德宫', '父母宫'
] as const;

// ============================================================================
// 核心计算类
// ============================================================================

export class Calculator {
  private input: ZiweiInput;
  private processedTime: {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    conversions: string[];
  };
  private siZhu: {
    nianZhu: GanZhi;
    yueZhu: GanZhi;
    riZhu: GanZhi;
    shiZhu: GanZhi;
  };

  constructor(input: ZiweiInput) {
    this.input = input;
    this.processedTime = this.processInput();
    this.siZhu = this.calculateSiZhu();
  }

  // ==========================================================================
  // 输入处理
  // ==========================================================================

  /**
   * 处理输入：农历转公历、真太阳时校正
   */
  private processInput() {
    const conversions: string[] = [];
    let { year, month, day, hour, minute = 0 } = this.input;

    // 1. 农历转公历
    if (this.input.isLunar) {
      const lunarDate: LunarDate = {
        year,
        month,
        day,
        isLeap: this.input.isLeapMonth || false
      };
      const solarDate = lunarToSolar(lunarDate);
      conversions.push(`农历${year}年${month}月${day}日 → 公历${solarDate.year}年${solarDate.month}月${solarDate.day}日`);
      year = solarDate.year;
      month = solarDate.month;
      day = solarDate.day;
    }

    // 2. 真太阳时校正
    if (this.input.location) {
      let longitude = this.input.location.longitude;

      // 如果有城市名，获取经纬度
      if (this.input.location.cityName) {
        const location = getLocationByCity(this.input.location.cityName);
        if (location) {
          longitude = location.longitude;
          conversions.push(`出生地点：${this.input.location.cityName}（经度${longitude}°）`);
        }
      }

      if (longitude !== undefined) {
        const trueSolar = getTrueSolarTime(
          { year, month, day, hour, minute },
          { longitude, latitude: this.input.location.latitude || 0 }
        );

        if (Math.abs(trueSolar.adjustmentMinutes) > 1) {
          const sign = trueSolar.adjustmentMinutes >= 0 ? '+' : '';
          conversions.push(`标准时间 ${hour}:${String(minute).padStart(2, '0')} → 真太阳时 ${trueSolar.hour}:${String(trueSolar.minute).padStart(2, '0')}（调整${sign}${Math.round(trueSolar.adjustmentMinutes)}分钟）`);
        }

        year = trueSolar.year;
        month = trueSolar.month;
        day = trueSolar.day;
        hour = trueSolar.hour;
        minute = trueSolar.minute;
      }
    }

    return { year, month, day, hour, minute, conversions };
  }

  /**
   * 计算四柱八字
   */
  private calculateSiZhu() {
    const { year, month, day, hour } = this.processedTime;

    // 年柱（农历年）
    const nianZhu = getYearGanZhi(year);

    // 月柱
    const yueZhi = this.getMonthZhiBySolarTerm(year, month, day);
    const yueGan = getMonthGan(nianZhu.gan, yueZhi);

    // 日柱
    const riZhu = getDayGanZhi(year, month, day);

    // 时柱
    const shiZhu = getHourGanZhi(riZhu.gan, hour);

    return {
      nianZhu,
      yueZhu: { gan: yueGan, zhi: yueZhi },
      riZhu,
      shiZhu
    };
  }

  /**
   * 根据节气获取月支（简化版）
   */
  private getMonthZhiBySolarTerm(year: number, month: number, day: number): Zhi {
    const solarTerms = [
      { month: 2, day: 4, zhi: '寅' as Zhi },   // 立春
      { month: 3, day: 6, zhi: '卯' as Zhi },   // 惊蛰
      { month: 4, day: 5, zhi: '辰' as Zhi },   // 清明
      { month: 5, day: 6, zhi: '巳' as Zhi },   // 立夏
      { month: 6, day: 6, zhi: '午' as Zhi },   // 芒种
      { month: 7, day: 7, zhi: '未' as Zhi },   // 小暑
      { month: 8, day: 8, zhi: '申' as Zhi },   // 立秋
      { month: 9, day: 8, zhi: '酉' as Zhi },   // 白露
      { month: 10, day: 9, zhi: '戌' as Zhi },  // 寒露
      { month: 11, day: 7, zhi: '亥' as Zhi },  // 立冬
      { month: 12, day: 7, zhi: '子' as Zhi }, // 大雪
      { month: 1, day: 6, zhi: '丑' as Zhi },   // 小寒
    ];

    for (let i = solarTerms.length - 1; i >= 0; i--) {
      const term = solarTerms[i];
      if (month > term.month || (month === term.month && day >= term.day)) {
        return term.zhi;
      }
    }

    return '丑' as Zhi;
  }

  // ==========================================================================
  // 命宫身宫计算
  // ==========================================================================

  /**
   * 计算命宫位置
   * 公式：寅宫起正月，逆数至生月，再顺数至生时
   */
  calculateMingGong(): number {
    const yueZhiIndex = ZHI_LIST.indexOf(this.siZhu.yueZhu.zhi);
    const zhengYueIndex = ZHI_LIST.indexOf('寅');
    const shengShiIndex = ZHI_LIST.indexOf(getHourZhi(this.processedTime.hour));

    // 寅宫起正月（寅=0，卯=1...）
    // 逆数至生月：从寅开始，逆数到生月
    const yinIndex = ZHI_LIST.indexOf('寅');
    const yueOffset = (yinIndex - yueZhiIndex + 12) % 12;

    // 再顺数至生时
    const mingGong = (yueOffset + shengShiIndex) % 12;

    return mingGong;
  }

  /**
   * 计算身宫位置
   * 公式：寅宫起正月，顺数至生月，再顺数至生时
   */
  calculateShenGong(): number {
    const yueZhiIndex = ZHI_LIST.indexOf(this.siZhu.yueZhu.zhi);
    const zhengYueIndex = ZHI_LIST.indexOf('寅');
    const shengShiIndex = ZHI_LIST.indexOf(getHourZhi(this.processedTime.hour));

    // 寅宫起正月，顺数至生月
    const yueOffset = (yueZhiIndex - zhengYueIndex + 12) % 12;

    // 再顺数至生时
    const shenGong = (yueOffset + shengShiIndex) % 12;

    return shenGong;
  }

  // ==========================================================================
  // 十二宫排列
  // ==========================================================================

  /**
   * 排列十二宫
   * 以命宫为起点，逆时针排列
   */
  arrangePalaces(mingGong: number): Palace[] {
    const palaces: Palace[] = [];

    for (let i = 0; i < 12; i++) {
      const palaceIndex = (mingGong + i) % 12;
      const zhi = ZHI_LIST[palaceIndex];

      // 计算宫位天干（五虎遁）
      const gan = this.calculatePalaceGan(zhi);

      palaces.push({
        index: palaceIndex,
        name: PALACE_NAMES[i] as typeof PALACE_NAMES[number],
        zhi,
        gan,
        stars: []
      });
    }

    return palaces;
  }

  /**
   * 计算宫位天干（五虎遁）
   * 甲己之年丙作首，乙庚之岁戊为头，丙辛必定寻庚起，丁壬壬位顺行流，戊癸甲寅求
   */
  private calculatePalaceGan(zhi: Zhi): Gan {
    const yearGan = this.siZhu.nianZhu.gan;
    const yinGan = this.getWuHuDunStart(yearGan);

    // 从寅宫开始顺排
    const yinIndex = ZHI_LIST.indexOf('寅');
    const zhiIndex = ZHI_LIST.indexOf(zhi);
    const offset = (zhiIndex - yinIndex + 12) % 12;

    const ganList: Gan[] = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    const yinGanIndex = ganList.indexOf(yinGan);
    const ganIndex = (yinGanIndex + offset) % 10;

    return ganList[ganIndex];
  }

  /**
   * 五虎遁 - 获取寅宫起始天干
   */
  private getWuHuDunStart(yearGan: Gan): Gan {
    const map: Record<Gan, Gan> = {
      '甲': '丙', '己': '丙',
      '乙': '戊', '庚': '戊',
      '丙': '庚', '辛': '庚',
      '丁': '壬', '壬': '壬',
      '戊': '甲', '癸': '甲'
    };
    return map[yearGan];
  }

  // ==========================================================================
  // 星曜安置
  // ==========================================================================

  /**
   * 安置主星
   */
  placeMajorStars(palaces: Palace[], wuXingJu: WuXingJu): Palace[] {
    // 1. 确定紫微星位置
    const lunarDay = this.input.isLunar ? this.input.day : this.getLunarDay();
    const ziweiZhi = getZiweiPosition(wuXingJu, lunarDay);
    const ziweiIndex = ZHI_LIST.indexOf(ziweiZhi as Zhi);

    // 2. 安紫微系星曜
    const ziweiStars = ['紫微', '天机', '太阳', '武曲', '天同', '廉贞'];
    const ziweiPositions = [0, -1, 1, 2, 3, 4]; // 相对紫微的位置偏移

    for (let i = 0; i < ziweiStars.length; i++) {
      const starName = ziweiStars[i];
      const offset = ziweiPositions[i];
      const palaceIndex = (ziweiIndex + offset + 12) % 12;
      const brightness = BRIGHTNESS_TABLE[starName]?.[palaces[palaceIndex].zhi];

      palaces[palaceIndex].stars.push({
        name: starName,
        type: 'major',
        brightness
      });
    }

    // 3. 安天府系星曜（天府在紫微对宫）
    const tianfuIndex = (ziweiIndex + 6) % 12;
    const tianfuStars = ['天府', '太阴', '贪狼', '巨门', '天相', '天梁', '七杀', '破军'];
    const tianfuPositions = [0, -1, 1, 2, 3, 4, 5, 6]; // 相对天府的位置偏移

    for (let i = 0; i < tianfuStars.length; i++) {
      const starName = tianfuStars[i];
      const offset = tianfuPositions[i];
      const palaceIndex = (tianfuIndex + offset + 12) % 12;
      const brightness = BRIGHTNESS_TABLE[starName]?.[palaces[palaceIndex].zhi];

      // 检查是否已存在（防止重复）
      const exists = palaces[palaceIndex].stars.some(s => s.name === starName);
      if (!exists) {
        palaces[palaceIndex].stars.push({
          name: starName,
          type: 'major',
          brightness
        });
      }
    }

    return palaces;
  }

  /**
   * 获取农历日期（简化处理，实际需要更精确的转换）
   */
  private getLunarDay(): number {
    // 这里简化处理，实际应该根据公历日期精确计算农历日期
    // 暂时返回公历日期的映射
    return Math.min(this.processedTime.day, 30);
  }

  /**
   * 安置辅星
   */
  placeAuxStars(palaces: Palace[]): Palace[] {
    const yearGan = this.siZhu.nianZhu.gan;
    const yearZhi = this.siZhu.nianZhu.zhi;
    const hourZhi = getHourZhi(this.processedTime.hour);
    const month = this.input.isLunar ? this.input.month : 1; // 简化处理

    // 1. 安左辅（辰上顺数至生月）
    const zuoFuIndex = (ZHI_LIST.indexOf('辰') + month - 1) % 12;
    palaces[zuoFuIndex].stars.push({
      name: '左辅',
      type: 'aux',
      brightness: BRIGHTNESS_TABLE['左辅']?.[palaces[zuoFuIndex].zhi]
    });

    // 2. 安右弼（戌上逆数至生月）
    const youBiIndex = (ZHI_LIST.indexOf('戌') - (month - 1) + 12) % 12;
    palaces[youBiIndex].stars.push({
      name: '右弼',
      type: 'aux',
      brightness: BRIGHTNESS_TABLE['右弼']?.[palaces[youBiIndex].zhi]
    });

    // 3. 安文昌（戌上顺数至生时）
    const wenChangIndex = (ZHI_LIST.indexOf('戌') + ZHI_LIST.indexOf(hourZhi)) % 12;
    palaces[wenChangIndex].stars.push({
      name: '文昌',
      type: 'aux',
      brightness: BRIGHTNESS_TABLE['文昌']?.[palaces[wenChangIndex].zhi]
    });

    // 4. 安文曲（辰上逆数至生时）
    const wenQuIndex = (ZHI_LIST.indexOf('辰') - ZHI_LIST.indexOf(hourZhi) + 12) % 12;
    palaces[wenQuIndex].stars.push({
      name: '文曲',
      type: 'aux',
      brightness: BRIGHTNESS_TABLE['文曲']?.[palaces[wenQuIndex].zhi]
    });

    // 5. 安天魁（年干定）
    const tianKuiZhi = TIANKUI_POSITION[yearGan];
    if (tianKuiZhi) {
      const tianKuiIndex = ZHI_LIST.indexOf(tianKuiZhi as Zhi);
      palaces[tianKuiIndex].stars.push({
        name: '天魁',
        type: 'aux',
        brightness: BRIGHTNESS_TABLE['天魁']?.[palaces[tianKuiIndex].zhi]
      });
    }

    // 6. 安天钺（年干定）
    const tianYueZhi = TIANYUE_POSITION[yearGan];
    if (tianYueZhi) {
      const tianYueIndex = ZHI_LIST.indexOf(tianYueZhi as Zhi);
      palaces[tianYueIndex].stars.push({
        name: '天钺',
        type: 'aux',
        brightness: BRIGHTNESS_TABLE['天钺']?.[palaces[tianYueIndex].zhi]
      });
    }

    // 7. 安禄存（年干定）
    const luCunZhi = LUCUN_POSITION[yearGan];
    if (luCunZhi) {
      const luCunIndex = ZHI_LIST.indexOf(luCunZhi as Zhi);
      palaces[luCunIndex].stars.push({
        name: '禄存',
        type: 'aux',
        brightness: BRIGHTNESS_TABLE['禄存']?.[palaces[luCunIndex].zhi]
      });

      // 8. 安擎羊（禄存前一位）
      const qingYangIndex = (luCunIndex - 1 + 12) % 12;
      palaces[qingYangIndex].stars.push({
        name: '擎羊',
        type: 'aux',
        brightness: BRIGHTNESS_TABLE['擎羊']?.[palaces[qingYangIndex].zhi]
      });

      // 9. 安陀罗（禄存后一位）
      const tuoLuoIndex = (luCunIndex + 1) % 12;
      palaces[tuoLuoIndex].stars.push({
        name: '陀罗',
        type: 'aux',
        brightness: BRIGHTNESS_TABLE['陀罗']?.[palaces[tuoLuoIndex].zhi]
      });
    }

    // 10. 安天马（年支定）
    const tianMaZhi = TIANMA_POSITION[yearZhi];
    if (tianMaZhi) {
      const tianMaIndex = ZHI_LIST.indexOf(tianMaZhi as Zhi);
      palaces[tianMaIndex].stars.push({
        name: '天马',
        type: 'aux',
        brightness: BRIGHTNESS_TABLE['天马']?.[palaces[tianMaIndex].zhi]
      });
    }

    return palaces;
  }

  /**
   * 标记四化
   */
  markSiHua(palaces: Palace[]): Palace[] {
    const yearGan = this.siZhu.nianZhu.gan;
    const siHua = SIHUA_TABLE[yearGan];

    for (const palace of palaces) {
      for (const star of palace.stars) {
        if (siHua.lu === star.name) {
          star.sihua = '禄';
        } else if (siHua.quan === star.name) {
          star.sihua = '权';
        } else if (siHua.ke === star.name) {
          star.sihua = '科';
        } else if (siHua.ji === star.name) {
          star.sihua = '忌';
        }
      }
    }

    return palaces;
  }

  // ==========================================================================
  // 大限排列
  // ==========================================================================

  /**
   * 排列大限
   */
  calculateDaXian(mingGong: number, wuXingJu: WuXingJu, isFemale: boolean): DaXian[] {
    const daXian: DaXian[] = [];
    const qiYunAge = getQiYunAge(wuXingJu);

    // 判断顺逆：阳男阴女顺行，阴男阳女逆行
    const yearGan = this.siZhu.nianZhu.gan;
    const isYangGan = ['甲', '丙', '戊', '庚', '壬'].includes(yearGan);
    const isForward = (isYangGan && !isFemale) || (!isYangGan && isFemale);

    for (let i = 0; i < 12; i++) {
      const palaceIndex = isForward
        ? (mingGong + i) % 12
        : (mingGong - i + 12) % 12;

      const startAge = qiYunAge + i * 10;
      const endAge = startAge + 9;

      // 找到对应的宫位
      const palaceZhi = ZHI_LIST[palaceIndex];
      const palaceGan = this.calculatePalaceGan(palaceZhi);

      daXian.push({
        palaceIndex,
        palaceName: PALACE_NAMES.find((_, idx) => {
          const idxPalaceIndex = (mingGong + idx) % 12;
          return idxPalaceIndex === palaceIndex;
        }) || '命宫',
        ganZhi: { gan: palaceGan, zhi: palaceZhi },
        startAge,
        endAge,
        direction: isForward ? 'forward' : 'backward'
      });
    }

    return daXian;
  }

  // ==========================================================================
  // 完整排盘
  // ==========================================================================

  /**
   * 执行完整排盘
   */
  calculate(): ZiweiResult {
    // 1. 计算命宫身宫
    const mingGong = this.calculateMingGong();
    const shenGong = this.calculateShenGong();

    // 2. 排列十二宫
    let palaces = this.arrangePalaces(mingGong);

    // 标记命宫身宫
    palaces[mingGong].isMingGong = true;
    palaces[shenGong].isShenGong = true;

    // 3. 确定五行局
    const mingGongGan = palaces[mingGong].gan;
    const mingGongZhi = palaces[mingGong].zhi;
    const wuXingJu = getWuXingJu(mingGongGan, mingGongZhi);

    // 4. 安置主星
    palaces = this.placeMajorStars(palaces, wuXingJu);

    // 5. 安置辅星
    palaces = this.placeAuxStars(palaces);

    // 6. 标记四化
    palaces = this.markSiHua(palaces);

    // 7. 计算大限
    const daXian = this.calculateDaXian(mingGong, wuXingJu, this.input.isFemale || false);

    return {
      mingGong,
      shenGong,
      wuXingJu,
      siZhu: this.siZhu,
      palaces,
      daXian,
      conversions: this.processedTime.conversions
    };
  }
}
