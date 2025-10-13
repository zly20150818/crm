#!/usr/bin/env node

/**
 * 从数据库导出文件中提取客户数据的脚本
 * 用于生成可导入到系统中的客户Excel文件
 * 使用与导出功能一致的中文表头
 */

const XLSX = require('xlsx');
const path = require('path');

// 定义文件路径
const inputFile = path.resolve(__dirname, '../prisma/database_export.xlsx');
const outputFile = path.resolve(__dirname, '../data/import-customers-from-db.xlsx');

console.log('正在从database_export.xlsx中提取客户数据用于导入...');

try {
  // 检查输入文件是否存在
  if (!require('fs').existsSync(inputFile)) {
    throw new Error(`输入文件不存在: ${inputFile}`);
  }

  // 读取Excel文件
  const workbook = XLSX.readFile(inputFile);
  
  // 检查是否有customers工作表
  if (!workbook.SheetNames.includes('customers')) {
    throw new Error('未找到customers工作表');
  }
  
  // 获取customers工作表
  const customersWorksheet = workbook.Sheets['customers'];
  
  // 将工作表转换为JSON数据
  const customersData = XLSX.utils.sheet_to_json(customersWorksheet);
  
  console.log(`成功读取到 ${customersData.length} 个客户`);
  
  // 创建新的工作簿用于输出
  const newWorkbook = XLSX.utils.book_new();
  
  // 定义导入文件的表头（与导出功能保持一致的中文表头）
  const headers = [
    "ID", "客户姓名", "公司名称_EN", "公司名称_CN", "电话", "邮箱", 
    "国家", "地址", "信用等级", "税号", "货币", "语言", "备注", 
    "创建时间", "更新时间"
  ];
  
  // 转换数据格式
  const importData = [
    headers,
    ...customersData.map((customer, index) => {
      return [
        customer.id || customer["ID"] || "",  // ID字段
        customer.contact_person || customer["contact_person"] || "",  // 客户姓名
        customer.company_name_en || customer["company_name_en"] || "",  // 公司名称_EN
        customer.company_name_cn || customer["company_name_cn"] || "",  // 公司名称_CN
        customer.contact_phone || customer["contact_phone"] || "",  // 电话
        customer.contact_email || customer["contact_email"] || "",  // 邮箱
        customer.country || customer["country"] || "",  // 国家
        customer.address_en || customer["address_en"] || "",  // 地址
        "",  // 信用等级（数据库导出文件中没有此字段）
        "",  // 税号（数据库导出文件中没有此字段）
        "USD",  // 货币（默认USD）
        "en",  // 语言（默认en）
        "",  // 备注（数据库导出文件中没有此字段）
        customer.created_at || customer["created_at"] || "",  // 创建时间
        customer.updated_at || customer["updated_at"] || ""  // 更新时间
      ];
    })
  ];
  
  // 创建新的工作表
  const newWorksheet = XLSX.utils.aoa_to_sheet(importData);
  
  // 设置列宽
  const colWidths = [
    { wch: 25 }, // ID
    { wch: 15 }, // 客户姓名
    { wch: 25 }, // 公司名称_EN
    { wch: 25 }, // 公司名称_CN
    { wch: 15 }, // 电话
    { wch: 25 }, // 邮箱
    { wch: 15 }, // 国家
    { wch: 30 }, // 地址
    { wch: 10 }, // 信用等级
    { wch: 15 }, // 税号
    { wch: 10 }, // 货币
    { wch: 10 }, // 语言
    { wch: 30 }, // 备注
    { wch: 20 }, // 创建时间
    { wch: 20 }  // 更新时间
  ];
  newWorksheet["!cols"] = colWidths;
  
  // 将工作表添加到工作簿
  XLSX.utils.book_append_sheet(newWorkbook, newWorksheet, "客户数据");
  
  // 确保输出目录存在
  const outputDir = path.dirname(outputFile);
  if (!require('fs').existsSync(outputDir)) {
    require('fs').mkdirSync(outputDir, { recursive: true });
  }
  
  // 导出文件
  XLSX.writeFile(newWorkbook, outputFile);
  
  console.log('成功创建导入文件:', outputFile);
  
  // 显示数据预览
  console.log('\n导入数据预览:');
  importData.forEach((row, index) => {
    if (index === 0) {
      console.log('表头:', row.join(' | '));
    } else if (index <= 3) {
      // 只显示前3条数据预览
      console.log(`数据${index}: ${row.join(' | ')}`);
    } else if (index === 4) {
      console.log('...');
    }
  });
  
  console.log(`\n此文件可用于导入客户数据到系统中。`);
  console.log('文件包含了从database_export.xlsx中提取的所有客户，并使用了与导出功能一致的中文表头。');
  
} catch (error) {
  console.error('处理Excel文件时出错:', error.message);
  process.exit(1);
}