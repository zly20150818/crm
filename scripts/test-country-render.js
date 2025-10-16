// 模拟报价创建页面的国家列表渲染
const fs = require('fs');
const path = require('path');

// 读取国家港口服务文件
const countryPortServicePath = path.join(__dirname, '../services/trade/CountryPortService.ts');
const content = fs.readFileSync(countryPortServicePath, 'utf8');

// 提取国家列表
const countriesMatch = content.match(/const COUNTRIES: Country\[] = \[([\s\S]*?)\];/);
if (countriesMatch) {
  const countriesContent = countriesMatch[1];
  
  // 解析国家列表
  const codeMatches = countriesContent.match(/\{ code: '(\w+)', name: '([^}]+)' \}/g);
  if (codeMatches) {
    const countries = codeMatches.map(match => {
      const codeMatch = match.match(/\{ code: '(\w+)', name: '([^}]+)' \}/);
      return codeMatch ? { code: codeMatch[1], name: codeMatch[2] } : null;
    }).filter(country => country !== null);
    
    console.log('国家总数:', countries.length);
    
    // 模拟React渲染时的key检查
    const keys = countries.map(country => country.code);
    const uniqueKeys = [...new Set(keys)];
    
    if (keys.length !== uniqueKeys.length) {
      console.log('发现重复的key!');
      const duplicates = keys.filter((key, index) => keys.indexOf(key) !== index);
      console.log('重复的key:', [...new Set(duplicates)]);
      
      // 显示重复的国家
      duplicates.forEach(duplicateKey => {
        const duplicateCountries = countries.filter(country => country.code === duplicateKey);
        console.log(`Key ${duplicateKey} 的重复条目:`);
        duplicateCountries.forEach(country => {
          console.log(`  ${country.code}: ${country.name}`);
        });
      });
    } else {
      console.log('没有发现重复的key');
    }
    
    // 检查特定的MT代码
    const mtCountries = countries.filter(country => country.code === 'MT');
    console.log('MT国家条目数量:', mtCountries.length);
    mtCountries.forEach((country, index) => {
      console.log(`  MT条目 ${index + 1}: ${country.code}: ${country.name}`);
    });
  }
}