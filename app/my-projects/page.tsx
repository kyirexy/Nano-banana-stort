"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Plus, 
  Search, 
  Image as ImageIcon, 
  Edit3, 
  Trash2, 
  Eye,
  Calendar,
  Download,
  Loader2,
  FolderOpen,
  Save,
  Play
} from 'lucide-react'

interface SavedProject {
  id: string
  title: string
  pages: number
  style: string
  language: string
  character: string | null
  storyVariant: string | null
  createdAt: string
  lastEdited: string
  status: string
  userId: string
  savedAt: string
  version: string
  hasThumbnail: boolean
  sceneCount: number
  projectPath: string
}

export default function MyProjectsPage() {
  const router = useRouter()
  const [projects, setProjects] = useState<SavedProject[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [loadingProject, setLoadingProject] = useState<string | null>(null)

  // 加载已保存的项目
  useEffect(() => {
    loadSavedProjects()
  }, [])

  const loadSavedProjects = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/projects/saved')
      const result = await response.json()
      
      if (result.success) {
        setProjects(result.data)
      } else {
        console.error('Failed to load projects:', result.error)
      }
    } catch (error) {
      console.error('Error loading projects:', error)
    } finally {
      setLoading(false)
    }
  }

  // 删除项目
  const deleteProject = async (projectId: string) => {
    if (!confirm('确定要删除这个项目吗？此操作无法撤销。')) {
      return
    }

    try {
      setDeleting(projectId)
      const response = await fetch(`/api/projects/${projectId}/delete`, {
        method: 'DELETE'
      })
      
      const result = await response.json()
      
      if (result.success) {
        setProjects(projects.filter(p => p.id !== projectId))
        alert('项目删除成功！')
      } else {
        alert('删除失败：' + result.error)
      }
    } catch (error) {
      console.error('Error deleting project:', error)
      alert('删除失败，请重试')
    } finally {
      setDeleting(null)
    }
  }

  // 加载项目继续编辑
  const loadProject = async (projectId: string) => {
    try {
      setLoadingProject(projectId)
      const response = await fetch(`/api/projects/${projectId}/load`, {
        method: 'POST'
      })
      
      const result = await response.json()
      
      if (result.success) {
        // 跳转到故事板页面
        router.push(`/storyboard/${projectId}`)
      } else {
        alert('加载失败：' + result.error)
      }
    } catch (error) {
      console.error('Error loading project:', error)
      alert('加载失败，请重试')
    } finally {
      setLoadingProject(null)
    }
  }

  // 过滤项目
  const filteredProjects = projects.filter(project =>
    project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.style.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // 格式化日期
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // 获取样式标签颜色
  const getStyleColor = (style: string) => {
    const colors: Record<string, string> = {
      comic: 'bg-blue-100 text-blue-800',
      watercolor: 'bg-purple-100 text-purple-800',
      realistic: 'bg-green-100 text-green-800',
      flat: 'bg-orange-100 text-orange-800'
    }
    return colors[style] || 'bg-gray-100 text-gray-800'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-green-600" />
            <span className="ml-2 text-lg">加载项目中...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                我的项目
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                管理和编辑你已保存的故事项目
              </p>
            </div>
            <Link href="/create">
              <Button className="bg-green-600 hover:bg-green-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                创建新项目
              </Button>
            </Link>
          </div>
        </div>

        {/* 搜索栏 */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="搜索项目名称或样式..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* 项目统计 */}
        <div className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <FolderOpen className="h-8 w-8 text-blue-600 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">总项目数</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {projects.length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <Save className="h-8 w-8 text-green-600 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">已保存</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {projects.filter(p => p.status === 'completed').length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <ImageIcon className="h-8 w-8 text-purple-600 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">总场景数</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {projects.reduce((sum, p) => sum + p.sceneCount, 0)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* 项目列表 */}
        {filteredProjects.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <FolderOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {searchTerm ? '没有找到匹配的项目' : '还没有保存的项目'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {searchTerm 
                  ? '尝试使用不同的关键词搜索'
                  : '创建你的第一个故事项目并保存它'
                }
              </p>
              {!searchTerm && (
                <Link href="/create">
                  <Button className="bg-green-600 hover:bg-green-700 text-white">
                    <Plus className="h-4 w-4 mr-2" />
                    创建新项目
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <Card key={project.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg line-clamp-2 mb-2">
                        {project.title}
                      </CardTitle>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={getStyleColor(project.style)}>
                          {project.style}
                        </Badge>
                        <Badge variant="outline">
                          {project.language === 'zh' ? '中文' : 'English'}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => loadProject(project.id)}
                        disabled={loadingProject === project.id}
                      >
                        {loadingProject === project.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteProject(project.id)}
                        disabled={deleting === project.id}
                        className="text-red-600 hover:text-red-700"
                      >
                        {deleting === project.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {/* 项目缩略图 */}
                  <div className="mb-4">
                    {project.hasThumbnail ? (
                      <div className="w-full h-32 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                        <ImageIcon className="h-8 w-8 text-gray-400" />
                      </div>
                    ) : (
                      <div className="w-full h-32 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                        <ImageIcon className="h-8 w-8 text-gray-400" />
                      </div>
                    )}
                  </div>
                  
                  {/* 项目信息 */}
                  <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center">
                      <ImageIcon className="h-4 w-4 mr-2" />
                      {project.sceneCount} 个场景
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2" />
                      保存于 {formatDate(project.savedAt)}
                    </div>
                    {project.character && (
                      <div className="flex items-center">
                        <span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                          角色: {project.character}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {/* 操作按钮 */}
                  <div className="mt-4 flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => loadProject(project.id)}
                      disabled={loadingProject === project.id}
                    >
                      {loadingProject === project.id ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Edit3 className="h-4 w-4 mr-2" />
                      )}
                      继续编辑
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
