// ============================================================================
// 基本使用示例
// ============================================================================

import { paiPan, paiPanString, ZiweiChart } from '../src';

// 示例1：基础排盘（公历）
console.log('═══════════════════════════════════════════════════════════');
console.log('示例1：基础排盘（公历，男性）');
console.log('═══════════════════════════════════════════════════════════');

const result1 = paiPan({
  year: 1990,
  month: 5,
  day: 15,
  hour: 12,
  isFemale: false
});

console.log(`五行局：${result1.wuXingJu}`);
console.log(`命宫：${result1.palaces[result1.mingGong].gan}${result1.palaces[result1.mingGong].zhi}`);
console.log(`身宫：${result1.palaces[result1.shenGong].gan}${result1.palaces[result1.shenGong].zhi}`);

// 示例2：带真太阳时的排盘（成都）
console.log('\n═══════════════════════════════════════════════════════════');
console.log('示例2：带真太阳时的排盘（成都，女性）');
console.log('═══════════════════════════════════════════════════════════');

const result2 = paiPan({
  year: 1995,
  month: 8,
  day: 20,
  hour: 14,
  isFemale: true,
  location: { cityName: '成都' }
});

if (result2.conversions) {
  result2.conversions.forEach(c => console.log(`  • ${c}`));
}
console.log(`\n五行局：${result2.wuXingJu}`);
console.log(`命宫：${result2.palaces[result2.mingGong].gan}${result2.palaces[result2.mingGong].zhi}`);

// 示例3：格式化完整命盘输出
console.log('\n═══════════════════════════════════════════════════════════');
console.log('示例3：格式化完整命盘');
console.log('═══════════════════════════════════════════════════════════');

const chartOutput = paiPanString({
  year: 1984,
  month: 2,
  day: 15,
  hour: 10,
  isFemale: false
});

console.log(chartOutput);

// 示例4：使用 ZiweiChart 类进行高级查询
console.log('═══════════════════════════════════════════════════════════');
console.log('示例4：高级查询');
console.log('═══════════════════════════════════════════════════════════');

const chart = new ZiweiChart({
  year: 2000,
  month: 1,
  day: 1,
  hour: 0,
  isFemale: true
});

// 查找特定星曜
const ziweiLocation = chart.findStar('紫微');
if (ziweiLocation) {
  console.log(`紫微星在：${ziweiLocation.palace.name} (${ziweiLocation.palace.zhi}宫)`);
  console.log(`紫微星亮度：${ziweiLocation.star.brightness || '无'}`);
}

// 获取四化星曜
const sihuaStars = chart.getSiHuaStars();
console.log(`\n四化星曜：`);
sihuaStars.forEach(s => {
  console.log(`  ${s.star} → ${s.sihua} (${s.palace})`);
});

// 获取当前大限（假设30岁）
const currentDaXian = chart.getCurrentDaXian(30);
if (currentDaXian) {
  console.log(`\n30岁所在大限：${currentDaXian.palaceName} (${currentDaXian.startAge}-${currentDaXian.endAge}岁)`);
}

// 示例5：农历输入
console.log('\n═══════════════════════════════════════════════════════════');
console.log('示例5：农历输入排盘');
console.log('═══════════════════════════════════════════════════════════');

const result5 = paiPan({
  year: 1987,      // 农历1987年
  month: 1,        // 农历正月
  day: 15,         // 农历十五
  hour: 20,
  isLunar: true,   // 标记为农历
  isFemale: false
});

console.log(`农历输入：1987年正月十五`);
if (result5.conversions) {
  result5.conversions.forEach(c => console.log(`  • ${c}`));
}
console.log(`\n五行局：${result5.wuXingJu}`);
console.log(`命宫：${result5.palaces[result5.mingGong].gan}${result5.palaces[result5.mingGong].zhi}`);
