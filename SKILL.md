---
name: ziweidoushu
description: 紫微斗数排盘与分析工具 - 输入出生时间，自动计算命盘、十四主星、四化、大限流年
origin: ziweidoushu-skill
---

# 紫微斗数 Skill

中国传统命理学紫微斗数排盘系统，支持**十四主星**、**辅星**、**四化**、**庙旺利陷**、**十二宫**、**大限流年**等完整功能。

## When to Activate

- 用户询问紫微斗数相关内容
- 需要提供紫微斗数排盘服务
- 查询星曜入宫、四化飞星
- 分析大限流年
- **农历转公历排盘**
- **真太阳时计算排盘**

## 核心功能

### 1. 紫微斗数排盘（真太阳时）

**重要说明**：紫微斗数排盘使用**真太阳时**（地方时），这是传统排盘的标准做法。无论输入公历还是农历，系统都会自动转换为真太阳时进行排盘。

- 如果提供出生地点 → 按该地点经度计算真太阳时
- 如果未提供出生地点 → 默认使用北京时间（东经120°）

```typescript
import { paiPan, paiPanString } from 'ziweidoushu-skill';

// 方式1：公历输入（默认使用北京时间真太阳时）
const birthTime1 = {
  year: 1990,
  month: 5,
  day: 15,
  hour: 12,
  isFemale: false  // false=男，true=女
};

// 方式2：农历输入（自动转公历，再转真太阳时）
const birthTime2 = {
  year: 1987,
  month: 1,        // 农历正月
  day: 15,         // 农历十五
  hour: 20,
  isLunar: true,
  isFemale: true
};

// 方式3：指定出生地点计算真太阳时
const birthTime3 = {
  year: 1990,
  month: 5,
  day: 15,
  hour: 12,
  isFemale: false,
  location: { cityName: '成都' }  // 成都约东经104°，比北京时间晚约64分钟
};

// 获取排盘结果
const result = paiPan(birthTime3);
console.log(result.conversions);  // 查看时间转换过程
console.log(result.wuXingJu);     // 五行局
console.log(result.palaces);      // 十二宫

// 获取格式化字符串
const output = paiPanString(birthTime3);
console.log(output);
```

**输出示例：**
```
═══════════════════════════════════════════════════════════
                      紫 微 斗 数 命 盘
═══════════════════════════════════════════════════════════

【基本信息】
  五行局：火六局
  命宫：丙午宫 (7号宫)
  身宫：戊申宫 (9号宫)

【四柱八字】
  年柱：庚午
  月柱：辛巳
  日柱：辛未
  时柱：甲午

【十二宫】
───────────────────────────────────────────────────────────
  宫号 │ 宫位     │ 干支 │ 星曜
───────────────────────────────────────────────────────────
  7号  │ (命)命宫   │ 丙午 │ 廉贞(利)[囚]、天相(庙)
  8号  │ 兄弟宫   │ 丁未 │ 天梁(旺)
  ...
```

### 2. 十四主星

紫微斗数十四主星分为两组：

**紫微系（6颗）**：
- **紫微**：帝星，主贵气、权威、领导力
- **天机**：智星，主智慧、变动、机谋
- **太阳**：贵星，主光明、博爱、官贵
- **武曲**：财星，主财富、果断、刚毅
- **天同**：福星，主温和、享受、人缘
- **廉贞**：囚星，主官禄、次桃花、事业

**天府系（8颗）**：
- **天府**：王爷星，主财库、保守、稳重
- **太阴**：财星，主温柔、田宅、积蓄
- **贪狼**：桃花星，主欲望、才艺、交际
- **巨门**：暗星，主口才、是非、暗昧
- **天相**：印星，主公正、服务、辅佐
- **天梁**：荫星，主福寿、化解、宗教
- **七杀**：将星，主肃杀、开创、冒险
- **破军**：耗星，主变动、创新、破旧立新

### 3. 四化飞星

四化由出生年干决定：

```typescript
const result = paiPan({ year: 1984, month: 2, day: 15, hour: 10 });

// 获取四化星曜
result.palaces.forEach(palace => {
  palace.stars.forEach(star => {
    if (star.sihua) {
      console.log(`${star.name} ${star.sihua} 在 ${palace.name}`);
      // 输出示例：廉贞 禄 在 命宫
    }
  });
});
```

**四化表：**

