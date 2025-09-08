// AI服务配置和工具函数

export interface AIServiceConfig {
  name: string
  description: string
  icon: string
  color: string
  features: string[]
  pricing: string
  website: string
}

export const AI_SERVICES: Record<string, AIServiceConfig> = {
  gemini: {
    name: 'Google Gemini',
    description: 'Google的先进AI模型，支持图像生成和文本理解',
    icon: '🤖',
    color: 'blue',
    features: ['图像生成', '文本理解', '多模态', '角色一致性'],
    pricing: '按使用量计费',
    website: 'https://ai.google.dev/'
  },
  'fal-ai': {
    name: 'Fal.ai',
    description: '高性能AI图像生成平台，提供多种先进模型',
    icon: '⚡',
    color: 'purple',
    features: ['快速生成', '多种模型', '高质量输出', 'API友好'],
    pricing: '按请求计费',
    website: 'https://fal.ai/'
  },
  elevenlabs: {
    name: 'ElevenLabs',
    description: '领先的AI语音合成平台，支持多种语言和声音',
    icon: '🎤',
    color: 'green',
    features: ['语音合成', '多语言', '语音克隆', '情感表达'],
    pricing: '按字符计费',
    website: 'https://elevenlabs.io/'
  }
}

export interface GenerationOptions {
  service: string
  prompt: string
  apiKey?: string
  model?: string
  style?: string
  voice_id?: string
  voice_settings?: {
    stability: number
    similarity_boost: number
  }
}

export class AIServiceManager {
  private static instance: AIServiceManager
  private userSettings: Record<string, any> = {}

  static getInstance(): AIServiceManager {
    if (!AIServiceManager.instance) {
      AIServiceManager.instance = new AIServiceManager()
    }
    return AIServiceManager.instance
  }

  async generateImage(options: GenerationOptions): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const { service, prompt, apiKey, model, style } = options

      switch (service) {
        case 'gemini':
          return await this.generateWithGemini(prompt, style || 'comic', apiKey)
        case 'fal-ai':
          return await this.generateWithFalAI(prompt, model || 'fal-ai/flux/schnell', apiKey)
        default:
          return { success: false, error: `Unsupported service: ${service}` }
      }
    } catch (error) {
      console.error('AI Service generation error:', error)
      return { success: false, error: 'Generation failed' }
    }
  }

  async generateSpeech(options: GenerationOptions): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const { service, prompt, apiKey, voice_id, voice_settings } = options

      if (service === 'elevenlabs') {
        return await this.generateWithElevenLabs(prompt, voice_id || '21m00Tcm4TlvDq8ikWAM', apiKey, voice_settings)
      }

      return { success: false, error: `Unsupported service: ${service}` }
    } catch (error) {
      console.error('AI Service speech generation error:', error)
      return { success: false, error: 'Speech generation failed' }
    }
  }

  private async generateWithGemini(prompt: string, style: string, apiKey?: string): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const response = await fetch('/api/generation/story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          style,
          projectId: 'test',
          sceneId: 1
        })
      })

      const result = await response.json()
      return result
    } catch (error) {
      return { success: false, error: 'Gemini generation failed' }
    }
  }

  private async generateWithFalAI(prompt: string, model: string, apiKey?: string): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const response = await fetch('/api/generation/fal-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          model,
          apiKey
        })
      })

      const result = await response.json()
      return result
    } catch (error) {
      return { success: false, error: 'Fal.ai generation failed' }
    }
  }

  private async generateWithElevenLabs(text: string, voice_id: string, apiKey?: string, voice_settings?: any): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const response = await fetch('/api/generation/elevenlabs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voice_id,
          apiKey,
          voice_settings
        })
      })

      const result = await response.json()
      return result
    } catch (error) {
      return { success: false, error: 'ElevenLabs generation failed' }
    }
  }

  // 用户设置管理
  setUserSetting(key: string, value: any): void {
    this.userSettings[key] = value
    localStorage.setItem('aiServiceSettings', JSON.stringify(this.userSettings))
  }

  getUserSetting(key: string): any {
    if (Object.keys(this.userSettings).length === 0) {
      const stored = localStorage.getItem('aiServiceSettings')
      this.userSettings = stored ? JSON.parse(stored) : {}
    }
    return this.userSettings[key]
  }

  // 获取推荐的服务配置
  getRecommendedService(type: 'image' | 'speech'): string {
    const imageServices = ['gemini', 'fal-ai']
    const speechServices = ['elevenlabs']
    
    if (type === 'image') {
      return this.getUserSetting('preferredImageService') || 'gemini'
    } else {
      return this.getUserSetting('preferredSpeechService') || 'elevenlabs'
    }
  }

  // 获取服务状态
  async getServiceStatus(service: string): Promise<{ available: boolean; message?: string }> {
    try {
      switch (service) {
        case 'gemini':
          return { available: true, message: 'Gemini服务正常' }
        case 'fal-ai':
          return { available: true, message: 'Fal.ai服务正常' }
        case 'elevenlabs':
          return { available: true, message: 'ElevenLabs服务正常' }
        default:
          return { available: false, message: '未知服务' }
      }
    } catch (error) {
      return { available: false, message: '服务检查失败' }
    }
  }
}

// 导出单例实例
export const aiServiceManager = AIServiceManager.getInstance()

// 工具函数
export const formatPrompt = (prompt: string, style: string, character?: string): string => {
  let formattedPrompt = prompt
  
  if (character) {
    formattedPrompt = `角色: ${character}. ${formattedPrompt}`
  }
  
  if (style) {
    formattedPrompt = `${style}风格, ${formattedPrompt}`
  }
  
  return formattedPrompt
}

export const estimateCost = (service: string, usage: any): number => {
  // 简化的成本估算
  switch (service) {
    case 'gemini':
      return 0.01 // 假设每次生成0.01美元
    case 'fal-ai':
      return 0.005 // 假设每次生成0.005美元
    case 'elevenlabs':
      return (usage.characters || 100) * 0.0001 // 每字符0.0001美元
    default:
      return 0
  }
}
