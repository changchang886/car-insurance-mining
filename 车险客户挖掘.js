#!/usr/bin/env node
/**
 * 车险潜在客户挖掘工具
 * 从公开渠道搜集潜在车险客户信息
 * 用法: node 车险客户挖掘.js
 */

const https = require('https');
const http = require('http');
const fs = require('fs');

// ==================== 配置 ====================
const CONFIG = {
  // 目标城市（可根据需要修改）
  cities: ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '南京', '重庆', '苏州'],
  // 搜索关键词
  keywords: [
    '招聘司机',
    '物流公司',
    '网约车公司',
    '租车公司',
    '车队管理',
    '货运公司',
    '出租车公司',
    '汽车销售公司',
    '二手车行',
    '驾校',
    '汽车租赁',
    '运输公司',
    '配送公司',
  ],
  // 输出文件
  outputFile: '潜在客户清单.csv',
};

// ==================== 数据收集 ====================

/**
 * 方式一：通过公开企业信息API搜索
 * 使用天眼查/企查查公开页面搜索（需手动处理验证码）
 */
async function searchCompanies() {
  console.log('🔍 开始搜索潜在车险客户...\n');
  const leads = [];

  // 模拟搜索逻辑（实际使用时需要对接具体API）
  // 这里提供框架，你可以接入真实数据源
  for (const city of CONFIG.cities) {
    for (const keyword of CONFIG.keywords) {
      console.log(`  搜索: ${city} - ${keyword}`);
      // TODO: 接入实际API
      // 示例：fetch(`https://api.example.com/search?city=${city}&keyword=${keyword}`)
    }
  }

  return leads;
}

/**
 * 方式二：从本地/网络文件读取企业名录
 */
function parseBusinessList(filePath) {
  console.log(`📄 解析企业名录: ${filePath}`);
  // 支持 CSV、Excel、TXT 格式
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  const companies = [];

  for (const line of lines) {
    const parts = line.split(/[,，\t]/);
    if (parts.length >= 2 && parts[0].trim()) {
      companies.push({
        name: parts[0].trim(),
        phone: parts[1] ? parts[1].trim() : '',
        address: parts[2] ? parts[2].trim() : '',
        industry: parts[3] ? parts[3].trim() : '',
      });
    }
  }
  return companies;
}

/**
 * 方式三：生成目标行业潜在客户画像
 * 根据行业特征识别高价值车险客户
 */
function getHighValueIndustries() {
  return [
    // 物流运输 - 车队客户，保费高
    { industry: '物流/快递', keywords: ['物流', '快递', '货运', '运输', '配送', '速运'], fleetSize: '大', priority: 'A', avgPremium: '5万+' },
    { industry: '网约车平台', keywords: ['出行', '网约车', '专车', '快车', '顺风车'], fleetSize: '大', priority: 'A', avgPremium: '10万+' },
    { industry: '出租车公司', keywords: ['出租车', '的士', '出租汽车'], fleetSize: '大', priority: 'A', avgPremium: '8万+' },
    { industry: '公交/客运', keywords: ['公交', '客运', '长途客车', '大巴', '班车'], fleetSize: '大', priority: 'A', avgPremium: '20万+' },
    { industry: '租车公司', keywords: ['租车', '租赁', '汽车租赁', '自驾'], fleetSize: '中', priority: 'B', avgPremium: '3万+' },
    { industry: '驾校', keywords: ['驾校', '驾驶培训', '驾驶员培训'], fleetSize: '中', priority: 'B', avgPremium: '2万+' },
    { industry: '4S店/车行', keywords: ['4S店', '汽车销售', '车行', '汽车贸易'], fleetSize: '小', priority: 'C', avgPremium: '1万+' },
    { industry: '二手车商', keywords: ['二手车', '旧车', '二手车交易'], fleetSize: '小', priority: 'C', avgPremium: '5千+' },
    { industry: '建筑/工程', keywords: ['建筑', '工程', '机械', '搅拌站', '渣土'], fleetSize: '中', priority: 'B', avgPremium: '4万+' },
    { industry: '商超/连锁', keywords: ['超市', '连锁', '便利店', '商场', '百货'], fleetSize: '小', priority: 'C', avgPremium: '1万+' },
    { industry: '食品/冷链', keywords: ['食品', '冷链', '生鲜', '冷冻', '水产'], fleetSize: '中', priority: 'B', avgPremium: '3万+' },
    { industry: '搬家/家政', keywords: ['搬家', '家政', '搬场'], fleetSize: '小', priority: 'C', avgPremium: '5千+' },
  ];
}

