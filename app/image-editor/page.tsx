"use client"

import { useState, useRef, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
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
  Undo,
  Redo,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Move,
  Paintbrush,
  Square,
  Circle,
  Type,
  Wand2,
  Save,
  Eye,
  Loader2
} from 'lucide-react'

interface EditHistory {
  id: string
  image: string
  timestamp: number
  description: string
}

export default function ImageEditorPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  // 状态管理
  const [originalImage, setOriginalImage] = useState<string>('')
  const [currentImage, setCurrentImage] = useState<string>('')
  const [isEditing, setIsEditing] = useState(false)
  const [editPrompt, setEditPrompt] = useState('')
  const [editProgress, setEditProgress] = useState(0)
  const [editResult, setEditResult] = useState<string>('')
  const [editType, setEditType] = useState<'text' | 'mask' | 'style'>('text')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  
  // 编辑历史
  const [editHistory, setEditHistory] = useState<EditHistory[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  
  // 画布工具
  const [selectedTool, setSelectedTool] = useState<'move' | 'brush' | 'rectangle' | 'circle' | 'text'>('move')
  const [brushSize, setBrushSize] = useState(10)
  const [brushColor, setBrushColor] = useState('#000000')
  const [isDrawing, setIsDrawing] = useState(false)
  
  // 缩放和平移
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })

  useEffect(() => {
    // 从URL参数获取图片
    const imageUrl = searchParams.get('image')
    if (imageUrl) {
      setOriginalImage(imageUrl)
      setCurrentImage(imageUrl)
      addToHistory(imageUrl, '原始图片')
    }
  }, [searchParams])

  // 添加到编辑历史
  const addToHistory = (image: string, description: string) => {
    const newHistory: EditHistory = {
      id: Date.now().toString(),
      image,
      timestamp: Date.now(),
      description
    }
    
    const newHistoryArray = editHistory.slice(0, historyIndex + 1)
    newHistoryArray.push(newHistory)
    setEditHistory(newHistoryArray)
    setHistoryIndex(newHistoryArray.length - 1)
  }

  // 撤销
  const undo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1
      setHistoryIndex(newIndex)
      setCurrentImage(editHistory[newIndex].image)
    }
  }

  // 重做
  const redo = () => {
    if (historyIndex < editHistory.length - 1) {
      const newIndex = historyIndex + 1
      setHistoryIndex(newIndex)
      setCurrentImage(editHistory[newIndex].image)
    }
  }

  // 重置
  const reset = () => {
    if (originalImage) {
      setCurrentImage(originalImage)
      addToHistory(originalImage, '重置到原始图片')
    }
  }

  // 缩放
  const handleZoom = (delta: number) => {
    const newZoom = Math.max(0.1, Math.min(5, zoom + delta))
    setZoom(newZoom)
  }

  // 应用编辑
  const applyEdit = async () => {
    if (!editPrompt.trim()) {
      alert('请输入编辑描述')
      return
    }

    setIsGenerating(true)
    setGenerationProgress(0)

    try {
      // 调用真实的图片编辑API
      const response = await fetch('/api/generation/edit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectId: 'temp',
          sceneId: searchParams.get('sceneId') || 'temp',
          originalImage: currentImage,
          editInstruction: editPrompt
        })
      })

      const result = await response.json()
      
      if (result.success) {
        // 开始轮询任务状态
        pollEditJobStatus(result.data.jobId)
      } else {
        console.error('Failed to start edit:', result.error)
        setIsGenerating(false)
      }
    } catch (error) {
      console.error('Error starting edit:', error)
      setIsGenerating(false)
    }
  }

  const pollEditJobStatus = async (jobId: string) => {
    const poll = async () => {
      try {
        const response = await fetch(`/api/jobs/${jobId}`)
        const result = await response.json()
        
        if (result.success) {
          const job = result.data
          setGenerationProgress(job.progress)

          if (job.status === 'completed') {
            const editedImage = job.result?.editedImage
            if (editedImage) {
              setCurrentImage(editedImage)
              setEditResult(editedImage)
              addToHistory(editedImage, editPrompt)
            }
            setIsGenerating(false)
            setGenerationProgress(0)
            setEditPrompt('')
          } else if (job.status === 'failed') {
            console.error('Edit failed:', job.error)
            setIsGenerating(false)
            setGenerationProgress(0)
          } else {
            // 继续轮询
            setTimeout(poll, 1000)
          }
        }
      } catch (error) {
        console.error('Error polling edit job status:', error)
        setIsGenerating(false)
        setGenerationProgress(0)
      }
    }
    
    poll()
  }

  // 保存图片
  const saveImage = () => {
    const link = document.createElement('a')
    link.href = currentImage
    link.download = 'edited-image.png'
    link.click()
  }

  // 画布工具处理
  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (selectedTool === 'brush') {
      setIsDrawing(true)
      // 这里应该实现画笔绘制逻辑
    }
  }

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (isDrawing && selectedTool === 'brush') {
      // 这里应该实现画笔绘制逻辑
    }
  }

  const handleCanvasMouseUp = () => {
    setIsDrawing(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* 头部导航 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => router.back()}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              返回
            </Button>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent">
              图片编辑器
            </h1>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              onClick={undo}
              disabled={historyIndex <= 0}
              variant="outline"
              size="sm"
            >
              <Undo className="h-4 w-4" />
            </Button>
            <Button
              onClick={redo}
              disabled={historyIndex >= editHistory.length - 1}
              variant="outline"
              size="sm"
            >
              <Redo className="h-4 w-4" />
            </Button>
            <Button
              onClick={reset}
              variant="outline"
              size="sm"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button
              onClick={saveImage}
              className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600"
            >
              <Save className="h-4 w-4 mr-2" />
              保存
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* 左侧：工具面板 */}
          <Card className="lg:col-span-1 border-emerald-200 dark:border-emerald-800">
            <CardHeader>
              <CardTitle className="text-lg">编辑工具</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 工具选择 */}
              <div>
                <Label>选择工具</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {[
                    { id: 'move', icon: Move, label: '移动' },
                    { id: 'brush', icon: Paintbrush, label: '画笔' },
                    { id: 'rectangle', icon: Square, label: '矩形' },
                    { id: 'circle', icon: Circle, label: '圆形' },
                    { id: 'text', icon: Type, label: '文字' }
                  ].map((tool) => (
                    <Button
                      key={tool.id}
                      variant={selectedTool === tool.id ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedTool(tool.id as any)}
                      className="flex flex-col items-center gap-1 h-16"
                    >
                      <tool.icon className="h-4 w-4" />
                      <span className="text-xs">{tool.label}</span>
                    </Button>
                  ))}
                </div>
              </div>

              <Separator />

              {/* 画笔设置 */}
              {selectedTool === 'brush' && (
                <div className="space-y-3">
                  <div>
                    <Label>画笔大小: {brushSize}px</Label>
                    <Input
                      type="range"
                      min="1"
                      max="50"
                      value={brushSize}
                      onChange={(e) => setBrushSize(Number(e.target.value))}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label>画笔颜色</Label>
                    <Input
                      type="color"
                      value={brushColor}
                      onChange={(e) => setBrushColor(e.target.value)}
                      className="mt-2 h-10"
                    />
                  </div>
                </div>
              )}

              <Separator />

              {/* 缩放控制 */}
              <div className="space-y-2">
                <Label>缩放: {Math.round(zoom * 100)}%</Label>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleZoom(-0.1)}
                  >
                    <ZoomOut className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setZoom(1)}
                  >
                    100%
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleZoom(0.1)}
                  >
                    <ZoomIn className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 中间：画布区域 */}
          <Card className="lg:col-span-2 border-emerald-200 dark:border-emerald-800">
            <CardHeader>
              <CardTitle className="text-lg">画布</CardTitle>
            </CardHeader>
            <CardContent>
              {currentImage ? (
                <div className="relative overflow-hidden border rounded-lg bg-white">
                  <div
                    className="relative"
                    style={{
                      transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`,
                      transformOrigin: 'center center'
                    }}
                  >
                    <img
                      src={currentImage}
                      alt="Editing"
                      className="max-w-full h-auto"
                      style={{ display: 'block' }}
                    />
                    <canvas
                      ref={canvasRef}
                      className="absolute top-0 left-0 w-full h-full cursor-crosshair"
                      onMouseDown={handleCanvasMouseDown}
                      onMouseMove={handleCanvasMouseMove}
                      onMouseUp={handleCanvasMouseUp}
                      style={{ pointerEvents: selectedTool === 'move' ? 'none' : 'auto' }}
                    />
                  </div>
                </div>
              ) : (
                <div className="h-96 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <Eye className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-500">请选择要编辑的图片</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 右侧：编辑面板 */}
          <Card className="lg:col-span-1 border-emerald-200 dark:border-emerald-800">
            <CardHeader>
              <CardTitle className="text-lg">AI编辑</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 编辑类型 */}
              <div>
                <Label>编辑类型</Label>
                <Select value={editType} onValueChange={(value: any) => setEditType(value)}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">自然语言编辑</SelectItem>
                    <SelectItem value="mask">蒙版编辑</SelectItem>
                    <SelectItem value="style">风格转换</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* 编辑描述 */}
              <div>
                <Label>编辑描述</Label>
                <Textarea
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                  placeholder="描述你想要的编辑效果..."
                  className="mt-2 min-h-[100px]"
                />
              </div>

              {/* 预设提示 */}
              <div>
                <Label>快速提示</Label>
                <div className="grid grid-cols-1 gap-2 mt-2">
                  {[
                    '让角色微笑',
                    '改变背景颜色',
                    '添加阳光效果',
                    '改变服装颜色',
                    '调整光线'
                  ].map((prompt) => (
                    <Button
                      key={prompt}
                      variant="outline"
                      size="sm"
                      onClick={() => setEditPrompt(prompt)}
                      className="text-left justify-start"
                    >
                      {prompt}
                    </Button>
                  ))}
                </div>
              </div>

              {/* 应用编辑 */}
              <Button
                onClick={applyEdit}
                disabled={!editPrompt.trim() || isGenerating}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    编辑中... {generationProgress}%
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4 mr-2" />
                    应用编辑
                  </>
                )}
              </Button>

              {isGenerating && (
                <Progress value={generationProgress} className="w-full" />
              )}

              {/* 编辑历史 */}
              {editHistory.length > 0 && (
                <div>
                  <Label>编辑历史</Label>
                  <div className="space-y-2 mt-2 max-h-40 overflow-y-auto">
                    {editHistory.map((item, index) => (
                      <div
                        key={item.id}
                        className={`p-2 rounded border cursor-pointer transition-colors ${
                          index === historyIndex 
                            ? 'bg-emerald-100 border-emerald-300' 
                            : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                        }`}
                        onClick={() => {
                          setHistoryIndex(index)
                          setCurrentImage(item.image)
                        }}
                      >
                        <p className="text-sm font-medium">{item.description}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(item.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    ))}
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
