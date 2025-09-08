# 🤝 合作伙伴资源集成指南

## 概述

本文档详细说明如何将 **fal.ai** 和 **ElevenLabs** 这两个强大的AI服务集成到 nano-banana-story 项目中，以增强图像生成和语音合成功能。

---

## 📸 fal.ai 集成

### 什么是 fal.ai？

**fal.ai** 是一个高性能的AI图像生成平台，提供多种先进的图像生成模型，包括：
- **Flux** 系列模型（Flux Schnell, Flux Dev, Flux Pro）
- **SDXL** 模型
- **Realistic Vision** 模型
- 其他专业图像生成模型

### 主要特性
- 🚀 **快速生成**：几秒内生成高质量图像
- 🎨 **多种风格**：支持写实、动漫、艺术等多种风格
- 🔧 **API友好**：提供完整的REST API
- 💰 **按需付费**：灵活的定价模式

### 集成步骤

#### 1. 获取API密钥
```bash
# 访问 fal.ai 官网
https://fal.ai/

# 注册账户并获取API密钥
# 在 Dashboard > API Keys 中生成密钥
```

#### 2. 安装依赖
```bash
npm install axios
```

#### 3. 创建 fal.ai 服务
```typescript
// lib/fal-ai-service.ts
import axios from 'axios'

export interface FalAIOptions {
  model: string
  prompt: string
  image_size?: string
  num_inference_steps?: number
  enable_safety_checker?: boolean
}

export class FalAIService {
  private apiKey: string
  private baseURL = 'https://fal.run'

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async generateImage(options: FalAIOptions): Promise<string> {
    try {
      const response = await axios.post(
        `${this.baseURL}/${options.model}`,
        {
          prompt: options.prompt,
          image_size: options.image_size || 'square_hd',
          num_inference_steps: options.num_inference_steps || 4,
          enable_safety_checker: options.enable_safety_checker || true
        },
        {
          headers: {
            'Authorization': `Key ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      )

      if (response.data.images && response.data.images.length > 0) {
        return response.data.images[0].url
      }
      
      throw new Error('No image generated')
    } catch (error) {
      console.error('Fal.ai API Error:', error)
      throw error
    }
  }
}
```

#### 4. 创建API路由
```typescript
// app/api/generation/fal-ai/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { FalAIService } from '@/lib/fal-ai-service'

export async function POST(request: NextRequest) {
  try {
    const { prompt, model, apiKey } = await request.json()

    if (!apiKey) {
      return NextResponse.json({
        success: false,
        error: 'API key is required'
      }, { status: 400 })
    }

    const falAI = new FalAIService(apiKey)
    const imageUrl = await falAI.generateImage({
      model: model || 'fal-ai/flux/schnell',
      prompt,
      image_size: 'square_hd',
      num_inference_steps: 4
    })

    return NextResponse.json({
      success: true,
      data: {
        imageUrl,
        model,
        prompt
      }
    })
  } catch (error) {
    console.error('Fal.ai generation error:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to generate image with fal.ai'
    }, { status: 500 })
  }
}
```

---

## 🎤 ElevenLabs 集成

### 什么是 ElevenLabs？

**ElevenLabs** 是领先的AI语音合成平台，提供：
- 🎭 **高质量语音合成**：自然流畅的语音生成
- 🎨 **多种声音选择**：支持多种语言和声音风格
- 🎯 **语音克隆**：可以克隆特定人物的声音
- 🔄 **实时语音**：支持实时语音生成

### 主要特性
- 🌍 **多语言支持**：支持多种语言和方言
- 🎵 **情感表达**：支持不同情感和语调
- ⚡ **快速生成**：几秒内生成高质量语音
- 🔧 **API集成**：完整的REST API支持

### 集成步骤

#### 1. 获取API密钥
```bash
# 访问 ElevenLabs 官网
https://elevenlabs.io/

# 注册账户并获取API密钥
# 在 Profile > API Keys 中生成密钥
```

#### 2. 创建 ElevenLabs 服务
```typescript
// lib/elevenlabs-service.ts
import axios from 'axios'

