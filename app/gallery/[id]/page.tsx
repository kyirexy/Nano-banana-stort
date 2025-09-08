"use client"

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Share2,
  Download,
  Heart,
  Eye,
  Calendar,
  User,
  ArrowLeft,
  Play,
  Pause,
  Volume2,
  VolumeX
} from 'lucide-react'

interface Project {
  id: string
  title: string
  description: string
  style: string
  language: string
  pages: number
  createdAt: string
  author?: string
  scenes: Scene[]
}

interface Scene {
  id: number
  prompt: string
  generated: boolean
  imageUrl?: string
  mood: string
  timeOfDay: string
  action: string
}

export default function GalleryPage() {
  const params = useParams()
  const shareId = params.id as string

  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentScene, setCurrentScene] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [liked, setLiked] = useState(false)
  const [viewCount, setViewCount] = useState(0)

  useEffect(() => {
    loadProject()
    // 增加浏览次数
    setViewCount(prev => prev + 1)
  }, [shareId])

  const loadProject = async () => {
    try {
      // 模拟加载项目数据
      // 实际应该根据shareId从API获取项目数据
      const mockProject: Project = {
        id: shareId,
        title: "小兔子的冒险",
        description: "一个关于小兔子在森林中冒险的温馨故事",
        style: "水彩",
        language: "中文",
        pages: 5,
        createdAt: new Date().toISOString(),
        author: "创作者",
        scenes: [
          {
            id: 1,
            prompt: "小兔子在阳光明媚的森林中醒来",
            generated: true,
            imageUrl: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjIwMCIgeT0iMTUwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiMzMzMiPkzDvOaWsOeJh+WbveW6l+W4uOeUqOaApzwvdGV4dD48L3N2Zz4=",
            mood: "happy",
            timeOfDay: "day",
            action: "waking"
          },
          {
            id: 2,
            prompt: "小兔子遇到了一只友好的松鼠",
            generated: true,
            imageUrl: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjIwMCIgeT0iMTUwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiMzMzMiPkzDvOaWsOeJh+WbveW6l+W4uOeUqOaAp+WQjuW4uOeUqOaAp+W4uOeUqOaApzwvdGV4dD48L3N2Zz4=",
            mood: "happy",
            timeOfDay: "day",
            action: "meeting"
          },
          {
            id: 3,
            prompt: "小兔子和松鼠一起寻找食物",
            generated: true,
            imageUrl: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjIwMCIgeT0iMTUwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiMzMzMiPkzDvOaWsOeJh+WbveW6l+W4uOeUqOaAp+WQjuW4uOeUqOaAp+W4uOeUqOaAp+W4uOeUqOaAp+W4uOeUqOaApzwvdGV4dD48L3N2Zz4=",
            mood: "happy",
            timeOfDay: "day",
            action: "searching"
          }
        ]
      }
      
      setProject(mockProject)
    } catch (error) {
      console.error('Error loading project:', error)
    } finally {
      setLoading(false)
    }
  }

  // 自动播放控制
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isPlaying && project) {
      interval = setInterval(() => {
        setCurrentScene(prev => (prev + 1) % project.scenes.length)
      }, 3000)
    }
    return () => clearInterval(interval)
  }, [isPlaying, project])

  // 键盘控制
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!project) return
      
      switch (e.key) {
        case 'ArrowLeft':
          setCurrentScene(prev => prev > 0 ? prev - 1 : project.scenes.length - 1)
          break
        case 'ArrowRight':
          setCurrentScene(prev => (prev + 1) % project.scenes.length)
          break
        case ' ':
          e.preventDefault()
          setIsPlaying(!isPlaying)
          break
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [isPlaying, project])

  const togglePlay = () => {
    setIsPlaying(!isPlaying)
  }

  const shareProject = () => {
    if (navigator.share) {
      navigator.share({
        title: project?.title,
        text: project?.description,
        url: window.location.href
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert('链接已复制到剪贴板')
    }
  }

  const downloadImage = () => {
    if (project && project.scenes[currentScene]?.imageUrl) {
      const link = document.createElement('a')
      link.href = project.scenes[currentScene].imageUrl!
      link.download = `${project.title}-scene-${currentScene + 1}.png`
      link.click()
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-cyan-50 to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">加载中...</p>
        </div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-cyan-50 to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-600 dark:text-gray-300 mb-4">作品不存在</h1>
          <Link href="/">
            <Button>返回首页</Button>
          </Link>
        </div>
      </div>
    )
  }

  const currentSceneData = project.scenes[currentScene]

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* 头部信息 */}
      <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-emerald-200 dark:border-emerald-800 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  返回首页
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">{project.title}</h1>
                <p className="text-sm text-gray-600 dark:text-gray-300">{project.description}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Badge variant="outline">{project.style}</Badge>
              <Badge variant="outline">{project.language}</Badge>
              <Badge variant="outline">{project.pages}页</Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* 左侧：场景列表 */}
          <Card className="lg:col-span-1 border-emerald-200 dark:border-emerald-800">
            <CardHeader>
              <CardTitle className="text-lg">场景列表</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {project.scenes.map((scene, index) => (
                <div
                  key={scene.id}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    index === currentScene
                      ? 'bg-emerald-100 border-emerald-300 dark:bg-emerald-900/20 dark:border-emerald-700'
                      : 'bg-gray-50 border-gray-200 hover:bg-gray-100 dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700'
                  }`}
                  onClick={() => setCurrentScene(index)}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={scene.imageUrl}
                      alt={`Scene ${scene.id}`}
                      className="w-12 h-12 object-cover rounded border"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">第 {scene.id} 页</p>
                      <p className="text-xs text-gray-500 truncate">{scene.prompt}</p>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* 中间：主显示区域 */}
          <Card className="lg:col-span-2 border-emerald-200 dark:border-emerald-800">
            <CardContent className="p-0">
              <div 
                className="relative aspect-[4/3] bg-white rounded-lg overflow-hidden"
                onMouseEnter={() => setShowControls(true)}
                onMouseLeave={() => setShowControls(false)}
              >
                {currentSceneData?.imageUrl && (
                  <img
                    src={currentSceneData.imageUrl}
                    alt={`Scene ${currentSceneData.id}`}
                    className="w-full h-full object-contain"
                  />
                )}
                
                {/* 控制按钮 */}
                <div className={`absolute bottom-4 left-1/2 transform -translate-x-1/2 transition-opacity ${
                  showControls ? 'opacity-100' : 'opacity-0'
                }`}>
                  <div className="flex items-center gap-2 bg-black/70 rounded-full px-4 py-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setCurrentScene(prev => prev > 0 ? prev - 1 : project.scenes.length - 1)}
                      className="text-white hover:bg-white/20"
                    >
                      ←
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={togglePlay}
                      className="text-white hover:bg-white/20"
                    >
                      {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setCurrentScene(prev => (prev + 1) % project.scenes.length)}
                      className="text-white hover:bg-white/20"
                    >
                      →
                    </Button>
                  </div>
                </div>

                {/* 场景信息 */}
                <div className="absolute top-4 left-4 right-4">
                  <div className="bg-black/70 rounded-lg p-3 text-white">
                    <h3 className="font-medium">第 {currentSceneData?.id} 页</h3>
                    <p className="text-sm opacity-90">{currentSceneData?.prompt}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 右侧：操作面板 */}
          <Card className="lg:col-span-1 border-emerald-200 dark:border-emerald-800">
            <CardHeader>
              <CardTitle className="text-lg">操作</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 统计信息 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">浏览次数</span>
                  <span className="font-medium">{viewCount}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">点赞数</span>
                  <span className="font-medium">0</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">创建时间</span>
                  <span className="font-medium">
                    {new Date(project.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <Separator />

              {/* 操作按钮 */}
              <div className="space-y-2">
                <Button
                  onClick={shareProject}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  分享作品
                </Button>
                
                <Button
                  onClick={downloadImage}
                  variant="outline"
                  className="w-full"
                >
                  <Download className="h-4 w-4 mr-2" />
                  下载当前图片
                </Button>
                
                <Button
                  onClick={() => setLiked(!liked)}
                  variant="outline"
                  className={`w-full ${liked ? 'text-red-500 border-red-300' : ''}`}
                >
                  <Heart className={`h-4 w-4 mr-2 ${liked ? 'fill-current' : ''}`} />
                  {liked ? '已点赞' : '点赞'}
                </Button>
              </div>

              <Separator />

              {/* 键盘快捷键提示 */}
              <div className="space-y-2">
                <h4 className="font-medium text-sm">键盘快捷键</h4>
                <div className="text-xs text-gray-500 space-y-1">
                  <div>← → 切换场景</div>
                  <div>空格键 播放/暂停</div>
                  <div>鼠标悬停 显示控制</div>
                </div>
              </div>

              {/* 作者信息 */}
              {project.author && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">作者信息</h4>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">{project.author}</span>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
