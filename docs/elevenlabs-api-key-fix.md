# 🔧 ElevenLabs API 密钥权限问题解决方案

## 🚨 问题描述

你遇到的错误：
```
❌ ElevenLabs API error: 401 {"detail":{"status":"missing_permissions","message":"The API key you used is missing the permission text_to_speech to execute this operation."}}
```

这表明你的 API 密钥缺少 `text_to_speech` 权限。

---

## 🔍 问题原因

### **可能的原因**
1. **免费账户限制** - ElevenLabs 免费账户可能不包含完整的 TTS 权限
2. **API 密钥类型错误** - 可能使用了错误的密钥类型
3. **账户未验证** - 需要验证邮箱或完成账户设置
4. **权限未激活** - 需要手动激活 TTS 功能

---

## 🛠️ 解决方案

### **方案1: 检查账户状态**
1. 访问 [ElevenLabs Dashboard](https://elevenlabs.io/app/settings/api-keys)
2. 登录你的账户
3. 检查账户状态和权限
4. 确认是否已激活 TTS 功能

### **方案2: 获取新的 API 密钥**
1. 在 ElevenLabs Dashboard 中删除旧密钥
2. 创建新的 API 密钥
3. 确保选择正确的权限范围
4. 复制新密钥到项目中

### **方案3: 升级账户**
1. 如果使用免费账户，考虑升级到付费计划
2. 付费账户通常包含完整的 API 权限
3. 查看 [ElevenLabs 定价](https://elevenlabs.io/pricing)

### **方案4: 使用替代方案**
如果无法解决权限问题，我们可以：
1. 使用其他 TTS 服务
2. 实现本地 TTS 功能
3. 使用浏览器内置的 Speech Synthesis API

---

## 🧪 测试 API 密钥

我已经为你创建了一个 API 密钥测试工具：

### **访问测试页面**
```bash
# 访问测试页面
http://localhost:3000/test-api

# 点击 "ElevenLabs 语音生成" 标签
# 查看 API 密钥状态指示器
```

### **测试结果说明**
- ✅ **有效** - API 密钥正常，可以生成语音
- ❌ **无效或权限不足** - 需要解决权限问题
- 🔄 **测试中** - 正在验证 API 密钥
- ❓ **未知** - 尚未测试

---

## 🔄 临时解决方案

在解决 API 密钥问题之前，我们可以：

### **1. 使用浏览器内置 TTS**
```typescript
// 使用浏览器内置的语音合成
const speakText = (text: string) => {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'zh-CN'
    speechSynthesis.speak(utterance)
  }
}
```

### **2. 实现简单的 TTS 功能**
```typescript
// 创建简单的 TTS 组件
const SimpleTTS = ({ text }: { text: string }) => {
  const speak = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'en-US'
      speechSynthesis.speak(utterance)
    }
  }

  return (
    <Button onClick={speak}>
      🔊 播放语音
    </Button>
  )
}
```

---

## 📞 联系 ElevenLabs 支持

如果问题持续存在：

1. **访问支持页面**: [ElevenLabs Support](https://elevenlabs.io/help)
2. **发送邮件**: 联系技术支持
3. **查看文档**: [ElevenLabs API 文档](https://docs.elevenlabs.io/)

---

## 🎯 下一步行动

### **立即行动**
1. 访问测试页面检查 API 密钥状态
2. 登录 ElevenLabs Dashboard 检查账户
3. 尝试创建新的 API 密钥

### **如果问题持续**
1. 考虑升级到付费账户
2. 联系 ElevenLabs 技术支持
3. 实现替代的 TTS 方案

---

## 💡 建议

### **最佳实践**
1. **使用付费账户** - 获得完整 API 权限
2. **定期检查密钥** - 确保权限正常
3. **备份方案** - 准备替代 TTS 服务
4. **错误处理** - 优雅处理 API 错误

### **成本考虑**
- **免费账户**: 功能有限，可能有权限限制
- **付费账户**: 完整功能，按使用量计费
- **替代方案**: 使用浏览器内置 TTS（免费）

现在就去测试页面检查你的 API 密钥状态吧！🔍
