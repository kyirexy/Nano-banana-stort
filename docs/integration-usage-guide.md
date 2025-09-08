# 🚀 集成使用指南

## 📋 快速开始

### 第一步：获取API密钥

#### **1.1 获取 Fal.ai API密钥**
```bash
# 访问 fal.ai 官网
https://fal.ai/

# 注册账户（免费）
# 登录后进入 Dashboard
# 点击 "API Keys" 
# 点击 "Generate New Key"
# 复制生成的API密钥
```

#### **1.2 获取 ElevenLabs API密钥**
```bash
# 访问 ElevenLabs 官网
https://elevenlabs.io/

# 注册账户（免费额度）
# 登录后进入 Profile
# 点击 "API Keys"
# 点击 "Create API Key"
# 复制生成的API密钥
```

### 第二步：测试API连接

#### **2.1 访问测试页面**
```bash
# 启动项目
cd gemini-story
npm run dev

# 访问测试页面
http://localhost:3000/test-api
```

#### **2.2 测试 Fal.ai**
1. 点击 **"Fal.ai 图片生成"** 标签
2. 输入你的 fal.ai API密钥
3. 选择模型：`fal-ai/flux/schnell`
4. 输入测试提示词：`A cute rabbit character for children's story, cartoon style`
5. 点击 **"生成"** 按钮
6. 等待2-5秒查看生成的图片

#### **2.3 测试 ElevenLabs**
1. 点击 **"ElevenLabs 语音生成"** 标签
2. 输入你的 ElevenLabs API密钥
3. 选择语音：`21m00Tcm4TlvDq8ikWAM` (Rachel)
4. 输入测试文本：`Hello, welcome to our magical story world!`
5. 点击 **"生成"** 按钮
6. 等待几秒钟，然后播放生成的音频

---

## 🎭 在角色生成中使用 Fal.ai

### **角色生成流程**
1. 访问 **"创建新故事"** 页面
2. 选择故事模板
3. 在角色生成部分：
   - 选择角色模板
   - 点击 **"生成角色"** 按钮
   - 系统会使用 fal.ai 生成高质量角色图片

### **角色生成优势**
- ✅ **更高质量**：fal.ai 生成的图片质量更高
- ✅ **更快速度**：2-5秒快速生成
- ✅ **更好效果**：专业的图像生成效果

---

## 🎤 在故事中使用 ElevenLabs

### **场景语音生成**
1. 在故事板页面
2. 为每个场景生成图片后
3. 点击 **"生成语音"** 按钮
4. 系统会使用 ElevenLabs 将场景描述转换为语音

### **语音功能特点**
- ✅ **自然语音**：高质量AI语音合成
- ✅ **多语言支持**：支持多种语言
- ✅ **情感表达**：支持不同情感和语调

---

## 🔧 配置管理

### **API密钥存储**
```typescript
// API密钥会自动保存到本地存储
localStorage.setItem('falAIKey', 'your-fal-ai-key')
localStorage.setItem('elevenlabsApiKey', 'your-elevenlabs-key')
```

### **服务选择**
```typescript
// 在角色生成时选择服务
const generateCharacter = async (useFalAI = true) => {
  // 使用 fal.ai 生成角色
  // 使用 Gemini 生成场景（保持角色一致性）
}
```

---

## 💰 成本控制

### **Fal.ai 定价**
- **Flux Schnell**: $0.005/次
- **Flux Dev**: $0.01/次  
- **Flux Pro**: $0.05/次

### **ElevenLabs 定价**
- **免费额度**: 每月10,000字符
- **付费**: $0.0001/字符

### **成本优化建议**
1. **角色生成**：使用 fal.ai (高质量，按需付费)
2. **场景生成**：使用 Gemini (免费，角色一致性好)
3. **语音生成**：合理使用 ElevenLabs 免费额度

---

## 🎯 最佳实践

### **1. 角色生成策略**
```typescript
// 推荐配置
const characterGeneration = {
  service: 'fal-ai',           // 使用 fal.ai
  model: 'flux/schnell',       // 快速模型
  style: 'cartoon',           // 卡通风格
  quality: 'high'             // 高质量
}
```

### **2. 场景生成策略**
```typescript
// 推荐配置
const sceneGeneration = {
  service: 'gemini',          // 使用 Gemini
  reason: 'character_consistency', // 保持角色一致性
  cost: 'free'                // 免费
}
```

### **3. 语音生成策略**
```typescript
// 推荐配置
const audioGeneration = {
  service: 'elevenlabs',      // 使用 ElevenLabs
  voice: 'rachel',           // Rachel 语音
  usage: 'key_scenes_only'   // 仅关键场景
}
```

---

## 🚨 常见问题

### **Q: API密钥无效怎么办？**
A: 检查密钥是否正确复制，确保账户有足够额度。

### **Q: 生成失败怎么办？**
A: 检查网络连接，尝试重新生成，或联系技术支持。

### **Q: 如何节省成本？**
A: 合理使用免费额度，选择性价比高的模型。

### **Q: 可以同时使用多个服务吗？**
A: 可以！系统支持智能选择最适合的服务。

---

## 📊 使用统计

### **生成历史**
- 所有生成的图片和音频都会保存
- 可以在故事板页面查看历史记录
- 支持重新生成和编辑

### **成本跟踪**
- 系统会跟踪API使用情况
- 提供成本估算和建议
- 帮助优化使用策略

---

## 🎉 总结

通过集成 **fal.ai** 和 **ElevenLabs**，你的项目现在具备：

### **🎨 图像生成能力**
- **角色生成**: fal.ai (高质量)
- **场景生成**: Gemini (角色一致性)
- **灵活选择**: 根据需求选择服务

### **🎤 语音合成能力**
- **场景旁白**: ElevenLabs
- **多语言支持**: 支持多种语言
- **情感表达**: 丰富的语音效果

### **🔧 技术优势**
- **模块化设计**: 易于维护和扩展
- **智能选择**: 自动选择最适合的服务
- **成本控制**: 合理的成本管理

现在你可以创建更丰富、更专业的故事作品了！🎨🎤✨