/**
 * 方式四：按城市搜索新车注册信息（需对接车管所公开数据）
 */
function generateSearchUrls() {
  const urls = [];
  for (const city of CONFIG.cities) {
    // 企查查搜索URL（示例）
    urls.push({
      city,
      keyword: '物流公司',
      url: `https://www.qcc.com/web/search?key=${encodeURIComponent(city + '物流公司')}`,
    });
    urls.push({
      city,
      keyword: '运输公司',
      url: `https://www.qcc.com/web/search?key=${encodeURIComponent(city + '运输公司')}`,
    });
    urls.push({
      city,
      keyword: '网约车',
      url: `https://www.qcc.com/web/search?key=${encodeURIComponent(city + '网约车')}`,
    });
  }
  return urls;
}

// ==================== 客户画像评分 ====================
function scoreLead(company) {
  let score = 0;
  const reasons = [];

  // 行业评分
  const highValue = ['物流', '快递', '货运', '运输', '配送', '网约车', '出租车', '公交', '客运'];
  const midValue = ['租车', '租赁', '驾校', '工程', '建筑', '冷链', '食品', '搅拌'];
  const lowValue = ['4S', '车行', '二手车', '超市', '搬家', '家政'];

  const name = company.name || '';
  const industry = company.industry || '';

  for (const kw of highValue) {
    if (name.includes(kw) || industry.includes(kw)) { score += 30; reasons.push('高价值行业'); break; }
  }
  if (score < 30) {
    for (const kw of midValue) {
      if (name.includes(kw) || industry.includes(kw)) { score += 20; reasons.push('中等价值行业'); break; }
    }
  }
  if (score < 20) {
    for (const kw of lowValue) {
      if (name.includes(kw) || industry.includes(kw)) { score += 10; reasons.push('潜在客户行业'); break; }
    }
  }

  // 公司规模推测
  if (name.includes('集团') || name.includes('有限公司')) score += 10;
  if (name.includes('分公司') || name.includes('分部')) score += 5;

  return { score, reasons };
}

// ==================== 导出结果 ====================
function exportToCSV(leads, filename) {
  if (leads.length === 0) {
    console.log('⚠️  无数据可导出');
    return;
  }

  const header = '公司名称,行业,电话,地址,车队规模预估,优先级,预估年保费,评分\n';
  let csv = '\uFEFF' + header; // BOM for Excel

  for (const lead of leads) {
    const { score } = scoreLead(lead);
    csv += `${lead.name},${lead.industry},${lead.phone},${lead.address},${lead.fleetSize || ''},${lead.priority || ''},${lead.avgPremium || ''},${score}\n`;
  }

  fs.writeFileSync(filename, csv, 'utf-8');
  console.log(`\n✅ 已导出 ${leads.length} 条潜在客户数据到: ${filename}`);
}

// ==================== 命令行交互 ====================
function printBanner() {
  console.log(`
╔══════════════════════════════════════════╗
║     🚗 车险潜在客户挖掘工具 v1.0       ║
║     从公开渠道挖掘潜在车险客户          ║
╚══════════════════════════════════════════╝
`);
}

function printMenu() {
  console.log(`
📋 请选择功能:

  1. 查看高价值目标行业清单
  2. 生成企业搜索链接（天眼查/企查查）
  3. 从本地企业名录文件导入
  4. 手动录入潜在客户
  5. 查看搜索策略指南
  6. 退出

`);
}

function printHighValueIndustries() {
  const industries = getHighValueIndustries();
  console.log('\n📊 高价值车险客户行业清单:\n');
  console.log('┌──────────────────┬──────────┬────────┬──────────┐');
  console.log('│ 行业             │ 车队规模  │ 优先级 │ 预估保费  │');
  console.log('├──────────────────┼──────────┼──────────┼──────────┤');
  for (const ind of industries) {
    console.log(`│ ${ind.industry.padEnd(16)} │ ${ind.fleetSize.padEnd(8)} │ ${ind.priority.padEnd(6)} │ ${ind.avgPremium.padEnd(8)} │`);
  }
  console.log('└──────────────────┴──────────┴──────────┴──────────┘');
  console.log('\n💡 提示: A级客户优先跟进，单客户年保费可达5万以上');
}

