import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { Project, Scene, AudioSettings, User, GenerationJob } from './types'

// 用户状态
interface UserState {
  user: User | null
  isAuthenticated: boolean
  setUser: (user: User | null) => void
  logout: () => void
}

// 项目状态
interface ProjectState {
  projects: Project[]
  currentProject: Project | null
  selectedProjectId: string | null
  setProjects: (projects: Project[]) => void
  setCurrentProject: (project: Project | null) => void
  setSelectedProjectId: (id: string | null) => void
  addProject: (project: Project) => void
  updateProject: (id: string, updates: Partial<Project>) => void
  deleteProject: (id: string) => void
}

// 场景状态
interface SceneState {
  scenes: Scene[]
  selectedSceneId: number | null
  setScenes: (scenes: Scene[]) => void
  setSelectedSceneId: (id: number | null) => void
  updateScene: (id: number, updates: Partial<Scene>) => void
  addScene: (scene: Scene) => void
  deleteScene: (id: number) => void
}

// 生成状态
interface GenerationState {
  jobs: GenerationJob[]
  isGenerating: boolean
  generationProgress: number
  setJobs: (jobs: GenerationJob[]) => void
  addJob: (job: GenerationJob) => void
  updateJob: (id: string, updates: Partial<GenerationJob>) => void
  setIsGenerating: (generating: boolean) => void
  setGenerationProgress: (progress: number) => void
}

// UI状态
interface UIState {
  currentStep: 'landing' | 'dashboard' | 'create' | 'character' | 'storyboard' | 'audio' | 'export'
  language: 'zh' | 'en'
  showImageEditor: boolean
  audioSettings: AudioSettings
  setCurrentStep: (step: UIState['currentStep']) => void
  setLanguage: (language: 'zh' | 'en') => void
  setShowImageEditor: (show: boolean) => void
  setAudioSettings: (settings: AudioSettings) => void
}

// 合并所有状态
type AppState = UserState & ProjectState & SceneState & GenerationState & UIState

// 创建store
export const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set, get) => ({
        // 用户状态初始值
        user: null,
        isAuthenticated: false,
        setUser: (user) => set({ user, isAuthenticated: !!user }),
        logout: () => set({ user: null, isAuthenticated: false }),

        // 项目状态初始值
        projects: [],
        currentProject: null,
        selectedProjectId: null,
        setProjects: (projects) => set({ projects }),
        setCurrentProject: (currentProject) => set({ currentProject }),
        setSelectedProjectId: (selectedProjectId) => set({ selectedProjectId }),
        addProject: (project) => set((state) => ({ projects: [...state.projects, project] })),
        updateProject: (id, updates) => set((state) => ({
          projects: state.projects.map(p => p.id === id ? { ...p, ...updates } : p),
          currentProject: state.currentProject?.id === id ? { ...state.currentProject, ...updates } : state.currentProject
        })),
        deleteProject: (id) => set((state) => ({
          projects: state.projects.filter(p => p.id !== id),
          currentProject: state.currentProject?.id === id ? null : state.currentProject,
          selectedProjectId: state.selectedProjectId === id ? null : state.selectedProjectId
        })),

        // 场景状态初始值
        scenes: [],
        selectedSceneId: null,
        setScenes: (scenes) => set({ scenes }),
        setSelectedSceneId: (selectedSceneId) => set({ selectedSceneId }),
        updateScene: (id, updates) => set((state) => ({
          scenes: state.scenes.map(s => s.id === id ? { ...s, ...updates } : s)
        })),
        addScene: (scene) => set((state) => ({ scenes: [...state.scenes, scene] })),
        deleteScene: (id) => set((state) => ({
          scenes: state.scenes.filter(s => s.id !== id),
          selectedSceneId: state.selectedSceneId === id ? null : state.selectedSceneId
        })),

        // 生成状态初始值
        jobs: [],
        isGenerating: false,
        generationProgress: 0,
        setJobs: (jobs) => set({ jobs }),
        addJob: (job) => set((state) => ({ jobs: [...state.jobs, job] })),
        updateJob: (id, updates) => set((state) => ({
          jobs: state.jobs.map(j => j.id === id ? { ...j, ...updates } : j)
        })),
        setIsGenerating: (isGenerating) => set({ isGenerating }),
        setGenerationProgress: (generationProgress) => set({ generationProgress }),

        // UI状态初始值
        currentStep: 'landing',
        language: 'zh',
        showImageEditor: false,
        audioSettings: {
          voice: 'female-1',
          speed: 1.0,
          emotion: 'neutral'
        },
        setCurrentStep: (currentStep) => set({ currentStep }),
        setLanguage: (language) => set({ language }),
        setShowImageEditor: (showImageEditor) => set({ showImageEditor }),
        setAudioSettings: (audioSettings) => set({ audioSettings }),
      }),
      {
        name: 'gemini-story-storage',
        partialize: (state) => ({
          // 只持久化需要的状态
          language: state.language,
          audioSettings: state.audioSettings,
          user: state.user,
          isAuthenticated: state.isAuthenticated,
        }),
      }
    ),
    {
      name: 'gemini-story-store',
    }
  )
)