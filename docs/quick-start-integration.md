# 🚀 快速开始集成指南

## 概述

本指南将帮助你在5分钟内将 **fal.ai** 和 **ElevenLabs** 集成到你的 nano-banana-story 项目中。

---

## 📋 前置要求

- ✅ 已运行的 nano-banana-story 项目
- ✅ Node.js 和 npm 环境
- ✅ 网络连接

---

## 🔑 第一步：获取API密钥

### 1.1 获取 fal.ai API密钥
```bash
# 访问 fal.ai 官网
https://fal.ai/

# 注册账户
# 登录后进入 Dashboard > API Keys
# 点击 "Generate New Key"
# 复制生成的API密钥
```

### 1.2 获取 ElevenLabs API密钥
```bash
# 访问 ElevenLabs 官网
https://elevenlabs.io/

# 注册账户
# 登录后进入 Profile > API Keys
# 点击 "Create API Key"
# 复制生成的API密钥
```

---

## 🛠️ 第二步：测试集成

### 2.1 启动项目
```bash
cd gemini-story
npm run dev
```

### 2.2 访问测试页面
```bash
# 打开浏览器访问
http://localhost:3000/test-api
```

### 2.3 测试 fal.ai
1. 点击 "Fal.ai 图片生成" 标签
2. 输入你的 fal.ai API密钥
3. 选择模型（推荐：Flux Schnell）
4. 输入图片描述，例如：`A cute rabbit in a magical forest`
5. 点击 "生成" 按钮
6. 等待几秒钟查看生成的图片

### 2.4 测试 ElevenLabs
1. 点击 "ElevenLabs 语音生成" 标签
2. 输入你的 ElevenLabs API密钥
3. 选择语音（推荐：Rachel）
4. 输入要转换的文本，例如：`Hello, welcome to our story world!`
5. 点击 "生成" 按钮
6. 等待几秒钟，然后播放生成的音频

---

## 🎯 第三步：在故事中使用

### 3.1 为故事场景生成图片
```typescript
// 在故事板页面中，你可以选择使用 fal.ai 生成图片
// 只需要在生成时选择 "Fal.ai" 服务即可
```

### 3.2 为故事添加语音旁白
```typescript
// 为每个场景生成语音旁白
// 系统会自动使用 ElevenLabs 将场景描述转换为语音
```

---

## 🔧 第四步：配置和优化

### 4.1 设置默认服务
```typescript
// 在浏览器控制台中设置
localStorage.setItem('aiServiceSettings', JSON.stringify({
  preferredImageService: 'fal-ai',  // 或 'gemini'
  preferredSpeechService: 'elevenlabs'
}))
```

### 4.2 保存API密钥
```typescript
// API密钥会自动保存在浏览器本地存储中
// 下次使用时无需重新输入
```

---

## 📊 第五步：监控使用情况

### 5.1 查看生成历史
- 所有生成的图片和音频都会保存在项目中
- 可以在故事板页面查看历史记录

### 5.2 成本控制
- fal.ai: 按请求计费，每次生成约 $0.005
- ElevenLabs: 按字符计费，每字符约 $0.0001

---

## 🎉 完成！

恭喜！你已经成功集成了 fal.ai 和 ElevenLabs 到你的项目中。

### 你现在可以：
- ✅ 使用 fal.ai 生成高质量的图片
- ✅ 使用 ElevenLabs 生成自然的语音
- ✅ 在故事创作中结合多种AI服务
- ✅ 享受更丰富的创作体验

### 下一步建议：
1. 尝试不同的模型和语音
2. 为你的故事创建完整的音频版本
3. 探索更多AI服务集成
4. 分享你的创作成果

---

## 🆘 常见问题

### Q: API密钥无效怎么办？
A: 检查密钥是否正确复制，确保账户有足够的额度。

### Q: 生成失败怎么办？
A: 检查网络连接，尝试重新生成，或联系技术支持。

### Q: 如何节省成本？
A: 使用更便宜的模型，优化提示词，避免重复生成。

### Q: 可以同时使用多个服务吗？
A: 可以！你可以在不同场景中使用不同的AI服务。

---

## 📞 技术支持

如果遇到问题，可以：
1. 查看浏览器控制台的错误信息
2. 检查网络连接
3. 验证API密钥有效性
4. 联系项目维护者

祝你创作愉快！🎨🎤✨
