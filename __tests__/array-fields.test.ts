/**
 * SQLite 数组字段处理工具测试
 */

import {
  serializeArray,
  deserializeArray,
  normalizeProductArrayFields,
  normalizeDocumentArrayFields,
  normalizeWorkflowStepArrayFields
} from '../lib/array-fields';

describe('Array Fields Utilities', () => {
  describe('serializeArray', () => {
    it('应该将数组序列化为JSON字符串', () => {
      expect(serializeArray(['a', 'b', 'c'])).toBe('["a","b","c"]');
    });

    it('应该处理空数组', () => {
      expect(serializeArray([])).toBe('[]');
    });

    it('应该处理null值', () => {
      expect(serializeArray(null)).toBe('[]');
    });

    it('应该处理undefined值', () => {
      expect(serializeArray(undefined)).toBe('[]');
    });
  });

  describe('deserializeArray', () => {
    it('应该将JSON字符串反序列化为数组', () => {
      expect(deserializeArray('["a","b","c"]')).toEqual(['a', 'b', 'c']);
    });

    it('应该处理空数组字符串', () => {
      expect(deserializeArray('[]')).toEqual([]);
    });

    it('应该处理null值', () => {
      expect(deserializeArray(null)).toEqual([]);
    });

    it('应该处理undefined值', () => {
      expect(deserializeArray(undefined)).toEqual([]);
    });

    it('应该处理无效JSON并返回空数组', () => {
      expect(deserializeArray('invalid json')).toEqual([]);
    });

    it('应该处理非数组JSON并返回空数组', () => {
      expect(deserializeArray('{"key":"value"}')).toEqual([]);
    });
  });

  describe('normalizeProductArrayFields', () => {
    it('应该反序列化产品的数组字段', () => {
      const product = {
        id: '1',
        name: 'Test Product',
        certifications: '["ISO9001","CE"]',
        images: '["/img1.jpg","/img2.jpg"]'
      };

      const normalized = normalizeProductArrayFields(product);

      expect(normalized.certifications).toEqual(['ISO9001', 'CE']);
      expect(normalized.images).toEqual(['/img1.jpg', '/img2.jpg']);
      expect(normalized.id).toBe('1');
      expect(normalized.name).toBe('Test Product');
    });

    it('应该处理空字段', () => {
      const product = {
        id: '1',
        certifications: null,
        images: '[]'
      };

      const normalized = normalizeProductArrayFields(product);

      expect(normalized.certifications).toEqual([]);
      expect(normalized.images).toEqual([]);
    });
  });

  describe('normalizeDocumentArrayFields', () => {
    it('应该反序列化文档的标签字段', () => {
      const document = {
        id: '1',
        fileName: 'test.pdf',
        tags: '["发票","FOB","2024"]'
      };

      const normalized = normalizeDocumentArrayFields(document);

      expect(normalized.tags).toEqual(['发票', 'FOB', '2024']);
      expect(normalized.id).toBe('1');
      expect(normalized.fileName).toBe('test.pdf');
    });
  });

  describe('normalizeWorkflowStepArrayFields', () => {
    it('应该反序列化工作流步骤的数组字段', () => {
      const step = {
        id: '1',
        name: 'Step 1',
        requiredDocuments: '["doc1","doc2"]',
        dependencies: '["step0"]'
      };

      const normalized = normalizeWorkflowStepArrayFields(step);

      expect(normalized.requiredDocuments).toEqual(['doc1', 'doc2']);
      expect(normalized.dependencies).toEqual(['step0']);
      expect(normalized.id).toBe('1');
      expect(normalized.name).toBe('Step 1');
    });
  });

  describe('序列化和反序列化往返测试', () => {
    it('数组应该能够正确往返转换', () => {
      const original = ['item1', 'item2', 'item3'];
      const serialized = serializeArray(original);
      const deserialized = deserializeArray(serialized);

      expect(deserialized).toEqual(original);
    });

    it('空数组应该能够正确往返转换', () => {
      const original: string[] = [];
      const serialized = serializeArray(original);
      const deserialized = deserializeArray(serialized);

      expect(deserialized).toEqual(original);
    });

    it('包含中文的数组应该能够正确往返转换', () => {
      const original = ['认证1', '认证2', '认证3'];
      const serialized = serializeArray(original);
      const deserialized = deserializeArray(serialized);

      expect(deserialized).toEqual(original);
    });
  });
});
