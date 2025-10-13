#!/usr/bin/env node

/**
 * 从数据库导出文件中提取产品分类数据的脚本
 * 用于生成可导入到系统中的产品分类Excel文件
 * 使用与导出功能一致的中文表头
 */

const XLSX = require('xlsx');
const path = require('path');

// 定义文件路径
const inputFile = path.resolve(__dirname, '../prisma/database_export.xlsx');
const outputFile = path.resolve(__dirname, '../data/import-categories-from-db.xlsx');

console.log('正在从database_export.xlsx中提取产品分类数据用于导入...');

try {
  // 检查输入文件是否存在
  if (!require('fs').existsSync(inputFile)) {
    throw new Error(`输入文件不存在: ${inputFile}`);
  }

  // 读取Excel文件
  const workbook = XLSX.readFile(inputFile);
  
  // 检查是否有product_categories工作表
  if (!workbook.SheetNames.includes('product_categories')) {
    throw new Error('未找到product_categories工作表');
  }
  
  // 获取product_categories工作表
  const worksheet = workbook.Sheets['product_categories'];
  
  // 将工作表转换为JSON数据
  const rawData = XLSX.utils.sheet_to_json(worksheet);
  
  console.log(`成功读取到 ${rawData.length} 个产品分类`);
  
  // 创建新的工作簿用于输出
  const newWorkbook = XLSX.utils.book_new();
  
  // 定义导入文件的表头（与导出功能保持一致的中文表头）
  const headers = ["ID", "中文名称", "英文名称", "描述"];
  
  // 转换数据格式
  const importData = [
    headers,
    ...rawData.map(category => [
      category.id || "",  // ID字段
      category.name_cn || "",  // 中文名称
      category.name_en || "",  // 英文名称
      category.description_cn || category.description_en || ""  // 描述
    ])
  ];
  
  // 创建新的工作表
  const newWorksheet = XLSX.utils.aoa_to_sheet(importData);
  
  // 设置列宽
  const colWidths = [
    { wch: 25 }, // ID
    { wch: 20 }, // 中文名称
    { wch: 25 }, // 英文名称
    { wch: 35 }  // 描述
  ];
  newWorksheet["!cols"] = colWidths;
  
  // 将工作表添加到工作簿
  XLSX.utils.book_append_sheet(newWorkbook, newWorksheet, "产品分类");
  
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
    } else {
      console.log(`数据${index}: ${row.join(' | ')}`);
    }
  });
  
  console.log('\n此文件可用于导入产品分类数据到系统中。');
  console.log('文件包含了从database_export.xlsx中提取的所有产品分类，并使用了与导出功能一致的中文表头。');
  
} catch (error) {
  console.error('处理Excel文件时出错:', error.message);
  process.exit(1);
}