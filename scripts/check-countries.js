const fs = require('fs');
const path = require('path');

// 读取国家港口服务文件
const countryPortServicePath = path.join(__dirname, '../services/trade/CountryPortService.ts');
const content = fs.readFileSync(countryPortServicePath, 'utf8');

// 查找国家定义部分
const countriesMatch = content.match(/const COUNTRIES: Country\[] = \[([\s\S]*?)\];/);
if (countriesMatch) {
  const countriesContent = countriesMatch[1];
  console.log('国家列表内容长度:', countriesContent.length);
  
  // 查找所有国家代码
  const codeMatches = countriesContent.match(/\{ code: '(\w+)', name: '([^}]+)' \}/g);
  if (codeMatches) {
    console.log('国家总数:', codeMatches.length);
    
    // 提取所有代码和名称
    const countries = codeMatches.map(match => {
      const codeMatch = match.match(/\{ code: '(\w+)', name: '([^}]+)' \}/);
      return codeMatch ? { code: codeMatch[1], name: codeMatch[2] } : null;
    }).filter(country => country !== null);
    
    // 检查重复代码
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
    if (mtCountries.length > 1) {
      console.log('发现多个马耳他(MT)条目:');
      mtCountries.forEach(country => {
        console.log(`  ${country.code}: ${country.name}`);
      });
    } else if (mtCountries.length === 1) {
      console.log('马耳他(MT)条目:');
      console.log(`  ${mtCountries[0].code}: ${mtCountries[0].name}`);
    } else {
      console.log('未找到马耳他(MT)条目');
    }
  }
} else {
  console.log('未找到国家列表定义');
}