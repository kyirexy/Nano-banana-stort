# 部署教程

本文档详细介绍如何将 Nano Banana Story 项目部署到各种平台。

## 📋 部署前准备

### 1. 环境要求
- Node.js 18 或更高版本
- pnpm 或 npm 包管理器
- Git

### 2. API 密钥准备
确保你已经获取了以下 API 密钥：
- Google Gemini API Key
- Fal.ai API Key  
- ElevenLabs API Key

## 🚀 Vercel 部署（推荐）

Vercel 是 Next.js 的官方部署平台，提供最佳的性能和开发体验。

### 步骤 1: 准备代码
```bash
# 克隆项目
git clone https://github.com/kyirexy/Nano-banana-stort.git
cd Nano-banana-stort

# 安装依赖
pnpm install
```

### 步骤 2: Vercel 部署

#### 方法一：通过 Vercel CLI
```bash
# 安装 Vercel CLI
npm i -g vercel

# 登录 Vercel
vercel login

# 部署项目
vercel
```

#### 方法二：通过 GitHub 集成
1. 将代码推送到 GitHub 仓库
2. 访问 [Vercel Dashboard](https://vercel.com/dashboard)
3. 点击 "New Project"
4. 选择你的 GitHub 仓库
5. 配置环境变量（见下方）
6. 点击 "Deploy"

### 步骤 3: 配置环境变量
在 Vercel 项目设置中添加以下环境变量：

```env
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_FAL_API_KEY=your_fal_api_key
NEXT_PUBLIC_ELEVENLABS_API_KEY=your_elevenlabs_api_key
```

### 步骤 4: 自定义域名（可选）
1. 在 Vercel 项目设置中点击 "Domains"
2. 添加你的自定义域名
3. 按照提示配置 DNS 记录

## 🌐 Netlify 部署

### 步骤 1: 构建设置
创建 `netlify.toml` 文件：
```toml
[build]
  command = "pnpm build"
  publish = ".next"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### 步骤 2: 部署
1. 将代码推送到 GitHub
2. 访问 [Netlify](https://www.netlify.com/)
3. 点击 "New site from Git"
4. 选择你的仓库
5. 配置构建设置和环境变量
6. 点击 "Deploy site"

## 🐳 Docker 部署

### 步骤 1: 创建 Dockerfile
```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json pnpm-lock.yaml* ./
RUN corepack enable pnpm && pnpm i --frozen-lockfile

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Environment variables must be present at build time
ARG NEXT_PUBLIC_GEMINI_API_KEY
ARG NEXT_PUBLIC_FAL_API_KEY
ARG NEXT_PUBLIC_ELEVENLABS_API_KEY

ENV NEXT_PUBLIC_GEMINI_API_KEY=$NEXT_PUBLIC_GEMINI_API_KEY
ENV NEXT_PUBLIC_FAL_API_KEY=$NEXT_PUBLIC_FAL_API_KEY
ENV NEXT_PUBLIC_ELEVENLABS_API_KEY=$NEXT_PUBLIC_ELEVENLABS_API_KEY

RUN corepack enable pnpm && pnpm build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

### 步骤 2: 构建和运行
```bash
# 构建镜像
docker build -t nano-banana-story \
  --build-arg NEXT_PUBLIC_GEMINI_API_KEY=your_key \
  --build-arg NEXT_PUBLIC_FAL_API_KEY=your_key \
  --build-arg NEXT_PUBLIC_ELEVENLABS_API_KEY=your_key \
  .

# 运行容器
docker run -p 3000:3000 nano-banana-story
```

### 步骤 3: Docker Compose（可选）
创建 `docker-compose.yml`：
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_GEMINI_API_KEY=${NEXT_PUBLIC_GEMINI_API_KEY}
      - NEXT_PUBLIC_FAL_API_KEY=${NEXT_PUBLIC_FAL_API_KEY}
      - NEXT_PUBLIC_ELEVENLABS_API_KEY=${NEXT_PUBLIC_ELEVENLABS_API_KEY}
    env_file:
      - .env.local
```

运行：
```bash
docker-compose up -d
```

## ☁️ 云服务器部署

### 准备工作
1. 购买云服务器（阿里云、腾讯云、AWS 等）
2. 安装 Node.js 和 pnpm
3. 安装 PM2 进程管理器

### 部署步骤
```bash
# 1. 连接服务器
ssh user@your-server-ip

# 2. 克隆项目
git clone https://github.com/kyirexy/Nano-banana-stort.git
cd Nano-banana-stort

# 3. 安装依赖
pnpm install

# 4. 配置环境变量
cp .env.local.example .env.local
# 编辑 .env.local 添加 API 密钥

# 5. 构建项目
pnpm build

# 6. 安装 PM2
npm install -g pm2

# 7. 启动应用
pm2 start npm --name "nano-banana-story" -- start

# 8. 设置开机自启
pm2 startup
pm2 save
```

### Nginx 反向代理配置
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 🔧 环境变量配置详解

### 必需的环境变量
```env
# Google Gemini API - 用于 AI 图像生成
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key

# Fal.ai API - 用于 AI 图像生成
NEXT_PUBLIC_FAL_API_KEY=your_fal_api_key

# ElevenLabs API - 用于 AI 语音合成
NEXT_PUBLIC_ELEVENLABS_API_KEY=your_elevenlabs_api_key
```

### 可选的环境变量
```env
# 应用基础 URL
NEXT_PUBLIC_BASE_URL=https://your-domain.com

# 分析工具
NEXT_PUBLIC_ANALYTICS_ID=your_analytics_id
```

## 🚨 常见问题

### 1. 构建失败
- 检查 Node.js 版本是否为 18+
- 确保所有依赖都已正确安装
- 检查环境变量是否正确配置

### 2. API 调用失败
- 验证 API 密钥是否有效
- 检查 API 配额是否充足
- 确认网络连接正常

### 3. 部署后页面空白
- 检查控制台错误信息
- 确认静态资源路径正确
- 验证环境变量在生产环境中是否可用

### 4. 性能优化
- 启用 CDN 加速静态资源
- 配置适当的缓存策略
- 使用图片优化服务

## 📞 技术支持

如果在部署过程中遇到问题，可以：
1. 查看项目的 [Issues](https://github.com/kyirexy/Nano-banana-stort/issues)
2. 提交新的 Issue 描述问题
3. 参考官方文档和社区资源

---

祝你部署顺利！🎉