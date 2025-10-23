# 数据库管理指南

本文档说明如何管理外贸CRM系统的SQLite数据库。

## 📋 可用命令

### 数据库初始化命令

```bash
# 1️⃣ 完整初始化（推荐）- 清空数据库并重新初始化所有种子数据
npm run db:init

# 这个命令会依次执行：
# - 清空所有表数据
# - 导入基础种子数据（用户、客户、产品等）
# - 导入利润率配置
# - 检查数据库状态
```

### 单独执行命令

```bash
# 2️⃣ 只运行种子数据（如果数据库已有用户则跳过）
npm run seed

# 3️⃣ 只运行利润率配置
npm run seed:profit-rates

# 4️⃣ 清空数据库（慎用！）
npm run db:reset

# 5️⃣ 检查数据库内容
npm run db:check
```

### Prisma命令

```bash
# 查看数据库迁移状态
npx prisma migrate status

# 生成Prisma Client
npx prisma generate

# 同步数据库Schema（无迁移历史）
npx prisma db push

# 打开Prisma Studio数据库管理界面
npx prisma studio
```

---

## 📊 种子数据内容

运行 `npm run db:init` 后，数据库将包含以下演示数据：

### 👤 用户 (1条)
- **管理员账号**: admin@fincrm.com
  - 姓名: Admin User
  - 公司: FinCRM
  - 角色: Admin

### 🏢 客户 (3条)
1. **北京科技有限公司** (Beijing Technology Co., Ltd.)
   - 联系人: 张经理
   - 邮箱: zhangsan@beijingtech.com
   
2. **上海国际贸易公司** (Shanghai International Trading Co.)
   - 联系人: 李主管
   - 邮箱: lisi@shanghaitrading.com
   
3. **美国贸易公司** (American Trading Company)
   - 联系人: John Smith
   - 邮箱: john.smith@americantc.com

### 📦 产品分类 (3条)
- 电子产品 (Electronics)
- 家居用品 (Home & Garden)
- 服装 (Apparel)

### 🛍️ 产品 (5条)
1. **ELEC001** - 智能手机 (Smartphone) - $299.99
2. **ELEC002** - 平板电脑 (Tablet) - $199.99
3. **HOME001** - 陶瓷餐具套装 (Ceramic Dinnerware Set) - $89.99
4. **HOME002** - 不锈钢厨具 (Stainless Steel Cookware) - $149.99
5. **APP001** - 男士T恤 (Men's T-Shirt) - $19.99

### 💰 付款条款 (3条)
- 30%预付，70%见提单副本 (30% T/T Advance)
- 100%见提单副本 (100% T/T Against B/L Copy)
- 信用证付款 (L/C at Sight)

### 🚢 运输方式 (3条)
- 海运 (Sea Freight)
- 空运 (Air Freight)
- 陆运 (Land Transport)

### 📍 装运港 (3条)
- 上海港 (CNSHA)
- 深圳港 (CNSZX)
- 宁波港 (CNNGB)

### 🌍 目的港 (3条)
- 洛杉矶港 (USLAX)
- 鹿特丹港 (NLRTM)
- 新加坡港 (SGSIN)

### 🏦 银行信息 (2条)
- 中国银行上海分行 (Bank of China Shanghai Branch)
- 工商银行深圳支行 (ICBC Shenzhen Branch)

### 🏭 出口商信息 (2条)
- 上海国际贸易有限公司
- 深圳出口贸易公司

### 📈 利润率配置 (4条)
- **FOB**: 15%
- **CIF**: 12%
- **EXW**: 20%
- **DDP**: 10%

---

## 🔧 常见场景

### 场景1: 首次安装项目
```bash
# 1. 安装依赖
npm install --legacy-peer-deps

# 2. 初始化数据库
npm run db:init

# 3. 启动开发服务器
npm run dev
```

### 场景2: 数据库出现问题，需要重置
```bash
# 方法A: 使用快捷命令（推荐）
npm run db:init

# 方法B: 手动删除数据库文件
# 1. 删除 prisma/dev.db
# 2. 删除 prisma/dev.db-journal (如果存在)
# 3. 重新初始化
npx prisma db push
npm run seed
npm run seed:profit-rates
```

### 场景3: 只想查看数据库内容
```bash
# 方法A: 命令行检查
npm run db:check

# 方法B: 图形界面（推荐）
npx prisma studio
# 访问 http://localhost:5555
```

### 场景4: 修改了Schema，需要更新数据库
```bash
# 1. 同步Schema到数据库
npx prisma db push

# 2. 重新生成Prisma Client
npx prisma generate

# 3. 重启开发服务器
npm run dev
```

---

## ⚠️ 注意事项

### 数据丢失警告
- ❌ `npm run db:reset` 会删除所有数据，请谨慎使用
- ❌ `npm run db:init` 会先清空再重新初始化，现有数据会丢失
- ✅ 在生产环境使用前，务必备份 `prisma/dev.db` 文件

### 种子数据逻辑
- `npm run seed` 会检查是否已有用户数据
- 如果已有用户，会跳过初始化
- 如果需要强制重新初始化，请使用 `npm run db:init`

### SQLite限制
- SQLite不支持原生数组类型，所有数组字段以JSON字符串存储
- 数据库文件位置: `prisma/dev.db`
- 并发写入能力较弱，不适合高并发生产环境

---

## 📚 相关文件

| 文件路径 | 说明 |
|---------|------|
| `prisma/schema.prisma` | 数据库Schema定义 |
| `prisma/seed.ts` | 主种子数据脚本 |
| `prisma/seed-profit-rates.ts` | 利润率配置种子数据 |
| `scripts/reset-database.ts` | 数据库重置脚本 |
| `scripts/check-database.ts` | 数据库检查脚本 |
| `prisma/dev.db` | SQLite数据库文件 |
| `.env` | 环境变量配置（包含DATABASE_URL） |

---

## 🆘 故障排查

### 问题1: `npm run seed` 说跳过初始化
**原因**: 数据库中已有用户数据

**解决方案**:
```bash
npm run db:init  # 这会先清空再重新初始化
```

### 问题2: Prisma Client找不到
**错误信息**: `Cannot find module '@prisma/client'`

**解决方案**:
```bash
npx prisma generate
npm run dev
```

### 问题3: 数据库锁定错误
**错误信息**: `database is locked`

**原因**: 有其他进程正在使用数据库

**解决方案**:
1. 关闭所有Prisma Studio实例
2. 停止开发服务器 (Ctrl+C)
3. 重试操作

### 问题4: Schema不同步
**错误信息**: `Prisma schema loaded from prisma/schema.prisma differs from the one in the Prisma Client`

**解决方案**:
```bash
npx prisma generate
```

---

## 📞 支持

如有其他问题，请检查：
- Prisma官方文档: https://www.prisma.io/docs
- SQLite文档: https://www.sqlite.org/docs.html
- 项目README.md
