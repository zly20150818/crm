#!/usr/bin/env node

/**
 * 从数据库导出文件中提取产品数据的脚本
 * 用于生成可导入到系统中的产品Excel文件
 * 使用与导出功能一致的中文表头
 */

const XLSX = require('xlsx');
const path = require('path');

// 定义文件路径
const inputFile = path.resolve(__dirname, '../prisma/database_export.xlsx');
const outputFile = path.resolve(__dirname, '../data/import-products-from-db.xlsx');

console.log('正在从database_export.xlsx中提取产品数据用于导入...');

try {
  // 检查输入文件是否存在
  if (!require('fs').existsSync(inputFile)) {
    throw new Error(`输入文件不存在: ${inputFile}`);
  }

  // 读取Excel文件
  const workbook = XLSX.readFile(inputFile);
  
  // 检查是否有products和product_categories工作表
  if (!workbook.SheetNames.includes('products')) {
    throw new Error('未找到products工作表');
  }
  
  if (!workbook.SheetNames.includes('product_categories')) {
    throw new Error('未找到product_categories工作表');
  }
  
  // 获取products和product_categories工作表
  const productsWorksheet = workbook.Sheets['products'];
  const categoriesWorksheet = workbook.Sheets['product_categories'];
  
  // 将工作表转换为JSON数据
  const productsData = XLSX.utils.sheet_to_json(productsWorksheet);
  const categoriesData = XLSX.utils.sheet_to_json(categoriesWorksheet);
  
  console.log(`成功读取到 ${productsData.length} 个产品`);
  console.log(`成功读取到 ${categoriesData.length} 个类别`);
  
  // 创建类别ID到名称的映射
  const categoryMap = {};
  categoriesData.forEach(category => {
    categoryMap[category.id] = {
      name_cn: category.name_cn,
      name_en: category.name_en
    };
  });
  
  // 创建新的工作簿用于输出
  const newWorkbook = XLSX.utils.book_new();
  
  // 定义导入文件的表头（与导出功能保持一致的中文表头）
  const headers = [
    "ID", "SKU", "中文名称", "英文名称", "类别", "中文描述", "英文描述", 
    "单价", "单位", "重量", "体积", "HS编码", "规格", "包装信息", 
    "认证", "是否激活", "创建时间", "更新时间"
  ];
  
  // 转换数据格式
  const importData = [
    headers,
    ...productsData.map((product, index) => {
      // 生成SKU，如果原始数据中没有SKU则生成一个
      let sku = product.sku || product.SKU || "";
      if (!sku) {
        // 基于产品名称和ID生成SKU
        const namePart = (product.name_cn || product["中文名称"] || `PRODUCT-${index+1}`).substring(0, 20).replace(/\s+/g, '-').toUpperCase();
        sku = `${namePart}-${index+1}`;
      }
      
      // 获取类别名称
      let categoryName = "";
      if (product.category_id && categoryMap[product.category_id]) {
        categoryName = categoryMap[product.category_id].name_cn; // 使用中文名称
      }
      
      return [
        product.id || product["ID"] || "",  // ID字段
        sku,  // SKU（确保不为空）
        product.name_cn || product["中文名称"] || "",  // 中文名称
        product.name_en || product["英文名称"] || "",  // 英文名称
        categoryName,  // 类别（从category_id转换而来）
        product.description_cn || product["中文描述"] || "",  // 中文描述
        product.description_en || product["英文描述"] || "",  // 英文描述
        product.unitPrice !== undefined ? product.unitPrice : (product["单价"] !== undefined ? product["单价"] : ""),  // 单价
        product.unit || product["单位"] || "PCS",  // 单位（默认为PCS）
        product.weight !== undefined ? product.weight : (product["重量"] !== undefined ? product["重量"] : ""),  // 重量
        product.volume !== undefined ? product.volume : (product["体积"] !== undefined ? product["体积"] : ""),  // 体积
        product.hsCode || product["HS编码"] || "",  // HS编码
        product.specifications || product["规格"] || "",  // 规格
        product.packagingInfo || product["包装信息"] || "",  // 包装信息
        product.certifications ? (Array.isArray(product.certifications) ? product.certifications.join(';') : product.certifications) : (product["认证"] ? product["认证"] : ""),  // 认证
        product.isActive !== undefined ? (product.isActive ? '是' : '否') : (product["是否激活"] !== undefined ? (product["是否激活"] ? '是' : '否') : '是'),  // 是否激活
        product.createdAt || product["创建时间"] || "",  // 创建时间
        product.updatedAt || product["更新时间"] || ""  // 更新时间
      ];
    })
  ];
  
  // 创建新的工作表
  const newWorksheet = XLSX.utils.aoa_to_sheet(importData);
  
  // 设置列宽
  const colWidths = [
    { wch: 25 }, // ID
    { wch: 20 }, // SKU
    { wch: 25 }, // 中文名称
    { wch: 25 }, // 英文名称
    { wch: 15 }, // 类别
    { wch: 30 }, // 中文描述
    { wch: 30 }, // 英文描述
    { wch: 10 }, // 单价
    { wch: 10 }, // 单位
    { wch: 10 }, // 重量
    { wch: 10 }, // 体积
    { wch: 15 }, // HS编码
    { wch: 20 }, // 规格
    { wch: 20 }, // 包装信息
    { wch: 20 }, // 认证
    { wch: 10 }, // 是否激活
    { wch: 20 }, // 创建时间
    { wch: 20 }  // 更新时间
  ];
  newWorksheet["!cols"] = colWidths;
  
  // 将工作表添加到工作簿
  XLSX.utils.book_append_sheet(newWorkbook, newWorksheet, "产品数据");
  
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
  
  console.log(`\n此文件可用于导入产品数据到系统中。`);
  console.log('文件包含了从database_export.xlsx中提取的所有产品，并使用了与导出功能一致的中文表头。');
  
} catch (error) {
  console.error('处理Excel文件时出错:', error.message);
  process.exit(1);
}