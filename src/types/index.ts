// ============================================================================
// 紫微斗数基础类型定义
// ============================================================================

/** 天干 */
export type Gan = '甲' | '乙' | '丙' | '丁' | '戊' | '己' | '庚' | '辛' | '壬' | '癸';

/** 地支 */
export type Zhi = '子' | '丑' | '寅' | '卯' | '辰' | '巳' | '午' | '未' | '申' | '酉' | '戌' | '亥';

/** 五行 */
export type WuXing = '木' | '火' | '土' | '金' | '水';

/** 阴阳 */
export type YinYang = '阴' | '阳';

/** 四化 */
export type SiHua = '禄' | '权' | '科' | '忌';

/** 星曜亮度 */
export type Brightness = '庙' | '旺' | '得地' | '利' | '平' | '不' | '陷';

/** 十四主星 */
export type MajorStar =
  | '紫微' | '天机' | '太阳' | '武曲' | '天同' | '廉贞' | '天府'
  | '太阴' | '贪狼' | '巨门' | '天相' | '天梁' | '七杀' | '破军';

/** 辅星 */
export type AuxStar =
  | '左辅' | '右弼' | '文昌' | '文曲' | '天魁' | '天钺'
  | '禄存' | '擎羊' | '陀罗' | '火星' | '铃星' | '天马'
  | '地空' | '地劫';

/** 宫位名称 */
export type PalaceName =
  | '命宫' | '兄弟宫' | '夫妻宫' | '子女宫'
  | '财帛宫' | '疾厄宫' | '迁移宫' | '交友宫'
  | '官禄宫' | '田宅宫' | '福德宫' | '父母宫';

/** 五行局 */
export type WuXingJu = '水二局' | '木三局' | '金四局' | '土五局' | '火六局';

/** 干支组合 */
export interface GanZhi {
  gan: Gan;
  zhi: Zhi;
}

/** 星曜信息 */
export interface Star {
  name: MajorStar | AuxStar | string;
  type: 'major' | 'aux' | 'minor';
  brightness?: Brightness;
  sihua?: SiHua;
  isSihuaTarget?: boolean;  // 是否被其他星曜四化飞入
}

/** 宫位信息 */
export interface Palace {
  index: number;              // 宫位索引（0-11）
  name: PalaceName;          // 宫位名称
  zhi: Zhi;                  // 地支
  gan: Gan;                  // 天干
  stars: Star[];             // 星曜列表
  isMingGong?: boolean;      // 是否命宫
  isShenGong?: boolean;      // 是否身宫
  daXian?: {                 // 大限信息
    startAge: number;
    endAge: number;
  };
}

/** 大限 */
export interface DaXian {
  palaceIndex: number;       // 大限所在宫位
  palaceName: PalaceName;    // 宫位名称
  ganZhi: GanZhi;           // 大限干支
  startAge: number;         // 起始年龄
  endAge: number;           // 结束年龄
  direction: 'forward' | 'backward';  // 顺行/逆行
}

/** 出生地点 */
export interface BirthLocation {
  longitude?: number;  // 经度，东经为正，西经为负（-180 到 180），可选
  latitude?: number;   // 纬度，可选（用于未来扩展）
  cityName?: string;   // 城市名称，可选，可通过城市名自动获取经纬度
}

/** 紫微斗数输入参数 */
export interface ZiweiInput {
  year: number;           // 年份（公历或农历，由isLunar决定）
  month: number;          // 月份（1-12）
  day: number;            // 日期（1-31）
  hour: number;           // 小时（0-23）
  minute?: number;        // 分钟（0-59），可选，默认0
  isLunar?: boolean;      // 是否为农历，默认false
  isLeapMonth?: boolean;  // 是否为闰月（仅农历有效），默认false
  isFemale?: boolean;     // 性别（true=女，false=男），用于大限顺逆
  location?: BirthLocation; // 出生地点（用于真太阳时计算）
}

/** 紫微斗数排盘结果 */
export interface ZiweiResult {
  // 基本信息
  mingGong: number;       // 命宫索引（0-11）
  shenGong: number;       // 身宫索引（0-11）
  wuXingJu: WuXingJu;    // 五行局

  // 四柱八字
  siZhu: {
    nianZhu: GanZhi;     // 年柱
    yueZhu: GanZhi;      // 月柱
    riZhu: GanZhi;       // 日柱
    shiZhu: GanZhi;      // 时柱
  };

  // 十二宫
  palaces: Palace[];

  // 大限
  daXian: DaXian[];

  // 时间转换信息
  conversions?: string[];
}

/** 农历日期 */
export interface LunarDate {
  year: number;
  month: number;
  day: number;
  isLeap: boolean;
}

/** 真太阳时结果 */
export interface TrueSolarTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  adjustmentMinutes: number;
}

/** 星曜亮度表 */
export type BrightnessTable = Record<string, Record<string, Brightness>>;

/** 四化表 */
export type SiHuaTable = Record<Gan, { lu: string; quan: string; ke: string; ji: string }>;
