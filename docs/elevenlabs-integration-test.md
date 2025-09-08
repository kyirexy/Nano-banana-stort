# 🎤 ElevenLabs 集成测试指南

## ✅ 集成状态

**ElevenLabs 已成功集成到你的项目中！**

- ✅ **API 路由**: `/api/generation/elevenlabs`
- ✅ **默认 API 密钥**: 已配置你的密钥
- ✅ **测试界面**: 已更新测试页面
- ✅ **多种语音**: 支持多种语音选择
- ✅ **多语言模型**: 支持多语言语音合成

---

## 🚀 快速测试

### 第一步：启动项目
```bash
cd gemini-story
npm run dev
```

### 第二步：访问测试页面
```bash
# 打开浏览器访问
http://localhost:3000/test-api
```

### 第三步：测试 ElevenLabs
1. 点击 **"ElevenLabs 语音生成"** 标签
2. 你会看到：
   - ✅ **已集成默认API密钥** 的提示
   - 语音模型选择（推荐：Multilingual v2）
   - 语音选择（推荐：Default Voice）
   - 默认测试文本：`The first move is what sets everything in motion.`

3. 点击 **"生成"** 按钮
4. 等待几秒钟
5. 播放生成的音频

---

## 🎯 测试配置

### **推荐的测试设置**
```typescript
// 语音模型
model: "eleven_multilingual_v2"  // 多语言支持

// 语音ID
voice_id: "JBFqnCBsd6RMkjVDRZzb"  // 你提供的默认语音

// 测试文本
text: "The first move is what sets everything in motion."
```

### **可用的语音选项**
- **Default Voice** (`JBFqnCBsd6RMkjVDRZzb`) - 推荐
- **Rachel** (`21m00Tcm4TlvDq8ikWAM`) - 女声
- **Domi** (`AZnzlk1XvdvUeBnXmlld`) - 女声
- **Bella** (`EXAVITQu4vr4xnSDxMaL`) - 女声
- **Antoni** (`ErXwobaYiN019PkySvjV`) - 男声
- **Elli** (`MF3mGyEYCl7XYWbV9V6O`) - 女声

### **可用的模型**
- **eleven_multilingual_v2** - 多语言支持（推荐）
- **eleven_monolingual_v1** - 单语言
- **eleven_turbo_v2** - 快速生成

---

## 🔧 API 使用方式

### **直接调用 API**
```typescript
const response = await fetch('/api/generation/elevenlabs', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    text: 'Hello, welcome to our story world!',
    voice_id: 'JBFqnCBsd6RMkjVDRZzb',
    model_id: 'eleven_multilingual_v2'
  }),
})

const result = await response.json()
if (result.success) {
  const audioUrl = result.data.audioUrl
  // 播放音频
  const audio = new Audio(audioUrl)
  audio.play()
}
```

### **在故事中使用**
```typescript
// 为场景生成语音旁白
const generateSceneAudio = async (sceneId: number, text: string) => {
  const response = await fetch('/api/generation/scene-audio', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sceneId,
      text,
      voice_id: 'JBFqnCBsd6RMkjVDRZzb'
    })
  })
  
  const result = await response.json()
  return result.data.audioUrl
}
```

---

## 🎨 集成特点

### **技术优势**
- ✅ **无需额外依赖**: 使用标准 fetch API
- ✅ **默认密钥**: 已配置你的 API 密钥
- ✅ **错误处理**: 完善的错误提示
- ✅ **多格式支持**: 支持多种音频格式

### **用户体验**
- ✅ **即开即用**: 无需配置即可测试
- ✅ **多种选择**: 多种语音和模型
- ✅ **实时反馈**: 生成进度和状态显示
- ✅ **音频播放**: 内置音频播放器

---

## 🚨 故障排除

### **如果生成失败**
1. 检查网络连接
2. 查看浏览器控制台错误信息
3. 确认 API 密钥有效
4. 尝试不同的语音或模型

### **如果音频无法播放**
1. 检查浏览器是否支持音频播放
2. 尝试刷新页面
3. 检查音频格式支持

### **常见错误**
- **401 Unauthorized**: API 密钥无效
- **429 Too Many Requests**: 请求频率过高
- **400 Bad Request**: 请求参数错误

---

## 🎉 测试成功标志

当你看到以下内容时，说明集成成功：

1. ✅ **测试页面显示**: "ElevenLabs 已集成"
2. ✅ **生成按钮可用**: 无需输入 API 密钥
3. ✅ **音频生成成功**: 几秒内生成音频
4. ✅ **音频可以播放**: 点击播放按钮有声音
5. ✅ **控制台日志**: 显示生成成功信息

---

## 🚀 下一步

集成成功后，你可以：

1. **在故事中使用**: 为场景生成语音旁白
2. **自定义语音**: 尝试不同的语音和模型
3. **批量生成**: 为整个故事生成语音
4. **集成到角色**: 为角色添加语音功能

现在就去测试吧！🎤✨
