// 测试CountryPortService的getCountries方法
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// 读取国家港口服务文件
const countryPortServicePath = path.join(__dirname, '../services/trade/CountryPortService.ts');
let content = fs.readFileSync(countryPortServicePath, 'utf8');

// 简化内容以使其能在Node.js中运行
content = content.replace(/export /g, '');
content = content.replace(/export default /g, '');
content = content.replace(/import.*from.*;/g, '');

// 创建一个简单的测试环境
const sandbox = {
  console: console,
  require: require,
  module: module,
  __dirname: __dirname,
  __filename: __filename,
  global: global,
  process: process
};

try {
  // 在沙箱中执行代码
  vm.createContext(sandbox);
  vm.runInContext(content, sandbox);
  
  // 创建CountryPortService实例
  const service = new sandbox.CountryPortService();
  
  // 获取国家列表
  const countries = service.getCountries();
  console.log('国家总数:', countries.length);
  
  // 检查重复的代码
  const codes = countries.map(country => country.code);
  const uniqueCodes = [...new Set(codes)];
  
  if (codes.length !== uniqueCodes.length) {
    console.log('发现重复的国家代码!');
    const duplicates = codes.filter((code, index) => codes.indexOf(code) !== index);
    console.log('重复的代码:', [...new Set(duplicates)]);
    
    // 显示重复的国家
    duplicates.forEach(duplicateCode => {
      const duplicateCountries = countries.filter(country => country.code === duplicateCode);
      console.log(`代码 ${duplicateCode} 的重复条目:`);
      duplicateCountries.forEach(country => {
        console.log(`  ${country.code}: ${country.name}`);
      });
    });
  } else {
    console.log('没有发现重复的国家代码');
  }
  
  // 特别检查MT代码
  const mtCountries = countries.filter(country => country.code === 'MT');
  console.log('MT国家条目数量:', mtCountries.length);
  mtCountries.forEach((country, index) => {
    console.log(`  MT条目 ${index + 1}: ${country.code}: ${country.name}`);
  });
} catch (error) {
  console.error('执行脚本时出错:', error);
}