export interface ElevenLabsOptions {
  text: string
  voice_id: string
  model_id?: string
  voice_settings?: {
    stability: number
    similarity_boost: number
  }
}

export class ElevenLabsService {
  private apiKey: string
  private baseURL = 'https://api.elevenlabs.io/v1'

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async generateSpeech(options: ElevenLabsOptions): Promise<ArrayBuffer> {
    try {
      const response = await axios.post(
        `${this.baseURL}/text-to-speech/${options.voice_id}`,
        {
          text: options.text,
          model_id: options.model_id || 'eleven_monolingual_v1',
          voice_settings: options.voice_settings || {
            stability: 0.5,
            similarity_boost: 0.5
          }
        },
        {
          headers: {
            'xi-api-key': this.apiKey,
            'Content-Type': 'application/json'
          },
          responseType: 'arraybuffer'
        }
      )

      return response.data
    } catch (error) {
      console.error('ElevenLabs API Error:', error)
      throw error
    }
  }

  async getVoices(): Promise<any[]> {
    try {
      const response = await axios.get(`${this.baseURL}/voices`, {
        headers: {
          'xi-api-key': this.apiKey
        }
      })
      return response.data.voices
    } catch (error) {
      console.error('Error fetching voices:', error)
      throw error
    }
  }
}
```

#### 3. 创建API路由
```typescript
// app/api/generation/elevenlabs/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { ElevenLabsService } from '@/lib/elevenlabs-service'

export async function POST(request: NextRequest) {
  try {
    const { text, voice_id, apiKey, model_id, voice_settings } = await request.json()

    if (!apiKey) {
      return NextResponse.json({
        success: false,
        error: 'API key is required'
      }, { status: 400 })
    }

    const elevenLabs = new ElevenLabsService(apiKey)
    const audioBuffer = await elevenLabs.generateSpeech({
      text,
      voice_id,
      model_id,
      voice_settings
    })

    // 将音频转换为base64
    const base64Audio = Buffer.from(audioBuffer).toString('base64')
    const audioUrl = `data:audio/mpeg;base64,${base64Audio}`

    return NextResponse.json({
      success: true,
      data: {
        audioUrl,
        voice_id,
        text
      }
    })
  } catch (error) {
    console.error('ElevenLabs generation error:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to generate speech with ElevenLabs'
    }, { status: 500 })
  }
}
```

---

## 🎯 在项目中的具体应用

### 1. 增强故事生成功能

#### 场景图片生成增强
```typescript
// 在现有的故事生成中添加 fal.ai 选项
const generateSceneWithFalAI = async (sceneId: number, useFalAI: boolean = false) => {
  const scene = scenes.find(s => s.id === sceneId)
  if (!scene) return

  if (useFalAI) {
    // 使用 fal.ai 生成图片
    const response = await fetch('/api/generation/fal-ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: scene.prompt,
        model: 'fal-ai/flux/schnell',
        apiKey: userFalAIKey
      })
    })
    
    const result = await response.json()
    if (result.success) {
      await updateScene(sceneId, {
        generated: true,
        imageUrl: result.data.imageUrl,
        variations: [result.data.imageUrl]
      })
    }
  } else {
    // 使用现有的 Gemini 生成
    // ... 现有逻辑
  }
}
```

#### 语音旁白生成
```typescript
// 为故事添加语音旁白
const generateStoryNarration = async (projectId: string) => {
  const project = await getProject(projectId)
  const scenes = await getScenes(projectId)
  
  for (const scene of scenes) {
    if (scene.generated) {
      const response = await fetch('/api/generation/elevenlabs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: scene.prompt,
          voice_id: '21m00Tcm4TlvDq8ikWAM', // Rachel voice
          apiKey: userElevenLabsKey
        })
      })
      
      const result = await response.json()
      if (result.success) {
        await updateScene(scene.id, {
          audioUrl: result.data.audioUrl
        })
      }
    }
  }
}
```

### 2. 用户界面增强

#### 添加服务选择器
```typescript
// components/service-selector.tsx
export function ServiceSelector({ onServiceChange }: { onServiceChange: (service: string) => void }) {
  return (
    <div className="flex gap-2 mb-4">
      <Button 
        variant="outline" 
        onClick={() => onServiceChange('gemini')}
      >
        <ImageIcon className="h-4 w-4 mr-2" />
        Gemini
      </Button>
      <Button 
        variant="outline" 
        onClick={() => onServiceChange('fal-ai')}
      >
        <Zap className="h-4 w-4 mr-2" />
        Fal.ai
      </Button>
    </div>
  )
}
```

#### 语音播放器组件
```typescript
// components/audio-player.tsx
export function AudioPlayer({ audioUrl, sceneId }: { audioUrl: string, sceneId: number }) {
  const [isPlaying, setIsPlaying] = useState(false)
  
  return (
    <div className="flex items-center gap-2">
      <Button
        size="sm"
        variant="outline"
        onClick={() => setIsPlaying(!isPlaying)}
      >
        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </Button>
      <audio
        src={audioUrl}
        controls
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className="hidden"
      />
    </div>
  )
}
```

---

## 🔧 配置管理

### 环境变量配置
```bash
# .env.local
FAL_AI_API_KEY=your_fal_ai_api_key
ELEVENLABS_API_KEY=your_elevenlabs_api_key
```

### 用户设置存储
```typescript
// lib/user-settings.ts
export interface UserSettings {
  falAIKey?: string
  elevenLabsKey?: string
  preferredImageService: 'gemini' | 'fal-ai'
  preferredVoice: string
}