function printSearchUrls() {
  const urls = generateSearchUrls();
  console.log('\n🔗 以下URL可直接在浏览器打开搜索企业:\n');
  for (const u of urls.slice(0, 20)) { // 只显示前20条
    console.log(`  [${u.city}] ${u.keyword}: ${u.url}`);
  }
  console.log(`\n  ... 共生成 ${urls.length} 个搜索链接`);
  console.log('\n⚠️ 注意: 部分网站可能需要手动处理验证码');
}

function printStrategyGuide() {
  console.log(`
📖 车险客户挖掘策略指南
═══════════════════════════════════════

一、线上渠道
  1. 企查查/天眼查 - 搜索"物流""运输""网约车"等关键词
  2. 招聘网站(58同城/BOSS直聘) - 搜索"招聘司机"的帖子
  3. 二手车平台(瓜子/人人车) - 新车买主需要保险
  4. 地图搜索(高德/百度) - 搜索"租车公司""驾校"等
  5. 招标网站 - 企业车队保险招标公告

二、线下渠道
  1. 车管所周边 - 新车挂牌后需要保险
  2. 二手车交易市场 - 过户后需要新保险
  3. 物流园区 - 集中大量货运车辆
  4. 驾校合作 - 学员拿证后购车
  5. 4S店合作 - 新车出店保险

三、转介绍渠道
  1. 现有客户转介绍（每成交一单给返利）
  2. 维修厂/洗车店合作
  3. 物业/小区业主群
  4. 企业HR（公司车险团购）

四、数据使用建议
  1. A级客户(物流/网约车/出租车): 每周跟进
  2. B级客户(租车/驾校/工程): 每两周跟进
  3. C级客户(4S店/二手车): 每月跟进

`);
}

// ==================== 主程序 ====================
async function main() {
  printBanner();

  // 如果有命令行参数，直接处理
  const args = process.argv.slice(2);
  if (args.includes('--export-industries')) {
    const industries = getHighValueIndustries();
    const leads = industries.map(i => ({
      name: i.industry, industry: i.industry, phone: '', address: '',
      fleetSize: i.fleetSize, priority: i.priority, avgPremium: i.avgPremium,
    }));
    exportToCSV(leads, CONFIG.outputFile);
    return;
  }

  if (args.includes('--strategy')) {
    printStrategyGuide();
    return;
  }

  // 交互模式
  const readline = require('readline');
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  const askQuestion = (query) => new Promise(resolve => rl.question(query, resolve));

  while (true) {
    printMenu();
    const choice = await askQuestion('请输入选项 (1-6): ');

    switch (choice.trim()) {
      case '1':
        printHighValueIndustries();
        break;
      case '2':
        printSearchUrls();
        break;
      case '3':
        const filePath = await askQuestion('请输入企业名录文件路径: ');
        try {
          const companies = parseBusinessList(filePath.trim());
          const scored = companies.map(c => ({ ...c, ...scoreLead(c) }));
          scored.sort((a, b) => b.score - a.score);
          exportToCSV(scored, CONFIG.outputFile);
          console.log('\n📊 TOP 10 高评分潜在客户:');
          scored.slice(0, 10).forEach((c, i) => {
            console.log(`  ${i+1}. ${c.name} - 评分:${c.score} ${c.phone}`);
          });
        } catch (e) {
          console.log('❌ 文件读取失败:', e.message);
        }
        break;
      case '4':
        console.log('\n📝 手动录入模式 (输入空行结束)');
        const manualLeads = [];
        while (true) {
          const name = await askQuestion('公司名称: ');
          if (!name.trim()) break;
          const phone = await askQuestion('联系电话: ');
          const address = await askQuestion('地址: ');
          const industry = await askQuestion('行业: ');
          manualLeads.push({ name: name.trim(), phone: phone.trim(), address: address.trim(), industry: industry.trim() });
        }
        const scored = manualLeads.map(c => ({ ...c, ...scoreLead(c) }));
        exportToCSV(scored, CONFIG.outputFile);
        break;
      case '5':
        printStrategyGuide();
        break;
      case '6':
        console.log('👋 再见!');
        rl.close();
        return;
      default:
        console.log('无效选项，请重新输入');
    }

    if (choice.trim() !== '6') {
      await askQuestion('\n按回车继续...');
    }
  }
}

main().catch(console.error);
