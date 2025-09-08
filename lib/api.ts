import type { Project, Scene, GenerationJob, ApiResponse } from './types'

const API_BASE = '/api'

// 通用API请求函数
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    })

    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(data.error || `HTTP ${response.status}`)
    }

    return data
  } catch (error) {
    console.error(`API request failed: ${endpoint}`, error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

// 项目相关API
export const projectApi = {
  // 获取所有项目
  async getAll(): Promise<ApiResponse<Project[]>> {
    return apiRequest<Project[]>('/projects')
  },

  // 获取单个项目
  async getById(id: string): Promise<ApiResponse<Project>> {
    return apiRequest<Project>(`/projects/${id}`)
  },

  // 创建项目
  async create(project: Omit<Project, 'id' | 'createdAt' | 'lastEdited' | 'status'>): Promise<ApiResponse<Project>> {
    return apiRequest<Project>('/projects', {
      method: 'POST',
      body: JSON.stringify(project),
    })
  },

  // 更新项目
  async update(id: string, updates: Partial<Project>): Promise<ApiResponse<Project>> {
    return apiRequest<Project>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
  },

  // 删除项目
  async delete(id: string): Promise<ApiResponse<void>> {
    return apiRequest<void>(`/projects/${id}`, {
      method: 'DELETE',
    })
  },
}

// 场景相关API
export const sceneApi = {
  // 获取项目的所有场景
  async getByProjectId(projectId: string): Promise<ApiResponse<Scene[]>> {
    return apiRequest<Scene[]>(`/projects/${projectId}/scenes`)
  },

  // 创建场景
  async create(projectId: string, scene: Omit<Scene, 'id' | 'projectId'>): Promise<ApiResponse<Scene>> {
    return apiRequest<Scene>(`/projects/${projectId}/scenes`, {
      method: 'POST',
      body: JSON.stringify(scene),
    })
  },
}

// 文件上传API
export const assetApi = {
  // 上传文件
  async upload(file: File): Promise<ApiResponse<{
    id: string
    url: string
    fileName: string
    originalName: string
    size: number
    type: string
    width: number | null
    height: number | null
    hash: string | null
  }>> {
    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch(`${API_BASE}/assets/upload`, {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`)
      }

      return data
    } catch (error) {
      console.error('File upload failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Upload failed'
      }
    }
  },
}

// 生成相关API
export const generationApi = {
  // 生成故事图片
  async generateStory(params: {
    projectId: string
    sceneId: number
    prompt: string
    style: string
    characterUrl?: string
    mood?: string
    timeOfDay?: string
    action?: string
  }): Promise<ApiResponse<{ jobId: string; status: string; message: string }>> {
    return apiRequest('/generation/story', {
      method: 'POST',
      body: JSON.stringify(params),
    })
  },

  // 编辑图片
  async editImage(params: {
    projectId: string
    sceneId: number
    baseImageUrl: string
    editPrompt: string
    mask?: string
  }): Promise<ApiResponse<{ jobId: string; status: string; message: string }>> {
    return apiRequest('/generation/edit', {
      method: 'POST',
      body: JSON.stringify(params),
    })
  },

  // 获取任务状态
  async getJobStatus(jobId: string): Promise<ApiResponse<GenerationJob>> {
    return apiRequest<GenerationJob>(`/jobs/${jobId}`)
  },
}

// 导出相关API
export const exportApi = {
  // 导出项目
  async exportProject(projectId: string, format: string = 'images'): Promise<ApiResponse<any>> {
    return apiRequest('/export', {
      method: 'POST',
      body: JSON.stringify({ projectId, format }),
    })
  },
}

// 轮询任务状态
export async function pollJobStatus(
  jobId: string,
  onUpdate: (job: GenerationJob) => void,
  onComplete: (job: GenerationJob) => void,
  onError: (error: string) => void,
  interval: number = 1000
): Promise<void> {
  const poll = async () => {
    const response = await generationApi.getJobStatus(jobId)
    
    if (!response.success) {
      onError(response.error || 'Failed to get job status')
      return
    }

    const job = response.data!
    onUpdate(job)

    if (job.status === 'completed') {
      onComplete(job)
    } else if (job.status === 'failed') {
      onError(job.error || 'Job failed')
    } else {
      // 继续轮询
      setTimeout(poll, interval)
    }
  }

  poll()
}
