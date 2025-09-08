"use client"

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { BookOpen, ChevronLeft, Plus, Wand2, Play, Download, Edit3, Trash2, Image as ImageIcon, Sparkles, Edit, Save, FolderOpen } from 'lucide-react'
import type { Project, Scene, GenerationJob } from '@/lib/types'
import { storyTemplates } from '@/lib/story-templates'

// 故事变体模板定义（与创建页面保持一致）
const storyVariants = {
  adventure: {
    name: 'Adventure Quest',
    template: [
      'The hero begins their journey in a mysterious land',
      'They encounter challenges and meet allies',
      'The final confrontation with the main antagonist',
      'Victory and the hero\'s return home',
      'Reflection on the journey and lessons learned'
    ]
  },
  friendship: {
    name: 'Friendship Story',
    template: [
      'Two characters meet for the first time',
      'They discover their differences but also common interests',
      'A conflict arises that tests their friendship',
      'They work together to overcome the challenge',
      'Their friendship grows stronger through the experience'
    ]
  },
  mystery: {
    name: 'Mystery Adventure',
    template: [
      'A mysterious event occurs that needs investigation',
      'The detective gathers clues and interviews witnesses',
      'A red herring leads to a false conclusion',
      'New evidence reveals the real culprit',
      'The mystery is solved and justice is served'
    ]
  },
  fantasy: {
    name: 'Fantasy World',
    template: [
      'A young person discovers they have magical powers',
      'They enter a magical academy to learn their craft',
      'They face a powerful dark wizard threatening their world',
      'Using their newfound skills, they confront the evil',
      'Peace is restored and they become a master wizard'
    ]
  },
  space: {
    name: 'Space Exploration',
    template: [
      'Astronauts launch on a mission to explore a new planet',
      'They discover strange alien life forms and ancient ruins',
      'A malfunction threatens their mission and lives',
      'They work together to repair the ship and escape danger',
      'They return to Earth with amazing discoveries'
    ]
  },
  'time-travel': {
    name: 'Time Travel Adventure',
    template: [
      'A character accidentally discovers a time machine',
      'They travel to the past and meet historical figures',
      'Their actions in the past create unintended consequences',
      'They must fix the timeline to prevent disaster',
      'They return to the present with a new appreciation for history'
    ]
  }
}