| 年干 | 化禄 | 化权 | 化科 | 化忌 |
|-----|------|------|------|------|
| 甲 | 廉贞 | 破军 | 武曲 | 太阳 |
| 乙 | 天机 | 天梁 | 紫微 | 太阴 |
| 丙 | 天同 | 天机 | 文昌 | 廉贞 |
| 丁 | 太阴 | 天同 | 天机 | 巨门 |
| 戊 | 贪狼 | 太阴 | 右弼 | 天机 |
| 己 | 武曲 | 贪狼 | 天梁 | 文曲 |
| 庚 | 太阳 | 武曲 | 太阴 | 天同 |
| 辛 | 巨门 | 太阳 | 文曲 | 文昌 |
| 壬 | 天梁 | 紫微 | 左辅 | 武曲 |
| 癸 | 破军 | 巨门 | 太阴 | 贪狼 |

### 4. 星曜亮度（庙旺利陷）

每颗星曜在不同宫位的亮度不同，影响吉凶：

```typescript
const result = paiPan({ year: 1990, month: 5, day: 15, hour: 12 });
const mingGong = result.palaces[result.mingGong];

mingGong.stars.forEach(star => {
  console.log(`${star.name}：${star.brightness}`);
  // 输出示例：紫微：庙 / 天机：旺
});
```

**亮度等级**（从高到低）：
- **庙**：最吉，力量最强
- **旺**：次吉，力量充沛
- **得地**：吉利，力量良好
- **利**：平顺，力量一般
- **平**：普通，力量平淡
- **不**：不吉，力量不足
- **陷**：最凶，力量最弱

### 5. 大限排列

大限（大运）每宫管10年：

```typescript
const result = paiPan({ year: 1990, month: 5, day: 15, hour: 12, isFemale: false });

console.log('大限排列：');
result.daXian.forEach(dx => {
  console.log(`${dx.palaceName}：${dx.startAge}-${dx.endAge}岁`);
});

// 查找某年龄所在大限
const age = 30;
const currentDaXian = result.daXian.find(dx => age >= dx.startAge && age <= dx.endAge);
console.log(`${age}岁在${currentDaXian?.palaceName}`);
```

**起运年龄**：
- 水二局：2岁起运
- 木三局：3岁起运
- 金四局：4岁起运
- 土五局：5岁起运
- 火六局：6岁起运

**顺逆规则**：
- **阳男阴女顺行**：命宫→兄弟→夫妻→子女→财帛→疾厄→迁移→交友→官禄→田宅→福德→父母
- **阴男阳女逆行**：命宫→父母→福德→田宅→官禄→交友→迁移→疾厄→财帛→子女→夫妻→兄弟

### 6. 高级查询（ZiweiChart 类）

```typescript
import { ZiweiChart } from 'ziweidoushu-skill';

const chart = new ZiweiChart({
  year: 1990, month: 5, day: 15, hour: 12
});

// 查找星曜位置
const ziwei = chart.findStar('紫微');
if (ziwei) {
  console.log(`紫微星在${ziwei.palace.name}，亮度${ziwei.star.brightness}`);
}

// 获取四化列表
const sihuaStars = chart.getSiHuaStars();
sihuaStars.forEach(s => {
  console.log(`${s.star} ${s.sihua} 在 ${s.palace}`);
});

// 获取当前大限
const daXian = chart.getCurrentDaXian(35);
console.log(`35岁大限：${daXian?.palaceName}`);

// 获取命宫信息
const mingGong = chart.getMingGong();
console.log(`命宫主星：${mingGong.stars.map(s => s.name).join('、')}`);

// 获取身宫信息
const shenGong = chart.getShenGong();
console.log(`身宫在${shenGong.name}`);
```

## 数据结构

### ZiweiInput（输入参数）

```typescript
interface ZiweiInput {
  year: number;           // 年份
  month: number;          // 月份（1-12）
  day: number;            // 日期（1-31）
  hour: number;           // 小时（0-23）
  minute?: number;        // 分钟，默认0
  isLunar?: boolean;      // 是否为农历，默认false
  isLeapMonth?: boolean;  // 是否为闰月（仅农历有效）
  isFemale?: boolean;     // 性别，默认false（男）
  location?: {            // 出生地点
    cityName?: string;    // 城市名称
    longitude?: number;   // 经度
    latitude?: number;    // 纬度
  };
}
```

### ZiweiResult（排盘结果）

```typescript
interface ZiweiResult {
  mingGong: number;       // 命宫索引（0-11）
  shenGong: number;       // 身宫索引（0-11）
  wuXingJu: string;       // 五行局
  siZhu: {               // 四柱八字
    nianZhu: { gan: string, zhi: string };
    yueZhu: { gan: string, zhi: string };
    riZhu: { gan: string, zhi: string };
    shiZhu: { gan: string, zhi: string };
  };
  palaces: Palace[];      // 十二宫
  daXian: DaXian[];       // 大限
  conversions?: string[]; // 时间转换信息
}
```

