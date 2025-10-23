# 开发模式配置指南

## 📋 概述

为了方便开发调试，系统支持**开发模式**，在此模式下会自动使用默认的工作用户登录，无需手动输入用户名密码。

---

## 🚀 快速开始

### 启用开发模式

在 `.env` 文件中设置：

```env
NEXT_PUBLIC_DEV_MODE="true"
```

### 禁用开发模式（生产环境）

```env
NEXT_PUBLIC_DEV_MODE="false"
# 或者直接注释掉
# NEXT_PUBLIC_DEV_MODE="true"
```

---

## 👤 开发模式默认用户

当开发模式启用时，系统会自动使用以下默认用户：

| 字段 | 值 |
|------|------|
| **ID** | `dev-work-user` |
| **邮箱** | `work@dev.local` |
| **姓名** | `开发 用户` |
| **公司** | `开发测试公司` |
| **角色** | `Developer` |

---

## 🔧 功能说明

### 1. 自动登录

- ✅ 访问首页（`/`）时自动跳转到 `/dashboard`
- ✅ 访问 `/login` 时自动跳转到 `/dashboard`
- ✅ 无需手动输入用户名密码
- ✅ 自动保存到 `localStorage`

### 2. 开发体验优化

- 🚀 **快速启动**：启动项目后直接进入系统，无需登录
- 🔄 **热重载**：修改代码时保持登录状态
- 🐛 **调试友好**：专用的开发用户ID，便于调试
- 💾 **持久化**：刷新页面保持登录状态

### 3. 控制台提示

开发模式下，控制台会显示：
```
🔧 开发模式：自动使用工作用户登录
```

---

## 📁 相关文件

### 环境配置
- **文件**: `.env`
- **配置项**: `NEXT_PUBLIC_DEV_MODE`

### 认证提供者
- **文件**: `components/auth-provider.tsx`
- **功能**: 
  - 检测开发模式
  - 自动注入默认用户
  - 跳过认证流程

### 页面路由
- **首页**: `app/page.tsx` - 开发模式下直接跳转到dashboard
- **登录页**: `app/login/page.tsx` - 开发模式下自动跳转

---

## 🔒 安全说明

### ⚠️ 重要提示

1. **仅用于开发环境**
   - 开发模式**仅应在本地开发环境使用**
   - **严禁**在生产环境启用

2. **生产环境配置**
   ```env
   # 生产环境 .env
   NEXT_PUBLIC_DEV_MODE="false"
   ```

3. **部署检查清单**
   - [ ] 确认 `.env.production` 中 `NEXT_PUBLIC_DEV_MODE` 为 `false`
   - [ ] 检查环境变量配置
   - [ ] 测试登录流程正常工作

---

## 🎯 使用场景

### 适合使用开发模式的场景

✅ 本地开发调试  
✅ 前端UI开发  
✅ 功能测试  
✅ 性能调优  
✅ API接口测试  

### 不适合使用开发模式的场景

❌ 生产环境部署  
❌ 测试环境（需要测试登录功能）  
❌ 演示环境（需要展示登录流程）  
❌ 多用户权限测试  

---

## 🔄 切换模式

### 从开发模式切换到生产模式

```bash
# 1. 修改 .env
NEXT_PUBLIC_DEV_MODE="false"

# 2. 清除localStorage（可选）
# 打开浏览器控制台执行：
localStorage.removeItem('fincrm_user')

# 3. 刷新页面
```

### 从生产模式切换到开发模式

```bash
# 1. 修改 .env
NEXT_PUBLIC_DEV_MODE="true"

# 2. 刷新页面
# 系统会自动使用开发用户登录
```

---

## 🐛 故障排查

### 问题1: 开发模式未生效

**症状**: 设置了 `NEXT_PUBLIC_DEV_MODE="true"` 但仍然跳转到登录页

**解决方案**:
```bash
# 1. 确认环境变量已设置
cat .env | grep DEV_MODE

# 2. 重启开发服务器
# Ctrl+C 停止
npm run dev

# 3. 清除浏览器缓存
# Chrome: Ctrl+Shift+Delete
```

### 问题2: 控制台没有显示开发模式提示

**症状**: 没有看到 "🔧 开发模式：自动使用工作用户登录" 提示

**解决方案**:
```bash
# 检查环境变量
echo $NEXT_PUBLIC_DEV_MODE

# 或在代码中添加调试
console.log('DEV_MODE:', process.env.NEXT_PUBLIC_DEV_MODE)
```

### 问题3: 用户信息不正确

**症状**: 显示的用户不是开发用户

**解决方案**:
```javascript
// 打开浏览器控制台执行
localStorage.clear()
location.reload()
```

---

## 📊 对比：开发模式 vs 生产模式

| 特性 | 开发模式 | 生产模式 |
|------|----------|----------|
| 自动登录 | ✅ 是 | ❌ 否 |
| 登录页面 | ⏩ 跳过 | ✅ 显示 |
| 默认用户 | 🔧 开发用户 | 👤 需手动登录 |
| 安全性 | ⚠️ 低 | ✅ 高 |
| 适用场景 | 🛠️ 本地开发 | 🚀 生产部署 |
| 用户管理 | ❌ 无 | ✅ 完整 |

---

## 💡 最佳实践

### 1. .env 文件管理

```bash
# 开发环境 (.env.local)
NEXT_PUBLIC_DEV_MODE="true"

# 生产环境 (.env.production)
NEXT_PUBLIC_DEV_MODE="false"
```

### 2. Git配置

```bash
# .gitignore
.env.local
.env.*.local
```

### 3. 团队协作

```bash
# .env.example (提交到Git)
# 开发模式设置
# 设置为true时，跳过登录直接使用默认工作用户
NEXT_PUBLIC_DEV_MODE="true"

# 数据库
DATABASE_URL="file:./dev.db"
```

---

## 🔍 技术实现

### 核心逻辑

```typescript
// components/auth-provider.tsx
const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === "true"

if (isDevMode) {
  console.log("🔧 开发模式：自动使用工作用户登录")
  setUser(DEV_WORK_USER)
  localStorage.setItem("fincrm_user", JSON.stringify(DEV_WORK_USER))
}
```

### 自动跳转

```typescript
// app/page.tsx
if (isDevMode) {
  router.push("/dashboard")
  return
}
```

---

## 📝 更新日志

### v1.0.0 (2025-10-21)

- ✅ 初始实现开发模式功能
- ✅ 添加环境变量配置
- ✅ 实现自动登录
- ✅ 添加控制台提示
- ✅ 创建文档

---

## 🆘 获取帮助

如遇问题，请检查：

1. ✅ `.env` 文件配置是否正确
2. ✅ 开发服务器是否已重启
3. ✅ 浏览器控制台是否有错误
4. ✅ localStorage是否已清除

---

**注意**: 开发模式是为了提升开发效率而设计的功能，请在生产环境中务必禁用！
