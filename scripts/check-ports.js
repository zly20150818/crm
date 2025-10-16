const fs = require('fs');
const path = require('path');

// 读取国家港口服务文件
const countryPortServicePath = path.join(__dirname, '../services/trade/CountryPortService.ts');
const content = fs.readFileSync(countryPortServicePath, 'utf8');

// 查找中国港口定义部分
const chinaPortsMatch = content.match(/const CHINA_PORTS: Port\[] = \[([\s\S]*?)\];/);
if (chinaPortsMatch) {
  const portsContent = chinaPortsMatch[1];
  console.log('中国港口列表内容长度:', portsContent.length);
  
  // 查找所有港口ID
  const idMatches = portsContent.match(/\{ id: '(\w+)', name: '([^}]+)', code: '([^}]+)', country: '([^}]+)', city: '([^}]+)', type: '([^}]+)' \}/g);
  if (idMatches) {
    console.log('中国港口总数:', idMatches.length);
    
    // 提取所有ID
    const ids = idMatches.map(match => {
      const idMatch = match.match(/\{ id: '(\w+)', name: '([^}]+)', code: '([^}]+)', country: '([^}]+)', city: '([^}]+)', type: '([^}]+)' \}/);
      return idMatch ? idMatch[1] : null;
    }).filter(id => id !== null);
    
    // 检查重复ID
    const uniqueIds = [...new Set(ids)];
    if (ids.length !== uniqueIds.length) {
      console.log('发现重复的港口ID!');
      const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
      console.log('重复的ID:', [...new Set(duplicates)]);
    } else {
      console.log('没有发现重复的港口ID');
    }
  }
}

// 查找其他国家港口定义部分
const otherPortsMatch = content.match(/const OTHER_PORTS: Port\[] = \[([\s\S]*?)\];/);
if (otherPortsMatch) {
  const portsContent = otherPortsMatch[1];
  console.log('其他国家港口列表内容长度:', portsContent.length);
  
  // 查找所有港口ID
  const idMatches = portsContent.match(/\{ id: '(\w+)', name: '([^}]+)', code: '([^}]+)', country: '([^}]+)', city: '([^}]+)', type: '([^}]+)' \}/g);
  if (idMatches) {
    console.log('其他国家港口总数:', idMatches.length);
    
    // 提取所有ID
    const ids = idMatches.map(match => {
      const idMatch = match.match(/\{ id: '(\w+)', name: '([^}]+)', code: '([^}]+)', country: '([^}]+)', city: '([^}]+)', type: '([^}]+)' \}/);
      return idMatch ? idMatch[1] : null;
    }).filter(id => id !== null);
    
    // 检查重复ID
    const uniqueIds = [...new Set(ids)];
    if (ids.length !== uniqueIds.length) {
      console.log('发现重复的港口ID!');
      const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
      console.log('重复的ID:', [...new Set(duplicates)]);
    } else {
      console.log('没有发现重复的港口ID');
    }
  }
}