### Palace（宫位）

```typescript
interface Palace {
  index: number;          // 宫位索引
  name: string;           // 宫位名称
  zhi: string;            // 地支
  gan: string;            // 天干
  stars: Star[];          // 星曜列表
  isMingGong?: boolean;   // 是否命宫
  isShenGong?: boolean;   // 是否身宫
}
```

### Star（星曜）

```typescript
interface Star {
  name: string;           // 星曜名称
  type: 'major' | 'aux';  // 主星/辅星
  brightness?: string;    // 亮度
  sihua?: string;         // 四化
}
```

## 十二宫含义

| 宫位 | 含义 |
|-----|------|
| **命宫** | 性格、才能、命运 |
| **兄弟宫** | 兄弟姐妹关系、朋友 |
| **夫妻宫** | 婚姻、配偶、感情 |
| **子女宫** | 子女、晚辈、合作 |
| **财帛宫** | 财运、理财能力 |
| **疾厄宫** | 健康、体质、灾难 |
| **迁移宫** | 外出、交际、变动 |
| **交友宫** | 人际关系、部下 |
| **官禄宫** | 事业、学业、地位 |
| **田宅宫** | 房产、家庭、祖业 |
| **福德宫** | 精神、享受、因果 |
| **父母宫** | 父母、长辈、上司 |

## 使用示例

### 示例1：完整命盘分析

```typescript
import { paiPan } from 'ziweidoushu-skill';

const result = paiPan({
  year: 1990,
  month: 5,
  day: 15,
  hour: 12,
  isFemale: false
});

// 分析命宫
const mingGong = result.palaces[result.mingGong];
console.log('=== 命宫分析 ===');
console.log(`宫位：${mingGong.gan}${mingGong.zhi}`);
console.log(`主星：${mingGong.stars.filter(s => s.type === 'major').map(s => s.name).join('、')}`);
console.log(`辅星：${mingGong.stars.filter(s => s.type === 'aux').map(s => s.name).join('、')}`);

// 查看四化
const sihuaInMing = mingGong.stars.filter(s => s.sihua);
if (sihuaInMing.length > 0) {
  console.log(`四化：${sihuaInMing.map(s => `${s.name}${s.sihua}`).join('、')}`);
}

// 分析大限
console.log('\n=== 大限分析 ===');
result.daXian.slice(0, 3).forEach(dx => {
  console.log(`${dx.palaceName}：${dx.startAge}-${dx.endAge}岁`);
});
```

### 示例2：查找特定星曜

```typescript
import { ZiweiChart } from 'ziweidoushu-skill';

const chart = new ZiweiChart({
  year: 1990, month: 5, day: 15, hour: 12
});

// 查找财星（武曲、太阴）
const wuqu = chart.findStar('武曲');
const taiyin = chart.findStar('太阴');

console.log('财星位置：');
console.log(`武曲在${wuqu?.palace.name}，亮度${wuqu?.star.brightness}`);
console.log(`太阴在${taiyin?.palace.name}，亮度${taiyin?.star.brightness}`);

// 查看财帛宫
const caiBoGong = chart.getResult().palaces.find(p => p.name === '财帛宫');
console.log(`\n财帛宫主星：${caiBoGong?.stars.map(s => s.name).join('、')}`);
```

## 检查清单

使用本Skill进行紫微斗数排盘时，请检查：

- [x] 出生时间是公历还是农历
- [x] 是否考虑真太阳时（出生地与北京时间经度差）
- [ ] 闰月处理（如果是闰月出生）
- [x] 性别信息（用于大限顺逆）
- [x] 出生地点（用于精确节气计算）

## 注意事项

1. **节气精确度**：当前使用简化节气日期（约数），精确度在1天内。

2. **真太阳时**：已支持真太阳时计算，排盘自动使用出生地的真太阳时。

3. **闰月处理**：农历闰月目前按当月处理。

4. **范围限制**：当前支持1900-2100年的排盘计算。

## 待实现功能

- [x] 农历转公历
- [x] 真太阳时换算
- [x] 十四主星安置
- [x] 辅星安置
- [x] 四化标记
- [x] 星曜亮度
- [x] 大限排列
- [ ] 流年流月排盘
- [ ] 格局组合识别
- [ ] 飞星四化追踪

## 参考资料

- 《紫微斗数全书》
- 《紫微斗数正宗》
- 《紫微斗数精成》
- 《中州派紫微斗数》
