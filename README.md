# Nano Banana Story - AI 绘本创作平台

一个基于 AI 技术的智能绘本创作平台，让用户能够轻松创建属于自己的故事世界。

## ✨ 功能特色

- 🎨 **AI 图片生成**: 集成 Gemini 和 Fal.ai 图像生成服务
- 🎵 **AI 语音合成**: 支持 ElevenLabs 语音生成技术
- 📚 **故事创作**: 完整的绘本创作工具链
- 🌍 **多语言支持**: 支持中文和英文界面
- 📱 **响应式设计**: 适配各种设备屏幕
- 🎭 **角色管理**: 创建和管理故事角色
- 📖 **项目管理**: 组织和管理多个故事项目

## 🛠️ 技术栈

- **前端框架**: Next.js 14 + React 18
- **UI 组件**: Radix UI + Tailwind CSS
- **状态管理**: Zustand
- **表单处理**: React Hook Form + Zod
- **AI 服务**: 
  - Google Gemini API
  - Fal.ai API
  - ElevenLabs API
- **开发语言**: TypeScript

## 🚀 快速开始

### 环境要求

- Node.js 18+ 
- pnpm (推荐) 或 npm

### 安装步骤

1. **克隆项目**
   ```bash
   git clone https://github.com/kyirexy/Nano-banana-stort.git
   cd Nano-banana-stort
   ```

2. **安装依赖**
   ```bash
   pnpm install
   # 或者
   npm install
   ```

3. **环境配置**
   
   复制环境变量文件：
   ```bash
   cp .env.local.example .env.local
   ```
   
   编辑 `.env.local` 文件，添加必要的 API 密钥：
   ```env
   # Google Gemini API
   NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key
   
   # Fal.ai API
   NEXT_PUBLIC_FAL_API_KEY=your_fal_api_key
   
   # ElevenLabs API
   NEXT_PUBLIC_ELEVENLABS_API_KEY=your_elevenlabs_api_key
   ```

4. **启动开发服务器**
   ```bash
   pnpm dev
   # 或者
   npm run dev
   ```

5. **访问应用**
   
   打开浏览器访问 [http://localhost:3000](http://localhost:3000)

## 📁 项目结构

```
├── app/                    # Next.js App Router 页面
│   ├── api/               # API 路由
│   ├── character/         # 角色管理页面
│   ├── create/            # 创作页面
│   ├── dashboard/         # 仪表板
│   └── ...
├── components/            # React 组件
│   ├── ui/               # UI 基础组件
│   └── ...
├── contexts/             # React Context
├── hooks/                # 自定义 Hooks
├── lib/                  # 工具库和配置
├── data/                 # 数据文件
├── docs/                 # 文档
└── public/               # 静态资源
```

## 🔧 API 密钥获取

### Google Gemini API
1. 访问 [Google AI Studio](https://makersuite.google.com/app/apikey)
2. 创建新的 API 密钥
3. 将密钥添加到环境变量中

### Fal.ai API
1. 访问 [Fal.ai](https://fal.ai/)
2. 注册账户并获取 API 密钥
3. 将密钥添加到环境变量中

### ElevenLabs API
1. 访问 [ElevenLabs](https://elevenlabs.io/)
2. 注册账户并获取 API 密钥
3. 将密钥添加到环境变量中

## 📝 使用说明

1. **创建新故事**: 点击"创建新故事"开始创作
2. **角色管理**: 在角色页面创建和管理故事角色
3. **场景编辑**: 使用 AI 生成图片和语音
4. **项目管理**: 在"我的项目"中查看和管理所有作品
5. **导出分享**: 完成后可导出或分享你的绘本

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

- [Next.js](https://nextjs.org/) - React 框架
- [Tailwind CSS](https://tailwindcss.com/) - CSS 框架
- [Radix UI](https://www.radix-ui.com/) - UI 组件库
- [Google Gemini](https://ai.google.dev/) - AI 图像生成
- [Fal.ai](https://fal.ai/) - AI 图像生成
- [ElevenLabs](https://elevenlabs.io/) - AI 语音合成

---

如果这个项目对你有帮助，请给个 ⭐️ 支持一下！