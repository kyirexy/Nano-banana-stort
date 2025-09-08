"use client"

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { 
  ArrowLeft,
  Download,
  Share2,
  Image as ImageIcon,
  FileText,
  Video,
  Globe,
  QrCode,
  Copy,
  Check,
  Loader2,
  Eye,
  Package,
  Zap
} from 'lucide-react'

interface Project {
  id: string
  title: string
  description: string
  style: string
  language: string
  pages: number
  createdAt: string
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

export default function ExportPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.id as string

  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [exportProgress, setExportProgress] = useState(0)
  const [exportType, setExportType] = useState<'images' | 'video' | 'web' | 'social'>('images')
  const [exportQuality, setExportQuality] = useState<'high' | 'medium' | 'low'>('high')
  const [shareTitle, setShareTitle] = useState('')
  const [shareDescription, setShareDescription] = useState('')
  const [shareUrl, setShareUrl] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    loadProject()
  }, [projectId])

  const loadProject = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}`)
      const result = await response.json()
      
      if (result.success) {
        setProject(result.data)
        setShareTitle(result.data.title)
        setShareDescription(result.data.description)
      }
    } catch (error) {
      console.error('Error loading project:', error)
    } finally {
      setLoading(false)
    }
  }

  // 导出图片包
  const exportImages = async () => {
    if (!project) return

    setExporting(true)
    setExportProgress(0)

    try {
      // 模拟导出进度
      const progressInterval = setInterval(() => {
        setExportProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 2000))

      // 创建ZIP文件下载
      const zipBlob = new Blob(['模拟ZIP文件内容'], { type: 'application/zip' })
      const url = URL.createObjectURL(zipBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${project.title}-images.zip`
      link.click()
      URL.revokeObjectURL(url)

      setExportProgress(100)
      setTimeout(() => {
        setExportProgress(0)
        setExporting(false)
      }, 500)

    } catch (error) {
      console.error('Export error:', error)
      alert('导出失败，请重试')
      setExporting(false)
      setExportProgress(0)
    }
  }

  // 导出视频
  const exportVideo = async () => {
    if (!project) return

    setExporting(true)
    setExportProgress(0)

    try {
      // 模拟视频生成进度
      const progressInterval = setInterval(() => {
        setExportProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 5
        })
      }, 300)

      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 3000))

      // 创建视频文件下载
      const videoBlob = new Blob(['模拟视频文件内容'], { type: 'video/mp4' })
      const url = URL.createObjectURL(videoBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${project.title}-video.mp4`
      link.click()
      URL.revokeObjectURL(url)

      setExportProgress(100)
      setTimeout(() => {
        setExportProgress(0)
        setExporting(false)
      }, 500)

    } catch (error) {
      console.error('Export error:', error)
      alert('导出失败，请重试')
      setExporting(false)
      setExportProgress(0)
    }
  }

  // 生成分享链接
  const generateShareLink = async () => {
    if (!project) return

    try {
      // 模拟生成分享链接
      const shareId = Math.random().toString(36).substring(7)
      const url = `${window.location.origin}/gallery/${shareId}`
      setShareUrl(url)
    } catch (error) {
      console.error('Share link error:', error)
    }
  }

  // 复制分享链接
  const copyShareLink = () => {
    if (shareUrl) {
      navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  // 生成二维码
  const generateQRCode = () => {
    if (shareUrl) {
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareUrl)}`
      window.open(qrUrl, '_blank')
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
          <h1 className="text-2xl font-bold text-gray-600 dark:text-gray-300 mb-4">项目不存在</h1>
          <Link href="/dashboard">
            <Button>返回项目列表</Button>
          </Link>
        </div>
      </div>
    )
  }

  const generatedScenes = project.scenes.filter(scene => scene.generated && scene.imageUrl)

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* 头部导航 */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            返回
          </Button>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent">
              导出与分享
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mt-1">{project.title}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左侧：项目预览 */}
          <Card className="lg:col-span-1 border-emerald-200 dark:border-emerald-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-emerald-500" />
                项目预览
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 项目信息 */}
              <div className="space-y-2">
                <h3 className="font-semibold">{project.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">{project.description}</p>
                <div className="flex gap-2">
                  <Badge variant="outline">{project.style}</Badge>
                  <Badge variant="outline">{project.language}</Badge>
                  <Badge variant="outline">{project.pages}页</Badge>
                </div>
              </div>

              <Separator />

              {/* 场景统计 */}
              <div className="space-y-2">
                <h4 className="font-medium">场景统计</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex justify-between">
                    <span>总场景:</span>
                    <span className="font-medium">{project.scenes.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>已生成:</span>
                    <span className="font-medium text-emerald-600">{generatedScenes.length}</span>
                  </div>
                </div>
              </div>

              <Separator />

              {/* 场景预览 */}
              <div className="space-y-2">
                <h4 className="font-medium">场景预览</h4>
                <div className="grid grid-cols-2 gap-2">
                  {generatedScenes.slice(0, 4).map((scene) => (
                    <div key={scene.id} className="relative">
                      <img
                        src={scene.imageUrl}
                        alt={`Scene ${scene.id}`}
                        className="w-full h-20 object-cover rounded border"
                      />
                      <div className="absolute bottom-1 left-1 right-1">
                        <Badge className="text-xs bg-black/70 text-white">
                          第{scene.id}页
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
                {generatedScenes.length > 4 && (
                  <p className="text-xs text-gray-500 text-center">
                    还有 {generatedScenes.length - 4} 个场景...
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* 中间：导出选项 */}
          <Card className="lg:col-span-1 border-emerald-200 dark:border-emerald-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-emerald-500" />
                导出选项
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 导出类型 */}
              <div>
                <Label>导出类型</Label>
                <Select value={exportType} onValueChange={(value: any) => setExportType(value)}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="images">
                      <div className="flex items-center gap-2">
                        <ImageIcon className="h-4 w-4" />
                        图片包 (ZIP)
                      </div>
                    </SelectItem>
                    <SelectItem value="video">
                      <div className="flex items-center gap-2">
                        <Video className="h-4 w-4" />
                        视频 (MP4)
                      </div>
                    </SelectItem>
                    <SelectItem value="web">
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4" />
                        网页 (HTML)
                      </div>
                    </SelectItem>
                    <SelectItem value="social">
                      <div className="flex items-center gap-2">
                        <Share2 className="h-4 w-4" />
                        社交媒体
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* 质量设置 */}
              <div>
                <Label>导出质量</Label>
                <Select value={exportQuality} onValueChange={(value: any) => setExportQuality(value)}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">高清 (推荐)</SelectItem>
                    <SelectItem value="medium">中等</SelectItem>
                    <SelectItem value="low">压缩</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* 导出按钮 */}
              <Button
                onClick={exportType === 'images' ? exportImages : exportVideo}
                disabled={exporting || generatedScenes.length === 0}
                className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600"
              >
                {exporting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    导出中... {exportProgress}%
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 mr-2" />
                    {exportType === 'images' ? '导出图片包' : 
                     exportType === 'video' ? '导出视频' : 
                     exportType === 'web' ? '导出网页' : '分享到社交媒体'}
                  </>
                )}
              </Button>

              {exporting && (
                <Progress value={exportProgress} className="w-full" />
              )}

              {generatedScenes.length === 0 && (
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    请先生成场景图片后再导出
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 右侧：分享设置 */}
          <Card className="lg:col-span-1 border-emerald-200 dark:border-emerald-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Share2 className="h-5 w-5 text-emerald-500" />
                分享设置
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 分享标题 */}
              <div>
                <Label>分享标题</Label>
                <Input
                  value={shareTitle}
                  onChange={(e) => setShareTitle(e.target.value)}
                  placeholder="输入分享标题"
                  className="mt-2"
                />
              </div>

              {/* 分享描述 */}
              <div>
                <Label>分享描述</Label>
                <Textarea
                  value={shareDescription}
                  onChange={(e) => setShareDescription(e.target.value)}
                  placeholder="输入分享描述"
                  className="mt-2 min-h-[80px]"
                />
              </div>

              {/* 生成分享链接 */}
              <Button
                onClick={generateShareLink}
                variant="outline"
                className="w-full"
              >
                <Zap className="h-4 w-4 mr-2" />
                生成分享链接
              </Button>

              {/* 分享链接 */}
              {shareUrl && (
                <div className="space-y-3">
                  <div>
                    <Label>分享链接</Label>
                    <div className="flex gap-2 mt-2">
                      <Input
                        value={shareUrl}
                        readOnly
                        className="flex-1"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={copyShareLink}
                      >
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>

                  {/* 二维码 */}
                  <Button
                    onClick={generateQRCode}
                    variant="outline"
                    className="w-full"
                  >
                    <QrCode className="h-4 w-4 mr-2" />
                    生成二维码
                  </Button>

                  {/* 社交媒体分享 */}
                  <div className="space-y-2">
                    <Label>社交媒体分享</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Button size="sm" variant="outline" className="text-blue-600">
                        微信
                      </Button>
                      <Button size="sm" variant="outline" className="text-blue-500">
                        微博
                      </Button>
                      <Button size="sm" variant="outline" className="text-green-600">
                        QQ
                      </Button>
                      <Button size="sm" variant="outline" className="text-red-500">
                        抖音
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
