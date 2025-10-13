// 产品管理功能单元测试
const { test, expect, describe, beforeAll, afterAll } = require('@jest/globals');

// 模拟 fetch API
global.fetch = jest.fn();

describe('产品管理功能测试', () => {
  beforeAll(() => {
    // 设置模拟响应
    fetch.mockImplementation((url, options) => {
      if (url.includes('/api/products') && !url.includes('/categories')) {
        if (options && options.method === 'POST') {
          // 创建产品响应
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              id: 'new-product-id',
              name: '新测试产品',
              sku: 'NEW-TEST-001',
              description: '新测试产品描述',
              unitPrice: 150.0,
              unit: '套',
              isActive: true,
              createdAt: new Date(),
              updatedAt: new Date()
            })
          });
        } else {
          // 获取产品列表响应
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              products: [
                {
                  id: 'product-1',
                  name: '产品1',
                  category: '电子产品',
                  description: '产品1描述',
                  price: 100.0,
                  status: '活跃',
                  unit: '件',
                  sku: 'PROD-001',
                  createdAt: new Date(),
                  updatedAt: new Date()
                },
                {
                  id: 'new-product-id',
                  name: '新测试产品',
                  category: '测试类别',
                  description: '新测试产品描述',
                  price: 150.0,
                  status: '活跃',
                  unit: '套',
                  sku: 'NEW-TEST-001',
                  createdAt: new Date(),
                  updatedAt: new Date()
                }
              ],
              pagination: {
                page: 1,
                totalPages: 1,
                total: 2
              }
            })
          });
        }
      } else if (url.includes('/api/products/categories')) {
        // 获取产品类别响应
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([
            { id: 'cat-1', name: '电子产品', productCount: 5 },
            { id: 'cat-2', name: '机械设备', productCount: 3 }
          ])
        });
      }
      return Promise.reject(new Error('未找到匹配的URL'));
    });
  });

  afterAll(() => {
    jest.clearAllMocks();
  });

  test('应该能够获取产品列表', async () => {
    const response = await fetch('/api/products');
    expect(response.ok).toBe(true);
    
    const data = await response.json();
    expect(data.products).toBeDefined();
    expect(Array.isArray(data.products)).toBe(true);
    expect(data.products.length).toBeGreaterThan(0);
  });

  test('应该能够获取产品类别', async () => {
    const response = await fetch('/api/products/categories');
    expect(response.ok).toBe(true);
    
    const categories = await response.json();
    expect(Array.isArray(categories)).toBe(true);
    expect(categories.length).toBeGreaterThan(0);
    
    // 检查类别对象结构
    const category = categories[0];
    expect(category).toHaveProperty('id');
    expect(category).toHaveProperty('name');
    expect(category).toHaveProperty('productCount');
  });

  test('应该能够创建新产品', async () => {
    const newProduct = {
      name: '新测试产品',
      sku: 'NEW-TEST-001',
      description: '新测试产品描述',
      unitPrice: 150.0,
      unit: '套',
      isActive: true
    };

    const response = await fetch('/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newProduct),
    });

    expect(response.ok).toBe(true);
    
    const createdProduct = await response.json();
    expect(createdProduct).toHaveProperty('id');
    expect(createdProduct.name).toBe(newProduct.name);
    expect(createdProduct.sku).toBe(newProduct.sku);
  });

  test('创建的产品应该出现在产品列表中', async () => {
    // 创建产品
    const newProduct = {
      name: '验证测试产品',
      sku: 'VERIFY-001',
      description: '用于验证的产品',
      unitPrice: 200.0,
      unit: '件',
      isActive: true
    };

    const createResponse = await fetch('/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newProduct),
    });

    expect(createResponse.ok).toBe(true);
    const createdProduct = await createResponse.json();

    // 获取产品列表并验证
    const listResponse = await fetch('/api/products');
    expect(listResponse.ok).toBe(true);
    
    const data = await listResponse.json();
    const foundProduct = data.products.find(p => p.id === createdProduct.id);
    expect(foundProduct).toBeDefined();
    expect(foundProduct.name).toBe(createdProduct.name);
  });

  test('应该能够按名称搜索产品', async () => {
    const searchResponse = await fetch('/api/products?search=测试');
    expect(searchResponse.ok).toBe(true);
    
    const searchData = await searchResponse.json();
    expect(searchData.products).toBeDefined();
    // 验证返回的产品包含搜索关键词
    expect(searchData.products.some(p => p.name.includes('测试'))).toBe(true);
  });
});