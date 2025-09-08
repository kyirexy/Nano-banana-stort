// 项目相关类型定义
export interface Project {
  id: string
  title: string
  pages: number
  style: 'comic' | 'watercolor' | 'realistic' | 'flat'
  language: 'zh' | 'en'
  character: File | null
  characterUrl?: string
  characterQuality?: number
  storyVariant?: string
  createdAt: Date
  lastEdited: Date
  status: 'draft' | 'generating' | 'completed'
  thumbnail?: string
  userId?: string
}

// 场景相关类型定义
export interface Scene {
  id: number
  projectId: string
  prompt: string
  generated: boolean
  imageUrl: string
  mood: 'happy' | 'sad' | 'excited' | 'calm' | 'surprised' | 'angry'
  timeOfDay: 'dawn' | 'day' | 'sunset' | 'night'
  action: 'standing' | 'walking' | 'running' | 'sitting' | 'jumping' | 'dancing'
  background?: string
  variations: string[]
  // 音频相关字段
  audioUrl?: string
  hasAudio?: boolean
  audioGeneratedAt?: string
  voiceId?: string
  editHistory: Array<{
    timestamp: Date
    prompt: string
    imageUrl: string
  }>
}

// 音频设置类型定义
export interface AudioSettings {
  voice: 'female-1' | 'female-2' | 'male-1' | 'male-2' | 'child'
  speed: number
  emotion: 'neutral' | 'happy' | 'excited' | 'calm' | 'mysterious'
}

// 用户类型定义
export interface User {
  id: string
  email?: string
  name?: string
  avatar?: string
  isAnonymous: boolean
  createdAt: Date
}

// API响应类型
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// 生成任务类型
export interface GenerationJob {
  id: string
  type: 'story' | 'edit' | 'tts' | 'video'
  status: 'pending' | 'processing' | 'completed' | 'failed'
  progress: number
  projectId: string
  sceneId?: number
  params: Record<string, any>
  result?: any
  error?: string
  createdAt: Date
  updatedAt: Date
}

// 导出选项类型
export interface ExportOptions {
  format: 'video' | 'images' | 'pdf' | 'html'
  quality: '4k' | '1080p' | '720p' | '480p'
  fps?: number
  includeSubtitles?: boolean
  includeWatermark?: boolean
}