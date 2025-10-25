# 项目开发规范

## 依赖管理
- 必须使用npm管理依赖，package.json中定义了Next.js 15.2.4、React 19+、Prisma 6.17.1等核心依赖版本，确保团队开发环境一致性
- 数据库操作必须使用@prisma/client 6.17.1版本，配合SQLite数据库，通过Prisma ORM进行数据访问
- UI组件必须使用Radix UI组件库和Tailwind CSS，确保一致的用户界面和交互体验
- 必须使用TypeScript 5+进行开发，确保类型安全和代码质量

## 代码组织
- 页面路由必须使用Next.js 15的App Router架构，页面文件必须位于app/目录，遵循文件路由约定
- React组件必须位于components/目录，使用函数式组件和Hooks，禁止使用类组件
- 业务逻辑服务必须位于services/trade/目录，使用单例模式导出服务实例，如exchangeRateService
- 工具函数必须位于lib/目录，如array-fields.ts用于处理SQLite数组字段的序列化和反序列化
- 类型定义必须位于types/目录，使用TypeScript接口和类型别名定义数据结构

## 数据处理
- SQLite数组字段必须使用lib/array-fields.ts中的serializeArray和deserializeArray函数进行序列化和反序列化处理
- 产品模型的数组字段必须使用normalizeProductArrayFields函数处理，确保certifications和images字段正确转换
- 文档模型的数组字段必须使用normalizeDocumentArrayFields函数处理，确保tags字段正确转换
- 工作流步骤模型的数组字段必须使用normalizeWorkflowStepArrayFields函数处理，确保requiredDocuments和dependencies字段正确转换

## API开发
- 货币转换必须使用ExchangeRateService服务，仅支持涉及人民币(CNY)的转换，不支持其他货币对之间的直接转换
- 汇率数据必须存储到exchangeRate表，包含fromCurrency、toCurrency、rate、date和source字段
- 文档上传必须使用DocumentStorageService服务，文件名必须按documentType和orderNumber生成标准格式
- API响应必须包含timestamp字段，格式为ISO 8601，便于客户端处理时间相关逻辑和数据同步

## 数据库设计
- 必须使用SQLite数据库配合Prisma ORM，数据库连接URL必须通过DATABASE_URL环境变量配置
- 数组字段必须存储为JSON字符串格式，使用serializeArray函数序列化，deserializeArray函数反序列化
- QuotationTemplate表必须包含quotationNumber唯一约束，确保报价单号唯一性
- 必须使用CUID作为默认ID生成策略，确保全局唯一标识符的一致性

## 测试机制
- 单元测试必须使用Jest框架，测试文件必须与源文件同名添加.test.ts后缀，位于__tests__/目录或相应模块内
- 数组字段处理函数必须包含往返测试，确保serializeArray和deserializeArray函数的正确性
- 服务类必须包含完整的CRUD操作测试，验证业务逻辑的正确实现
- 必须测试边界情况，包括null值、空数组、无效JSON等异常输入的处理

## 构建部署
- 必须使用Next.js 15进行构建，构建命令为npm run build，开发命令为npm run dev
- next.config.mjs必须配置eslint.ignoreDuringBuilds为true和typescript.ignoreBuildErrors为true，跳过构建时的类型检查错误
- 图片处理必须配置images.unoptimized为true，禁用Next.js的图片优化功能
- 必须使用tsconfig.json中的moduleResolution: "bundler"配置，确保模块解析与Next.js兼容

## 安全规范
- 数据库查询必须使用Prisma的参数化查询，防止SQL注入攻击
- 上传文件必须验证文件类型和大小，防止恶意文件上传
- API接口必须进行身份验证和权限控制，确保数据安全
- 环境变量必须使用.env文件管理敏感信息，如数据库连接URL