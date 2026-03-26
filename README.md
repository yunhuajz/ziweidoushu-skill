# 紫微斗数排盘工具 (ziweidoushu-skill)

中国传统命理学紫微斗数排盘系统，支持**十四主星**、**辅星**、**四化**、**庙旺利陷**、**十二宫**、**大限流年**等完整功能。

## 安装

```bash
npm install ziweidoushu-skill
```

## 特性

- ✅ 完整的紫微斗数排盘（中州派/三合派）
- ✅ 十四主星 + 辅星（六吉六煞）
- ✅ 四化飞星（禄、权、科、忌）
- ✅ 星曜亮度（庙、旺、得地、利、平、不、陷）
- ✅ 公历/农历转换（1900-2100年）
- ✅ 真太阳时校正（支持城市名称）
- ✅ 大限排列（阳男阴女顺行/阴男阳女逆行）
- ✅ 纯 TypeScript 实现，无运行时依赖

## 快速开始

```typescript
import { paiPan, paiPanString } from 'ziweidoushu-skill';

// 基础排盘
const result = paiPan({
  year: 1990,
  month: 5,
  day: 15,
  hour: 12,
  isFemale: false  // false=男, true=女
});

console.log(result.wuXingJu);  // 五行局
console.log(result.palaces);   // 十二宫

// 格式化输出
const output = paiPanString({
  year: 1990,
  month: 5,
  day: 15,
  hour: 12,
  isFemale: false
});
console.log(output);
```

## API 文档

### paiPan(input)

主要排盘函数，返回结构化的命盘数据。

**参数：**

| 参数 | 类型 | 必需 | 说明 |
|-----|------|------|------|
| year | number | ✓ | 年份（公历或农历） |
| month | number | ✓ | 月份（1-12） |
| day | number | ✓ | 日期（1-31） |
| hour | number | ✓ | 小时（0-23） |
| minute | number | ✗ | 分钟（0-59），默认0 |
| isLunar | boolean | ✗ | 是否为农历，默认false |
| isLeapMonth | boolean | ✗ | 是否为闰月（仅农历有效） |
| isFemale | boolean | ✗ | 性别，默认false（男） |
| location | object | ✗ | 出生地点信息 |

**location 对象：**

| 参数 | 类型 | 说明 |
|-----|------|------|
| cityName | string | 城市名称（支持50+中国城市） |
| longitude | number | 经度（东经为正） |
| latitude | number | 纬度 |

**返回值：** ZiweiResult 对象

### paiPanString(input)

返回格式化的命盘字符串，参数同 `paiPan()`。

### paiPanByCity(year, month, day, hour, cityName, options)

使用城市名称进行排盘，自动计算真太阳时。

```typescript
const result = paiPanByCity(1990, 5, 15, 12, '成都', {
  isFemale: true
});
```

### ZiweiChart 类

高级 API，支持查询和格式化。

```typescript
import { ZiweiChart } from 'ziweidoushu-skill';

const chart = new ZiweiChart({
  year: 1990, month: 5, day: 15, hour: 12
});

// 查找星曜位置
const ziwei = chart.findStar('紫微');
console.log(ziwei?.palace.name);  // 紫微星所在宫位

// 获取当前大限
const daXian = chart.getCurrentDaXian(30);
console.log(daXian?.palaceName);  // 30岁所在大限宫位

// 获取四化星曜
const sihua = chart.getSiHuaStars();
sihua.forEach(s => {
  console.log(`${s.star} → ${s.sihua} (${s.palace})`);
});

// 格式化输出
console.log(chart.toString());
```

## 数据结构

### ZiweiResult（排盘结果）

```typescript
interface ZiweiResult {
  mingGong: number;       // 命宫索引（0-11）
  shenGong: number;       // 身宫索引（0-11）
  wuXingJu: string;       // 五行局（水二局/木三局/金四局/土五局/火六局）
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
  index: number;          // 宫位索引（0-11）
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
  type: 'major' | 'aux';  // 类型（主星/辅星）
  brightness?: string;    // 亮度（庙/旺/得地/利/平/不/陷）
  sihua?: string;         // 四化（禄/权/科/忌）
}
```

## 十四主星

### 紫微系（6颗）
- **紫微**：帝星，主贵气、权威
- **天机**：智星，主智慧、变动
- **太阳**：贵星，主光明、博爱
- **武曲**：财星，主财富、果断
- **天同**：福星，主温和、享受
- **廉贞**：囚星，主官禄、次桃花

### 天府系（8颗）
- **天府**：王爷星，主财库、保守
- **太阴**：财星，主温柔、田宅
- **贪狼**：桃花星，主欲望、才艺
- **巨门**：暗星，主口才、是非
- **天相**：印星，主公正、服务
- **天梁**：荫星，主福寿、化解
- **七杀**：将星，主肃杀、开创
- **破军**：耗星，主变动、创新

## 四化表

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

## 大限排列

- **起运年龄**：水二局2岁、木三局3岁、金四局4岁、土五局5岁、火六局6岁
- **顺逆规则**：阳男阴女顺行，阴男阳女逆行
- **每宫年限**：每宫管10年

## 示例

### 示例1：基础排盘

```typescript
import { paiPan } from 'ziweidoushu-skill';

const result = paiPan({
  year: 1990,
  month: 5,
  day: 15,
  hour: 10
});

// 查看命宫
const mingGong = result.palaces[result.mingGong];
console.log(`命宫在${mingGong.zhi}宫，主星：${mingGong.stars.map(s => s.name).join('、')}`);

// 查看四化
result.palaces.forEach(palace => {
  palace.stars.forEach(star => {
    if (star.sihua) {
      console.log(`${star.name} ${star.sihua} 在 ${palace.name}`);
    }
  });
});
```

### 示例2：农历输入

```typescript
const result = paiPan({
  year: 1987,      // 农历1987年
  month: 1,        // 农历正月
  day: 15,         // 农历十五
  hour: 20,
  isLunar: true,   // 标记为农历
  isFemale: false
});

console.log(result.conversions);  // 查看农历转公历信息
```

### 示例3：真太阳时校正

```typescript
// 使用城市名
const result1 = paiPan({
  year: 1990, month: 5, day: 15, hour: 12,
  location: { cityName: '成都' }
});

// 使用经纬度
const result2 = paiPan({
  year: 1990, month: 5, day: 15, hour: 12,
  location: { longitude: 104.06, latitude: 30.67 }
});
```

## 测试

```bash
npm test
npm run test:coverage
```

## 参考资料

- 《紫微斗数全书》
- 《紫微斗数正宗》
- 《紫微斗数精成》

## 许可证

MIT
