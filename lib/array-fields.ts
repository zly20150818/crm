/**
 * SQLite数组字段处理工具
 * 
 * 由于SQLite不支持原生数组类型，这些字段在数据库中存储为JSON字符串
 * 使用此工具进行序列化和反序列化
 */

/**
 * 将数组序列化为JSON字符串(用于存储到数据库)
 */
export function serializeArray(arr: string[] | null | undefined): string {
  if (!arr || arr.length === 0) {
    return '[]';
  }
  return JSON.stringify(arr);
}

/**
 * 将JSON字符串反序列化为数组(从数据库读取后使用)
 */
export function deserializeArray(str: string | null | undefined): string[] {
  if (!str) {
    return [];
  }
  
  try {
    const parsed = JSON.parse(str);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Failed to parse array field:', error);
    return [];
  }
}

/**
 * 为产品模型处理数组字段
 */
export function normalizeProductArrayFields(product: any) {
  return {
    ...product,
    certifications: deserializeArray(product.certifications),
    images: deserializeArray(product.images),
  };
}

/**
 * 为文档模型处理数组字段
 */
export function normalizeDocumentArrayFields(document: any) {
  return {
    ...document,
    tags: deserializeArray(document.tags),
  };
}

/**
 * 为工作流步骤模型处理数组字段
 */
export function normalizeWorkflowStepArrayFields(step: any) {
  return {
    ...step,
    requiredDocuments: deserializeArray(step.requiredDocuments),
    dependencies: deserializeArray(step.dependencies),
  };
}
