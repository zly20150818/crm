# SQLite 数组字段处理指南

## 背景

由于 SQLite 不支持原生数组类型，项目中的以下字段在数据库中以 JSON 字符串形式存储：

### 受影响的字段

1. **Product 模型**
   - `certifications`: 产品认证列表
   - `images`: 产品图片URL列表

2. **Document 模型**
   - `tags`: 文档标签列表

3. **WorkflowTemplateStep 模型**
   - `requiredDocuments`: 必需文档列表
   - `dependencies`: 依赖步骤ID列表

## 使用方法

### 导入工具函数

```typescript
import { 
  serializeArray, 
  deserializeArray,
  normalizeProductArrayFields,
  normalizeDocumentArrayFields,
  normalizeWorkflowStepArrayFields
} from '@/lib/array-fields';
```

### 1. 写入数据库时（序列化）

将数组转换为JSON字符串：

```typescript
// 单个字段
const product = await prisma.product.create({
  data: {
    name: '产品名称',
    sku: 'SKU001',
    certifications: serializeArray(['ISO9001', 'CE']),
    images: serializeArray(['/img1.jpg', '/img2.jpg']),
    // ... 其他字段
  }
});

// 更新时
await prisma.product.update({
  where: { id: productId },
  data: {
    certifications: serializeArray(certificationsArray),
    images: serializeArray(imagesArray)
  }
});
```

### 2. 从数据库读取时（反序列化）

将JSON字符串转换回数组：

```typescript
// 方式1：使用normalize函数（推荐）
const product = await prisma.product.findUnique({
  where: { id: productId }
});

const normalizedProduct = normalizeProductArrayFields(product);
// normalizedProduct.certifications 和 images 现在是数组类型

// 方式2：单独处理字段
const certifications = deserializeArray(product.certifications);
const images = deserializeArray(product.images);
```

### 3. API 返回数据示例

```typescript
// app/api/products/[id]/route.ts
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true }
  });

  // 返回格式化后的数据
  return Response.json({
    ...product,
    ...normalizeProductArrayFields(product),
    // 其他格式化逻辑
  });
}
```

### 4. 完整示例：产品创建与更新

```typescript
// 创建产品
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { certifications, images, ...otherData } = body;

  const newProduct = await prisma.product.create({
    data: {
      ...otherData,
      certifications: serializeArray(certifications),
      images: serializeArray(images)
    }
  });

  // 返回反序列化后的数据
  return Response.json(normalizeProductArrayFields(newProduct));
}

// 更新产品
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const { certifications, images, ...otherData } = body;

  const updatedProduct = await prisma.product.update({
    where: { id },
    data: {
      ...otherData,
      certifications: serializeArray(certifications),
      images: serializeArray(images)
    }
  });

  return Response.json(normalizeProductArrayFields(updatedProduct));
}
```

## 工具函数说明

### serializeArray(arr)
将数组序列化为JSON字符串用于存储

```typescript
serializeArray(['a', 'b', 'c'])  // => '["a","b","c"]'
serializeArray([])                // => '[]'
serializeArray(null)              // => '[]'
```

### deserializeArray(str)
将JSON字符串反序列化为数组

```typescript
deserializeArray('["a","b","c"]')  // => ['a', 'b', 'c']
deserializeArray('[]')             // => []
deserializeArray(null)             // => []
deserializeArray('invalid')        // => [] (错误处理)
```

### normalize*ArrayFields(obj)
一次性处理模型中所有数组字段

```typescript
normalizeProductArrayFields(product)      // 处理 certifications 和 images
normalizeDocumentArrayFields(document)    // 处理 tags
normalizeWorkflowStepArrayFields(step)    // 处理 requiredDocuments 和 dependencies
```

## 注意事项

1. **总是序列化写入**：向数据库写入数据时，必须使用 `serializeArray()` 将数组转换为字符串
2. **总是反序列化读取**：从数据库读取后，必须使用 `deserializeArray()` 或 `normalize*ArrayFields()` 转换回数组
3. **API 边界处理**：在 API 层面进行转换，确保前端始终接收和发送数组类型
4. **错误处理**：`deserializeArray()` 内置了错误处理，解析失败时返回空数组
5. **性能考虑**：对于大量数据，考虑在数据库查询后批量处理而非逐个处理

## 已修改的文件

以下文件已经更新以支持数组字段处理：

- ✅ `lib/array-fields.ts` - 工具函数定义
- ✅ `app/api/products/[id]/route.ts` - 产品详情、更新、删除
- ✅ `app/api/products/route.ts` - 产品列表、创建
- ✅ `app/api/products/[id]/images/route.ts` - 产品图片上传、更新、删除

## 待修改的文件

需要在使用相关字段时进行类似修改：

- `app/api/documents/route.ts` - 文档创建和列表（tags 字段）
- `app/api/workflow/*/route.ts` - 工作流相关API（requiredDocuments 和 dependencies 字段）
- 任何其他直接访问这些数组字段的组件和服务

## 迁移注意

如果将来需要切换回 PostgreSQL：

1. 更新 `prisma/schema.prisma` 中的字段类型（String? → String[]）
2. 移除所有 `serializeArray` 和 `deserializeArray` 调用
3. 运行新的数据库迁移
4. 数据迁移：将JSON字符串批量转换回原生数组（如果有现有数据）