export const saveUserSettings = (settings: UserSettings) => {
  localStorage.setItem('userSettings', JSON.stringify(settings))
}

export const getUserSettings = (): UserSettings => {
  const stored = localStorage.getItem('userSettings')
  return stored ? JSON.parse(stored) : {
    preferredImageService: 'gemini',
    preferredVoice: '21m00Tcm4TlvDq8ikWAM'
  }
}
```

---

## 📊 使用统计和监控

### API使用统计
```typescript
// lib/usage-stats.ts
export interface UsageStats {
  falAI: {
    requests: number
    tokens: number
    cost: number
  }
  elevenLabs: {
    requests: number
    characters: number
    cost: number
  }
}

export const trackUsage = (service: 'fal-ai' | 'elevenlabs', usage: any) => {
  const stats = getUsageStats()
  stats[service].requests++
  // 更新统计信息
  localStorage.setItem('usageStats', JSON.stringify(stats))
}
```

---

## 🚀 部署和优化

### 1. 错误处理
```typescript
// 添加重试机制
const retryRequest = async (fn: () => Promise<any>, maxRetries: number = 3) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn()
    } catch (error) {
      if (i === maxRetries - 1) throw error
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)))
    }
  }
}
```

### 2. 缓存策略
```typescript
// 缓存生成的图片和音频
const cacheKey = `generated_${service}_${hash(prompt)}`
const cached = localStorage.getItem(cacheKey)
if (cached) {
  return JSON.parse(cached)
}
```

### 3. 性能优化
- 使用 Web Workers 处理音频生成
- 实现图片懒加载
- 添加进度指示器
- 优化API调用频率

---

## 📝 总结

通过集成 **fal.ai** 和 **ElevenLabs**，你的 nano-banana-story 项目将获得：

### 🎨 图像生成增强
- 更多样化的图像生成选项
- 更快的生成速度
- 更高质量的输出

### 🎤 语音功能
- 为故事添加语音旁白
- 多语言支持
- 情感丰富的语音表达

### 🔧 技术优势
- 模块化的服务架构
- 灵活的配置管理
- 完善的错误处理
- 用户友好的界面

### 💡 下一步建议
1. 实现用户偏好设置
2. 添加批量生成功能
3. 集成更多AI服务
4. 优化用户体验
5. 添加使用统计和分析

这个集成方案将大大增强你的故事创作平台的功能和用户体验！
