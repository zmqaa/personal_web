# violet~ 💜
该项目为AI 生成，作者完全不懂技术捏

一个智能的个人知识管理系统，结合动漫追番、生活记录与 AI，让记录变得有趣且有意义。

---

## 🚀 快速上手 (给同学的指南)

如果你想在本地运行这个项目，请按照以下步骤操作：

### 1. 前置准备
- **Node.js**: 建议版本 18.x 或以上
- **MySQL**: 本地数据库服务（推荐使用 XAMPP, Navicat 或 Docker）
- **Git**: (可选)

### 2. 数据库配置
1. 在你的 MySQL 中创建一个名为 `personal_web` 的数据库。
2. 导入项目中的初始 SQL：
   - 打开 `database/schema.sql` 并运行内容以创建表结构。
   - (可选) 运行 `database/seed_demo_finance.sql` 等文件来填充示例数据。

### 3. 环境配置
1. 在项目根目录下，复制一份 `.env.example` 并重命名为 `.env.local`。
2. 编辑 `.env.local`，填入你的数据库账号密码：
   ```bash
   MYSQL_HOST=127.0.0.1
   MYSQL_USER=root
   MYSQL_PASSWORD=你的密码
   MYSQL_DATABASE=personal_web
   ```
3. (提示) AI 功能依赖 DeepSeek API，如果有 key 可以填入 `DEEPSEEK_API_KEY`。

### 4. 安装与运行
```bash
# 安装依赖 (建议在根目录下执行)
npm install

# 启动开发服务器
npm run dev
```
打开浏览器访问：`http://localhost:3000`

---

## 🎯 项目特色

- 📺 **动漫追番管理** - 记录观看进度、自动获取更新
- 🤖 **AI知识关联** - 自动发现记录之间的联系
- 📊 **数据可视化** - 精确观影统计、热力图分析
- 🎮 **游戏化体验** - 成就系统、连续记录奖励

## � 文档

- [**开发与更新日志**](docs/DEVELOPMENT.md): 包含开发路线图、更新日志与功能列表。

## �🚀 快速开始

1. 安装依赖：
```bash
npm install
```

2. 启动开发服务器：
```bash
npm run dev
```

3. 打开浏览器访问：`http://localhost:3000`

## 📁 项目结构

```
personal_web/
├── app/                 # Next.js 应用目录
│   ├── page.tsx        # 首页
│   ├── roadmap/        # 开发路线图页面
│   └── globals.css     # 全局样式
├── components/         # 可复用组件（待创建）
├── lib/               # 工具函数（待创建）
├── public/            # 静态资源（待创建）
├── ROADMAP.md         # 详细开发路线图
└── package.json       # 项目配置
```

## 📋 开发进度

查看 [ROADMAP.md](./ROADMAP.md) 了解详细的开发计划和进度。

也可以在网站的 `/roadmap` 页面实时查看开发状态！

## 🛠️ 技术栈

- **前端**: Next.js 14 + TypeScript + Tailwind CSS
- **后端**: Next.js API Routes
- **数据库**: JSON 文件数据库（本地 fs-db）
- **AI**: OpenAI/Claude API（计划）
- **爬虫**: Python（计划）

## 📝 开发理念

这是一个持续进化的项目，通过Agent开发的方式：
- ✨ 随时添加新想法到路线图
- 🔄 逐步实现每个功能
- 📅 记录从想法到完成的全过程
- 🎉 保持开发的乐趣和动力

## 🤝 开发方式

项目采用"想法驱动开发"：
1. 💡 有新想法就记录到 ROADMAP.md
2. 📝 标注想法日期和优先级
3. 🚀 通过Agent逐步实现
4. ✅ 完成后更新完成日期

## 📄 许可

本项目为个人项目，仅供学习和个人使用。

---

Let's grow together! 让我们一起培育这个violet~！
