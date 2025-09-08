"use client"

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  Upload, 
  Image as ImageIcon, 
  Wand2, 
  Download, 
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Loader2,
  Eye,
  Edit3
} from 'lucide-react'

export default function CharacterUploadPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  // 状态管理
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const [characterName, setCharacterName] = useState('')
  const [characterDescription, setCharacterDescription] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [qualityScore, setQualityScore] = useState<number | null>(null)
  const [normalizedImages, setNormalizedImages] = useState<string[]>([])
  const [characterId, setCharacterId] = useState<string>('')
  const [generationMode, setGenerationMode] = useState<'upload' | 'generate'>('upload')
  const [characterPrompt, setCharacterPrompt] = useState('一只可爱的小兔子，毛茸茸的，大眼睛，粉色的鼻子')
  const [characterStyle, setCharacterStyle] = useState('photorealistic')
  const [isGenerating, setIsGenerating] = useState(false)

  // 文件上传处理
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // 验证文件类型
      if (!file.type.startsWith('image/')) {
        alert('请选择图片文件')
        return
      }
      
      // 验证文件大小 (5MB限制)
      if (file.size > 5 * 1024 * 1024) {
        alert('文件大小不能超过5MB')
        return
      }

      setUploadedFile(file)
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
      
      // 自动生成角色名称
      const name = file.name.split('.')[0]
      setCharacterName(name)
    }
  }

  // 拖拽上传
  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault()
    const file = event.dataTransfer.files[0]
    if (file) {
      const fakeEvent = {
        target: { files: [file] }
      } as React.ChangeEvent<HTMLInputElement>
      handleFileUpload(fakeEvent)
    }
  }

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault()
  }

  // 上传文件到服务器
  const uploadFile = async () => {
    if (!uploadedFile) return

    setIsUploading(true)
    setUploadProgress(0)

    try {
      const formData = new FormData()
      formData.append('file', uploadedFile)
      formData.append('type', 'character')

      const response = await fetch('/api/assets/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('上传失败')
      }

      const result = await response.json()
      setCharacterId(result.assetId)
      setUploadProgress(100)
      
      // 开始处理角色规范化
      await processCharacter(result.assetId)
      
    } catch (error) {
      console.error('Upload error:', error)
      alert('上传失败，请重试')
    } finally {
      setIsUploading(false)
    }
  }

  // 处理角色规范化
  const processCharacter = async (assetId: string) => {
    setIsProcessing(true)
    
    try {
      // 模拟角色规范化处理
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // 模拟质量评分
      const score = Math.floor(Math.random() * 40) + 60 // 60-100分
      setQualityScore(score)
      
      // 模拟生成规范化图片
      const mockImages = [
        'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjEwMCIgeT0iMTAwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiMzMzMiPk5vcm1hbGl6ZWQgSW1hZ2UgMTwvdGV4dD48L3N2Zz4=',
        'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjEwMCIgeT0iMTAwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiMzMzMiPk5vcm1hbGl6ZWQgSW1hZ2UgMjwvdGV4dD48L3N2Zz4='
      ]
      setNormalizedImages(mockImages)
      
    } catch (error) {
      console.error('Processing error:', error)
      alert('角色处理失败，请重试')
    } finally {
      setIsProcessing(false)
    }
  }

  // AI生成角色
  const generateCharacter = async () => {
    if (!characterPrompt.trim()) {
      alert('请输入角色描述')
      return
    }

    setIsGenerating(true)
    setUploadProgress(0)

    try {
      // 构建角色生成提示词
      const enhancedPrompt = generateCharacterPrompt(characterStyle, characterPrompt)
      
      const response = await fetch('/api/characters/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          characterRole: {
            id: 'temp-character',
            name: '生成的角色',
            description: characterPrompt,
            gender: 'neutral',
            age: 'child',
            personality: '可爱、友善',
            appearance: characterPrompt,
            placeholder: '{{生成的角色}}'
          },
          style: characterStyle,
          customPrompt: enhancedPrompt
        }),
      })

      const result = await response.json()
      
      if (result.success && result.data.hasImage) {
        const character = result.data.character
        setPreviewUrl(character.originalImage)
        setCharacterId(character.id)
        setUploadProgress(100)
        
        // 自动处理角色规范化
        await processCharacter(character.id)
        
      } else {
        throw new Error(result.error || '生成失败')
      }
      
    } catch (error) {
      console.error('Generation error:', error)
      alert('角色生成失败，请重试')
    } finally {
      setIsGenerating(false)
    }
  }

  // 生成角色提示词
  const generateCharacterPrompt = (style: string, prompt: string) => {
    const stylePrompts = {
      'photorealistic': `A photorealistic character portrait of ${prompt}. Professional studio lighting, high resolution, detailed features, clean background.`,
      'kawaii-sticker': `A kawaii style character sticker of ${prompt}. Cute and adorable design, vibrant colors, clean lines, transparent background.`,
      'commercial-product': `A high-quality product-style character image of ${prompt}. Professional photography, clean background, commercial quality.`,
      'minimalist-design': `A minimalist character design of ${prompt}. Simple, clean lines, subtle colors, lots of white space.`,
      'comic-panel': `A comic book style character of ${prompt}. Dynamic pose, bold lines, comic art style.`,
      'watercolor-art': `A watercolor artwork of ${prompt}. Soft brushstrokes, natural colors, artistic style.`,
      'oil-painting': `An oil painting of ${prompt}. Rich colors, classical painting style, artistic texture.`
    }
    return stylePrompts[style] || prompt
  }

  // 获取当前英文提示词
  const getCurrentEnglishPrompt = () => {
    if (!characterPrompt.trim()) return ''
    return generateCharacterPrompt(characterStyle, characterPrompt)
  }

  // 保存角色
  const saveCharacter = async () => {
    if (!characterId || !characterName) {
      alert('请完成角色信息填写')
      return
    }

    try {
      const characterData = {
        id: characterId,
        name: characterName,
        description: characterDescription,
        originalImage: previewUrl,
        normalizedImages: normalizedImages,
        qualityScore: qualityScore,
        createdAt: new Date().toISOString(),
        generated: generationMode === 'generate'
      }

      // 保存到localStorage
      const existingCharacters = JSON.parse(localStorage.getItem('characters') || '[]')
      existingCharacters.push(characterData)
      localStorage.setItem('characters', JSON.stringify(existingCharacters))

      alert('角色保存成功！')
      router.push('/characters')
      
    } catch (error) {
      console.error('Save error:', error)
      alert('保存失败，请重试')
    }
  }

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
          <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent">
            角色上传与规范化
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 左侧：上传/生成区域 */}
          <Card className="border-emerald-200 dark:border-emerald-800">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5 text-emerald-500" />
                  {generationMode === 'upload' ? '角色图片上传' : 'AI生成角色'}
                </CardTitle>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={generationMode === 'upload' ? 'default' : 'outline'}
                    onClick={() => setGenerationMode('upload')}
                  >
                    上传图片
                  </Button>
                  <Button
                    size="sm"
                    variant={generationMode === 'generate' ? 'default' : 'outline'}
                    onClick={() => setGenerationMode('generate')}
                  >
                    AI生成
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {generationMode === 'upload' ? (
                /* 文件上传区域 */
                <div
                  className="border-2 border-dashed border-emerald-300 dark:border-emerald-700 rounded-lg p-8 text-center hover:border-emerald-400 dark:hover:border-emerald-600 transition-colors cursor-pointer"
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  
                  {previewUrl ? (
                    <div className="space-y-4">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="mx-auto max-h-48 rounded-lg shadow-lg"
                      />
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        点击重新选择图片
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Upload className="h-12 w-12 mx-auto text-emerald-500" />
                      <div>
                        <p className="text-lg font-medium">拖拽图片到此处或点击上传</p>
                        <p className="text-sm text-gray-500">支持 JPG、PNG 格式，最大 5MB</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* AI生成区域 */
                <div className="space-y-4">
                  <div>
                    <Label>角色描述</Label>
                    <Textarea
                      value={characterPrompt}
                      onChange={(e) => setCharacterPrompt(e.target.value)}
                      placeholder="描述你想要的角色，例如：一只可爱的小兔子，毛茸茸的，大眼睛，粉色的鼻子"
                      className="mt-2 min-h-[100px]"
                    />
                    {characterPrompt.trim() && (
                      <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                        <div className="flex items-center gap-2 mb-2">
                          <Wand2 className="h-4 w-4 text-blue-600" />
                          <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
                            英文提示词 (Gemini将使用)
                          </span>
                        </div>
                        <p className="text-sm text-blue-700 dark:text-blue-300 leading-relaxed">
                          {getCurrentEnglishPrompt()}
                        </p>
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <Label>生成风格</Label>
                    <Select value={characterStyle || 'photorealistic'} onValueChange={setCharacterStyle}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="选择生成风格" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="photorealistic">写实风格</SelectItem>
                        <SelectItem value="kawaii-sticker">可爱贴纸</SelectItem>
                        <SelectItem value="commercial-product">商业产品</SelectItem>
                        <SelectItem value="minimalist-design">极简设计</SelectItem>
                        <SelectItem value="comic-panel">漫画风格</SelectItem>
                        <SelectItem value="watercolor-art">水彩艺术</SelectItem>
                        <SelectItem value="oil-painting">油画风格</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Button
                    onClick={generateCharacter}
                    disabled={isGenerating || !characterPrompt.trim()}
                    className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        生成中... {uploadProgress}%
                      </>
                    ) : (
                      <>
                        <Wand2 className="h-4 w-4 mr-2" />
                        AI生成角色
                      </>
                    )}
                  </Button>
                  
                  {isGenerating && (
                    <Progress value={uploadProgress} className="w-full" />
                  )}
                  
                  {previewUrl && generationMode === 'generate' && (
                    <div className="space-y-4">
                      <img
                        src={previewUrl}
                        alt="Generated Character"
                        className="mx-auto max-h-48 rounded-lg shadow-lg"
                      />
                      <p className="text-sm text-gray-600 dark:text-gray-300 text-center">
                        AI生成的角色图片
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* 角色信息 */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="character-name">角色名称</Label>
                  <Input
                    id="character-name"
                    value={characterName}
                    onChange={(e) => setCharacterName(e.target.value)}
                    placeholder="输入角色名称"
                    className="mt-2"
                  />
                </div>
                
                <div>
                  <Label htmlFor="character-description">角色描述</Label>
                  <Textarea
                    id="character-description"
                    value={characterDescription}
                    onChange={(e) => setCharacterDescription(e.target.value)}
                    placeholder="描述角色的外观特征、性格等..."
                    className="mt-2"
                    rows={3}
                  />
                </div>
              </div>

              {/* 上传/生成按钮 */}
              {generationMode === 'upload' && (
                <Button
                  onClick={uploadFile}
                  disabled={!uploadedFile || isUploading || isProcessing}
                  className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      上传中... {uploadProgress}%
                    </>
                  ) : isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      处理中...
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-4 w-4 mr-2" />
                      上传并处理角色
                    </>
                  )}
                </Button>
              )}

              {isUploading && (
                <Progress value={uploadProgress} className="w-full" />
              )}
            </CardContent>
          </Card>

          {/* 右侧：处理结果 */}
          <Card className="border-emerald-200 dark:border-emerald-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-emerald-500" />
                处理结果
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 质量评分 */}
              {qualityScore !== null && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">图片质量评分</span>
                    <Badge 
                      variant={qualityScore >= 80 ? "default" : qualityScore >= 60 ? "secondary" : "destructive"}
                      className="flex items-center gap-1"
                    >
                      {qualityScore >= 80 ? (
                        <CheckCircle className="h-3 w-3" />
                      ) : qualityScore >= 60 ? (
                        <AlertCircle className="h-3 w-3" />
                      ) : (
                        <AlertCircle className="h-3 w-3" />
                      )}
                      {qualityScore}分
                    </Badge>
                  </div>
                  <Progress value={qualityScore} className="w-full" />
                  <p className="text-xs text-gray-500">
                    {qualityScore >= 80 ? '优秀' : qualityScore >= 60 ? '良好' : '需要改进'}
                  </p>
                </div>
              )}

              {/* 规范化图片 */}
              {normalizedImages.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-medium">规范化参考图</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {normalizedImages.map((image, index) => (
                      <div key={index} className="space-y-2">
                        <img
                          src={image}
                          alt={`Normalized ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border"
                        />
                        <p className="text-xs text-center text-gray-500">
                          参考图 {index + 1}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 保存按钮 */}
              {characterId && qualityScore !== null && (
                <Button
                  onClick={saveCharacter}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  保存角色
                </Button>
              )}

              {/* 使用提示 */}
              <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg">
                <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                  使用提示
                </h4>
                <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                  <li>• 建议使用正面或半侧面照片</li>
                  <li>• 确保光线充足，避免阴影遮挡</li>
                  <li>• 图片分辨率建议 1024px 以上</li>
                  <li>• 角色特征要清晰可见</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
