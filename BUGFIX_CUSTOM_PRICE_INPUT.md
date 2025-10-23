# 自定义价格输入问题修复

## 问题描述

### 问题1：输入体验差
原始代码使用 `value={item.customPrice.toFixed(2)}`，导致：
- 用户输入 "1" 后立即被格式化为 "1.00"
- 无法自然地输入多位数字（如想输入 "123"，只能输入一个数字）
- 无法输入小数点（输入 "12." 会立即变成 "12.00"）
- 光标位置混乱

### 问题2：总价不更新
修改自定义价格后，明细项目的总价没有重新计算，仍然显示旧的总价。

## 修复方案

### 1. 输入框改进
```tsx
// 之前
<Input
  type="number"
  value={item.customPrice !== undefined && item.customPrice !== null ? item.customPrice.toFixed(2) : ''}
  onChange={(e) => handleCustomPriceChange(index, e.target.value)}
  step={1}
  min="0"
/>

// 之后
<Input
  type="text"  // 改为text类型，避免浏览器number输入的默认行为
  value={item.customPrice !== undefined && item.customPrice !== null ? String(item.customPrice) : ''}
  onChange={(e) => handleCustomPriceChange(index, e.target.value)}
  onBlur={() => handleCustomPriceBlur(index)}  // 添加失去焦点事件
/>
```

### 2. 输入处理逻辑改进

#### handleCustomPriceChange（输入时）
- 允许输入中间状态（如 "12."）
- 直接存储字符串值，不进行格式化
- 如果输入值可以解析为有效数字且不以 `.` 结尾，实时更新总价
- 支持清空输入，恢复使用销售单价

#### handleCustomPriceBlur（失去焦点时）
- 将输入值格式化为2位小数的数字
- 重新计算总价：`totalPrice = customPrice × quantity`
- 处理无效输入，清空自定义价格并恢复使用销售单价

### 3. 总价计算逻辑修正

确保在所有相关操作中都正确计算总价：

#### a. 修改数量（handleQuantityChange）
```typescript
// 优先使用自定义价格，没有则使用销售单价
const priceToUse = (item.customPrice !== undefined && item.customPrice !== null) 
  ? (typeof item.customPrice === 'number' ? item.customPrice : parseFloat(item.customPrice))
  : unitPrice;
const totalPrice = Math.round(priceToUse * newQuantity * 100) / 100;
```

#### b. 修改利润率（handleProfitRateChange）
- 更新销售单价（基于新利润率）
- 保留自定义价格（不被清除）
- 如果有自定义价格，使用自定义价格计算总价
- 如果没有自定义价格，使用新的销售单价计算总价

#### c. 统一调整利润率（handleUniformProfitRateChange）
- 同上，保留所有产品的自定义价格
- 对每个产品应用相同的逻辑

## 用户体验改进

### ✅ 输入流畅
- 可以自然地输入 "123.45"
- 输入过程中不会被格式化打断
- 可以输入小数点而不会立即被格式化

### ✅ 实时反馈
- 输入有效数字时，总价实时更新
- 输入中间状态（如 "12."）时，总价保持不变

### ✅ 自动格式化
- 失去焦点时自动格式化为2位小数
- 无效输入会被清空

### ✅ 总价计算正确
- 有自定义价格时：`总价 = 自定义价格 × 数量`
- 无自定义价格时：`总价 = 销售单价 × 数量`
- 修改数量时自动重新计算
- 修改利润率时保留自定义价格

### ✅ 数据一致性
- 自定义价格在修改利润率后不会被清除
- 用户可以随时清空自定义价格恢复使用销售单价

## 测试场景

1. **基本输入**：输入 "123" → 显示 "123" → 失去焦点 → 格式化为 "123.00"
2. **小数输入**：输入 "12.5" → 显示 "12.5" → 总价实时更新 → 失去焦点保持 "12.5"
3. **中间状态**：输入 "12." → 显示 "12." → 总价不变 → 继续输入 "5" → 总价更新
4. **清空输入**：删除所有内容 → 自定义价格清空 → 总价恢复为销售单价 × 数量
5. **修改数量**：设置自定义价格10，数量改为5 → 总价 = 10 × 5 = 50
6. **修改利润率**：有自定义价格的产品，修改利润率 → 自定义价格保留 → 总价仍基于自定义价格计算
7. **无效输入**：输入字母或特殊字符 → 被拒绝，不更新值

## 技术细节

### 为什么使用 type="text" 而不是 type="number"？
- `type="number"` 在某些浏览器中有额外的行为（如滚轮改变值）
- `type="number"` 对小数点的处理在不同浏览器中不一致
- `type="text"` 配合正则验证可以完全控制输入行为

### 为什么存储字符串值？
- 允许输入中间状态（如 "12."）
- 避免频繁的字符串 ↔ 数字转换
- 只在失去焦点时进行一次格式化

### 为什么实时计算总价？
- 提供即时的视觉反馈
- 用户可以立即看到输入的影响
- 但不影响输入框本身的值（避免打断输入）

## 相关文件
- `app/quotations/create/page.tsx`