export default function StoryboardPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.id as string

  const [project, setProject] = useState<Project | null>(null)
  const [scenes, setScenes] = useState<Scene[]>([])
  const [selectedSceneId, setSelectedSceneId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [characters, setCharacters] = useState<any[]>([])
  const [selectedCharacter, setSelectedCharacter] = useState<any>(null)
  const [saving, setSaving] = useState(false)
  const [imageLoadingStates, setImageLoadingStates] = useState<Record<number, boolean>>({})

  // 当前编辑的场景
  const [editingScene, setEditingScene] = useState<Partial<Scene>>({
    prompt: '',
    mood: 'happy',
    timeOfDay: 'day',
    action: 'standing',
    background: ''
  })

  useEffect(() => {
    loadProject()
    loadScenes()
    loadCharacters()
  }, [projectId])

  const loadProject = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}`)
      const result = await response.json()
      
      if (result.success) {
        setProject(result.data)
        
        // 如果项目有故事变体，自动创建场景
        if (result.data.storyVariant && storyVariants[result.data.storyVariant as keyof typeof storyVariants]) {
          await createScenesFromTemplate(result.data)
        }
      } else {
        console.error('Failed to load project:', result.error)
      }
    } catch (error) {
      console.error('Error loading project:', error)
    }
  }

  const loadScenes = async () => {
    try {
      console.log('🔄 Loading scenes for project:', projectId)
      const response = await fetch(`/api/projects/${projectId}/scenes`)
      const result = await response.json()
      
      console.log('📡 Scenes API response:', result)
      
      if (result.success) {
        console.log('✅ Loaded scenes:', result.data.length, 'scenes')
        result.data.forEach((scene: any, index: number) => {
          console.log(`  Scene ${index + 1}:`, { id: scene.id, prompt: scene.prompt })
        })
        
        setScenes(result.data)
        if (result.data.length > 0 && !selectedSceneId) {
          setSelectedSceneId(result.data[0].id)
          console.log('🎯 Auto-selected first scene:', result.data[0].id)
        }
      } else {
        console.error('❌ Failed to load scenes:', result.error)
      }
    } catch (error) {
      console.error('💥 Error loading scenes:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadCharacters = () => {
    try {
      const stored = localStorage.getItem('characters')
      if (stored) {
        const characterList = JSON.parse(stored)
        setCharacters(characterList)
        
        // 如果有URL参数指定角色，自动选择
        const urlParams = new URLSearchParams(window.location.search)
        const characterId = urlParams.get('character')
        if (characterId) {
          const character = characterList.find((c: any) => c.id === characterId)
          if (character) {
            setSelectedCharacter(character)
          }
        }
      }
    } catch (error) {
      console.error('Error loading characters:', error)
    }
  }


  // 保存项目
  const saveProject = async () => {
    try {
      setSaving(true)
      const response = await fetch(`/api/projects/${projectId}/save`, {
        method: 'POST'
      })
      
      const result = await response.json()
      
      if (result.success) {
        alert(`项目保存成功！\n保存了 ${result.data.savedScenes} 个场景和 ${result.data.savedImages} 张图片`)
      } else {
        alert('保存失败：' + result.error)
      }
    } catch (error) {
      console.error('Error saving project:', error)
      alert('保存失败，请重试')
    } finally {
      setSaving(false)
    }
  }

  const createScenesFromTemplate = async (project: Project) => {
    if (!project.storyVariant) return
    
    try {
      // 检查是否已经有场景了
      const response = await fetch(`/api/projects/${projectId}/scenes`)
      const result = await response.json()
      
      if (result.success && result.data.length > 0) {
        // 如果已经有场景，不重复创建
        return
      }

      // 检查是否是新的模板系统
      const template = storyTemplates.find(t => t.id === project.storyVariant)
      if (template) {
        // 使用新的模板系统
        for (const templateScene of template.scenes) {
          await fetch(`/api/projects/${projectId}/scenes`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              prompt: templateScene.prompt,
              mood: templateScene.mood,
              timeOfDay: templateScene.timeOfDay,
              action: templateScene.action,
              background: templateScene.background
            }),
          })
        }
        // 重新加载场景
        await loadScenes()
        return
      }

      // 兼容旧的变体系统
      const variant = storyVariants[project.storyVariant as keyof typeof storyVariants]
      if (!variant) return

      // 根据项目页数创建场景
      const scenesToCreate = Math.min(project.pages, variant.template.length)
      
      for (let i = 0; i < scenesToCreate; i++) {
        const scenePrompt = variant.template[i] || `Page ${i + 1}`
        
        await fetch(`/api/projects/${projectId}/scenes`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            prompt: scenePrompt,
            mood: 'happy',
            timeOfDay: 'day',
            action: 'standing'
          }),
        })
      }

      // 重新加载场景
      await loadScenes()
    } catch (error) {
      console.error('Error creating scenes from template:', error)
    }
  }

  const createScene = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}/scenes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: `第${scenes.length + 1}页`,
          mood: 'happy',
          timeOfDay: 'day',
          action: 'standing'
        }),
      })

      const result = await response.json()
      
      if (result.success) {
        setScenes(prev => [...prev, result.data])
        setSelectedSceneId(result.data.id)
        setEditingScene({
          prompt: result.data.prompt,
          mood: result.data.mood,
          timeOfDay: result.data.timeOfDay,
          action: result.data.action,
          background: result.data.background
        })
      } else {
        console.error('Failed to create scene:', result.error)
      }
    } catch (error) {
      console.error('Error creating scene:', error)
    }
  }

  const updateScene = async (sceneId: number, updates: Partial<Scene>) => {
    try {
      console.log('🔄 Updating scene:', sceneId, 'with updates:', updates)
      
      const response = await fetch(`/api/scenes/${sceneId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      })

      const result = await response.json()
      
      if (result.success) {
        console.log('✅ Scene update API success, updating local state')
        // 只更新本地状态，不重新加载
        setScenes(prev => prev.map(scene => 
          scene.id === sceneId ? { ...scene, ...updates } : scene
        ))
        
        // 如果更新了当前选中的场景，也要更新selectedScene
        if (selectedScene && selectedScene.id === sceneId) {
          setSelectedScene(prev => prev ? { ...prev, ...updates } : null)
        }
      } else {
        console.error('❌ Failed to update scene:', result.error)
      }
    } catch (error) {
      console.error('💥 Error updating scene:', error)
    }
  }

  const generateScene = async (sceneId: number) => {
    const scene = scenes.find(s => s.id === sceneId)
    if (!scene || !project) {
      console.error('❌ Scene or project not found:', { sceneId, scene, project })
      return
    }

    if (!selectedCharacter) {
      alert('请先选择一个角色')
      return
    }

    console.log('🎬 Starting scene generation:', {
      sceneId,
      scenePrompt: scene.prompt,
      characterName: selectedCharacter.name,
      characterUrl: selectedCharacter.originalImage,
      projectStyle: project.style,
      projectId: project.id
    })

    setGenerating(true)
    setGenerationProgress(0)

    try {
      // 构建包含角色信息的提示词
      const characterPrompt = selectedCharacter.description 
        ? `角色: ${selectedCharacter.name}, ${selectedCharacter.description}`
        : `角色: ${selectedCharacter.name}`

      const enhancedPrompt = `${characterPrompt}. 场景: ${scene.prompt}`
      
      console.log('📝 Enhanced prompt:', enhancedPrompt)

      const requestBody = {
        projectId,
        sceneId,
        prompt: enhancedPrompt,
        style: project.style,
        characterUrl: selectedCharacter.originalImage,
        characterId: selectedCharacter.id,
        mood: scene.mood,
        timeOfDay: scene.timeOfDay,
        action: scene.action
      }

      console.log('🚀 Sending request to /api/generation/story:', requestBody)

      const response = await fetch('/api/generation/story', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      })

      const result = await response.json()
      console.log('📡 API response:', result)
      
      if (result.success) {
        console.log('✅ Generation completed directly!')
        // 直接更新场景图片
        const variations = result.data?.variations || []
        console.log('🖼️ Generated variations:', variations.length)
        console.log('🖼️ First variation:', variations[0])
        
        if (variations.length > 0) {
          console.log('🔄 Updating scene:', sceneId, 'with image:', variations[0])
          
          // 添加时间戳强制刷新图片
          const imageUrlWithTimestamp = `${variations[0]}?t=${Date.now()}`
          
          await updateScene(sceneId, {
            generated: true,
            imageUrl: imageUrlWithTimestamp,
            variations: variations
          })
          console.log('✅ Scene updated successfully')
          
          // 强制重新渲染图片
          setImageLoadingStates(prev => ({ ...prev, [sceneId]: true }))
          setTimeout(() => {
            setImageLoadingStates(prev => ({ ...prev, [sceneId]: false }))
          }, 100)
        } else {
          console.warn('⚠️ No variations generated for scene:', sceneId)
        }
        setGenerating(false)
        setGenerationProgress(0)
      } else {
        console.error('❌ Failed to generate:', result.error)
        setGenerating(false)
      }
    } catch (error) {
      console.error('💥 Error starting generation:', error)
      setGenerating(false)
    }
  }

  // pollJobStatus function removed - now using direct response handling

  const deleteScene = async (sceneId: number) => {
    if (!confirm('确定要删除这个场景吗？')) return

    try {
      const response = await fetch(`/api/scenes/${sceneId}`, {
        method: 'DELETE',
      })

      const result = await response.json()
      
      if (result.success) {
        setScenes(prev => prev.filter(scene => scene.id !== sceneId))
        if (selectedSceneId === sceneId) {
          const remainingScenes = scenes.filter(s => s.id !== sceneId)
          setSelectedSceneId(remainingScenes.length > 0 ? remainingScenes[0].id : null)
        }
      } else {
        console.error('Failed to delete scene:', result.error)
      }
    } catch (error) {
      console.error('Error deleting scene:', error)
    }
  }

  const generateAllScenes = async () => {
    if (!project) return

    if (!selectedCharacter) {
      alert('请先选择一个角色')
      return
    }

    console.log('🎬 Starting batch generation for all scenes')
    setGenerating(true)
    setGenerationProgress(0)

    const ungeneratedScenes = scenes.filter(s => !s.generated)
    if (ungeneratedScenes.length === 0) {
      console.log('ℹ️ No scenes to generate')
      setGenerating(false)
      return
    }

    console.log(`📝 Found ${ungeneratedScenes.length} scenes to generate`)

    for (let i = 0; i < ungeneratedScenes.length; i++) {
      const scene = ungeneratedScenes[i]
      setGenerationProgress((i / ungeneratedScenes.length) * 100)
      
      console.log(`🎨 Generating scene ${i + 1}/${ungeneratedScenes.length}:`, scene.prompt)
      
      try {
        // 构建包含角色信息的提示词
        const characterPrompt = selectedCharacter.description 
          ? `角色: ${selectedCharacter.name}, ${selectedCharacter.description}`
          : `角色: ${selectedCharacter.name}`

        const enhancedPrompt = `${characterPrompt}. 场景: ${scene.prompt}`
        
        const requestBody = {
          projectId,
          sceneId: scene.id,
          prompt: enhancedPrompt,
          style: project.style,
          characterUrl: selectedCharacter.originalImage,
          characterId: selectedCharacter.id,
          mood: scene.mood,
          timeOfDay: scene.timeOfDay,
          action: scene.action
        }

        console.log('🚀 Sending batch request:', requestBody)

        const response = await fetch('/api/generation/story', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        })

        const result = await response.json()
        
        if (result.success) {
          // 直接处理生成结果
          const variations = result.data?.variations || []
          console.log(`✅ Scene ${scene.id} generated, variations:`, variations.length)
          
          if (variations.length > 0) {
            updateScene(scene.id, {
              generated: true,
              imageUrl: variations[0] || '',
              variations: variations
            })
          }
        }
      } catch (error) {
        console.error('Error generating scene:', scene.id, error)
      }
    }

    setGenerating(false)
    setGenerationProgress(0)
  }

  const selectedScene = scenes.find(s => s.id === selectedSceneId)

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">加载故事板中...</p>
        </div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-300 mb-4">项目未找到</p>
          <Link href="/dashboard">
            <Button>返回仪表板</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-emerald-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="p-2 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-lg">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent">
                {project.title}
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {project.pages} 页 • {project.style} • {project.language === 'zh' ? '中文' : 'English'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={saveProject}
              disabled={saving}
              className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-700 mr-2"></div>
                  保存中
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  保存项目
                </>
              )}
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={generateAllScenes}
              disabled={generating || scenes.filter(s => !s.generated).length === 0}
            >
              <Wand2 className="h-4 w-4 mr-2" />
              {generating ? '生成中...' : '批量生成'}
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => window.open(`/export/${projectId}`, '_blank')}
            >
              <Download className="h-4 w-4 mr-2" />
              导出
            </Button>
            <Button className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600">
              <Play className="h-4 w-4 mr-2" />
              预览
            </Button>
          </div>
        </div>
      </header>

      {/* 批量生成进度条 */}
      {generating && (
        <div className="fixed top-16 left-0 right-0 z-40 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-emerald-200 dark:border-gray-700">
          <div className="container mx-auto px-4 py-3">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-emerald-500 animate-pulse" />
              <div className="flex-1">
                <p className="text-sm font-medium">正在批量生成场景...</p>
                <Progress value={generationProgress} className="mt-1" />
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300">{Math.round(generationProgress)}%</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className={`pt-20 ${generating ? 'pt-32' : ''}`}>
        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-8rem)]">
            
            {/* 左侧：场景列表 */}
            <div className="lg:col-span-1">
              <Card className="h-full border-emerald-200 dark:border-emerald-800">
                <CardHeader className="bg-gradient-to-r from-emerald-50 to-cyan-50 dark:from-emerald-900/20 dark:to-cyan-900/20">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">场景列表</CardTitle>
                    <Button size="sm" onClick={createScene}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-4 space-y-3 overflow-y-auto">
                  {scenes.map((scene, index) => (
                    <Card
                      key={scene.id}
                      className={`cursor-pointer transition-all ${
                        selectedSceneId === scene.id
                          ? 'ring-2 ring-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                          : 'hover:shadow-md'
                      }`}
                      onClick={() => {
                        setSelectedSceneId(scene.id)
                        setEditingScene({
                          prompt: scene.prompt,
                          mood: scene.mood,
                          timeOfDay: scene.timeOfDay,
                          action: scene.action,
                          background: scene.background
                        })
                      }}
                    >
                      <CardContent className="p-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 rounded-lg overflow-hidden flex-shrink-0">
                            {scene.generated && scene.imageUrl ? (
                              <div className="relative w-full h-full">
                                {imageLoadingStates[scene.id] && (
                                  <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800">
                                    <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                                  </div>
                                )}
                                <img
                                  src={scene.imageUrl}
                                  alt={`Scene ${index + 1}`}
                                  className="w-full h-full object-cover"
                                  onLoadStart={() => {
                                    setImageLoadingStates(prev => ({ ...prev, [scene.id]: true }))
                                    console.log('🔄 Scene image loading started:', scene.id)
                                  }}
                                  onLoad={() => {
                                    setImageLoadingStates(prev => ({ ...prev, [scene.id]: false }))
                                    console.log('✅ Scene image loaded:', scene.id)
                                  }}
                                  onError={(e) => {
                                    setImageLoadingStates(prev => ({ ...prev, [scene.id]: false }))
                                    console.error('❌ Scene image failed to load:', scene.id, scene.imageUrl)
                                    console.error('Image error:', e)
                                  }}
                                />
                              </div>
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <ImageIcon className="h-6 w-6 text-gray-400" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium text-sm truncate">
                                第 {index + 1} 页
                              </h4>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  deleteScene(scene.id)
                                }}
                                className="h-6 w-6 p-0 text-gray-400 hover:text-red-500"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                            <p className="text-xs text-gray-600 dark:text-gray-300 truncate">
                              {scene.prompt || '未设置描述'}
                            </p>
                            <div className="flex items-center gap-1 mt-1">
                              <Badge variant={scene.generated ? "default" : "secondary"} className="text-xs">
                                {scene.generated ? "已生成" : "草稿"}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {scenes.length === 0 && (
                    <div className="text-center py-8">
                      <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-sm text-gray-500 mb-3">还没有场景</p>
                      <Button size="sm" onClick={createScene}>
                        <Plus className="h-4 w-4 mr-2" />
                        创建第一个场景
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* 中间：画布区域 */}
            <div className="lg:col-span-2">
              <Card className="h-full border-emerald-200 dark:border-emerald-800">
                <CardContent className="p-6 h-full flex items-center justify-center">
                  {selectedScene ? (
                    <div className="w-full h-full flex flex-col items-center justify-center">
                      {selectedScene.generated && selectedScene.imageUrl ? (
                        <div className="relative w-full h-full max-w-2xl">
                          {imageLoadingStates[selectedScene.id] && (
                            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg">
                              <div className="flex flex-col items-center gap-2">
                                <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                                <span className="text-sm text-gray-600 dark:text-gray-400">加载图片中...</span>
                              </div>
                            </div>
                          )}
                          <img
                            src={selectedScene.imageUrl}
                            alt={`Scene ${selectedScene.id}`}
                            className="w-full h-full object-contain rounded-lg shadow-lg"
                            onLoadStart={() => {
                              setImageLoadingStates(prev => ({ ...prev, [selectedScene.id]: true }))
                              console.log('🔄 Main canvas image loading started:', selectedScene.id)
                            }}
                            onLoad={() => {
                              setImageLoadingStates(prev => ({ ...prev, [selectedScene.id]: false }))
                              console.log('✅ Main canvas image loaded:', selectedScene.id)
                            }}
                            onError={(e) => {
                              setImageLoadingStates(prev => ({ ...prev, [selectedScene.id]: false }))
                              console.error('❌ Main canvas image failed to load:', selectedScene.id, selectedScene.imageUrl)
                              console.error('Image error:', e)
                            }}
                          />
                          
                          {/* 编辑按钮 */}
                          <div className="absolute top-4 right-4 flex gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                router.push(`/image-editor?image=${encodeURIComponent(selectedScene.imageUrl)}`)
                              }}
                              className="bg-white/90 hover:bg-white text-black shadow-lg"
                            >
                              <Edit3 className="h-4 w-4 mr-1" />
                              编辑
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                const link = document.createElement('a')
                                link.href = selectedScene.imageUrl
                                link.download = `scene-${selectedScene.id}.png`
                                link.click()
                              }}
                              className="bg-white/90 hover:bg-white text-black shadow-lg"
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                          
                          {/* 生成进度覆盖层 */}
                          {generating && (
                            <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
                              <div className="text-center text-white">
                                <Sparkles className="h-12 w-12 mx-auto mb-4 animate-pulse" />
                                <p className="text-lg font-medium mb-2">正在生成中...</p>
                                <Progress value={generationProgress} className="w-64 mb-2" />
                                <p className="text-sm">{generationProgress}%</p>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-center">
                          <div className="w-64 h-64 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 rounded-lg flex items-center justify-center mb-6">
                            <div className="text-center">
                              <ImageIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                              <p className="text-gray-500">场景预览</p>
                            </div>
                          </div>
                          <p className="text-gray-600 dark:text-gray-300 mb-4">
                            编辑场景描述并点击生成按钮
                          </p>
                          <div className="space-y-2">
                            <Button
                              onClick={() => generateScene(selectedScene.id)}
                              disabled={generating || !selectedScene.prompt.trim()}
                              className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 w-full"
                            >
                              <Wand2 className="h-4 w-4 mr-2" />
                              生成场景
                            </Button>
                            {selectedScene.imageUrl && (
                              <Button
                                variant="outline"
                                onClick={() => window.open(`/image-editor?image=${encodeURIComponent(selectedScene.imageUrl)}&sceneId=${selectedScene.id}`, '_blank')}
                                className="w-full"
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                编辑图片
                              </Button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center">
                      <ImageIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 dark:text-gray-300">选择一个场景开始编辑</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* 右侧：控制面板 */}
            <div className="lg:col-span-1">
              <Card className="h-full border-emerald-200 dark:border-emerald-800">
                <CardHeader className="bg-gradient-to-r from-emerald-50 to-cyan-50 dark:from-emerald-900/20 dark:to-cyan-900/20">
                  <CardTitle className="text-lg">场景编辑</CardTitle>
                  <CardDescription>
                    {selectedScene ? `编辑第 ${scenes.findIndex(s => s.id === selectedScene.id) + 1} 页` : '选择场景'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 space-y-4 overflow-y-auto">
                  {/* 角色选择 */}
                  <div>
                    <Label>选择角色</Label>
                    {characters.length > 0 ? (
                      <div className="mt-2 space-y-2">
                        <Select
                          value={selectedCharacter?.id || 'none'}
                          onValueChange={(value) => {
                            if (value === 'none') {
                              setSelectedCharacter(null)
                            } else {
                              const character = characters.find(c => c.id === value)
                              setSelectedCharacter(character || null)
                            }
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="选择角色" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">不使用角色</SelectItem>
                            {characters.map((character) => (
                              <SelectItem key={character.id} value={character.id}>
                                <div className="flex items-center gap-2">
                                  <img
                                    src={character.originalImage}
                                    alt={character.name}
                                    className="w-6 h-6 rounded object-cover"
                                  />
                                  <span>{character.name}</span>
                                  <Badge variant="outline" className="ml-auto">
                                    {character.qualityScore}分
                                  </Badge>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        
                        {selectedCharacter && (
                          <div className="flex items-center gap-2 p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                            <img
                              src={selectedCharacter.originalImage}
                              alt={selectedCharacter.name}
                              className="w-8 h-8 rounded object-cover"
                            />
                            <div className="flex-1">
                              <p className="text-sm font-medium">{selectedCharacter.name}</p>
                              <p className="text-xs text-gray-500">质量评分: {selectedCharacter.qualityScore}分</p>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="mt-2 p-4 border-2 border-dashed border-gray-300 rounded-lg text-center">
                        <ImageIcon className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                        <p className="text-sm text-gray-500 mb-2">还没有角色</p>
                        <Link href="/character-upload">
                          <Button size="sm" variant="outline">
                            上传角色
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>

                  <Separator />

                  {selectedScene ? (
                    <>
                      {/* 场景描述 */}
                      <div>
                        <Label htmlFor="prompt">场景描述</Label>
                        <Textarea
                          id="prompt"
                          value={editingScene.prompt || ''}
                          onChange={(e) => setEditingScene(prev => ({ ...prev, prompt: e.target.value }))}
                          placeholder="描述这个场景中发生的事情..."
                          className="mt-2 min-h-[100px]"
                        />
                      </div>

                      <Separator />

                      {/* 情绪设置 */}
                      <div>
                        <Label>情绪</Label>
                        <Select
                          value={editingScene.mood || 'happy'}
                          onValueChange={(value) => setEditingScene(prev => ({ ...prev, mood: value as any }))}
                        >
                          <SelectTrigger className="mt-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="happy">开心</SelectItem>
                            <SelectItem value="sad">悲伤</SelectItem>
                            <SelectItem value="excited">兴奋</SelectItem>
                            <SelectItem value="calm">平静</SelectItem>
                            <SelectItem value="surprised">惊讶</SelectItem>
                            <SelectItem value="angry">愤怒</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* 时间设置 */}
                      <div>
                        <Label>时间</Label>
                        <Select
                          value={editingScene.timeOfDay || 'day'}
                          onValueChange={(value) => setEditingScene(prev => ({ ...prev, timeOfDay: value as any }))}
                        >
                          <SelectTrigger className="mt-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="dawn">黎明</SelectItem>
                            <SelectItem value="day">白天</SelectItem>
                            <SelectItem value="sunset">黄昏</SelectItem>
                            <SelectItem value="night">夜晚</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* 动作设置 */}
                      <div>
                        <Label>动作</Label>
                        <Select
                          value={editingScene.action || 'standing'}
                          onValueChange={(value) => setEditingScene(prev => ({ ...prev, action: value as any }))}
                        >
                          <SelectTrigger className="mt-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="standing">站立</SelectItem>
                            <SelectItem value="walking">行走</SelectItem>
                            <SelectItem value="running">奔跑</SelectItem>
                            <SelectItem value="sitting">坐着</SelectItem>
                            <SelectItem value="jumping">跳跃</SelectItem>
                            <SelectItem value="dancing">跳舞</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <Separator />

                      {/* 操作按钮 */}
                      <div className="space-y-2">
                        <Button
                          onClick={() => {
                            updateScene(selectedScene.id, editingScene)
                            generateScene(selectedScene.id)
                          }}
                          disabled={generating || !editingScene.prompt?.trim()}
                          className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600"
                        >
                          <Wand2 className="h-4 w-4 mr-2" />
                          {generating ? '生成中...' : '生成场景'}
                        </Button>
                        
                        <Button
                          variant="outline"
                          onClick={() => updateScene(selectedScene.id, editingScene)}
                          className="w-full"
                        >
                          <Edit3 className="h-4 w-4 mr-2" />
                          保存更改
                        </Button>
                        
                        <Button
                          variant="outline"
                          onClick={saveProject}
                          disabled={saving}
                          className="w-full bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
                        >
                          {saving ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-700 mr-2"></div>
                              保存中...
                            </>
                          ) : (
                            <>
                              <Save className="h-4 w-4 mr-2" />
                              保存项目
                            </>
                          )}
                        </Button>
                        
                        <Button
                          variant="outline"
                          onClick={() => router.push(`/export/${projectId}`)}
                          className="w-full"
                        >
                          <Download className="h-4 w-4 mr-2" />
                          导出项目
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <Edit3 className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-sm text-gray-500">选择一个场景开始编辑</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
