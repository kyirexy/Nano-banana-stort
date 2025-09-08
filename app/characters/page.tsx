"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { 
  Plus, 
  Search, 
  Image as ImageIcon, 
  Edit3, 
  Trash2, 
  Eye,
  Star,
  Calendar,
  Download,
  Wand2,
  Upload,
  Loader2,
  Check,
  X,
  Palette
} from 'lucide-react'

interface Character {
  id: string
  name: string
  description: string
  originalImage: string
  normalizedImages: string[]
  qualityScore: number
  createdAt: string
}

export default function CharactersPage() {
  const router = useRouter()
  const [characters, setCharacters] = useState<Character[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  
  // 新增状态
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [createMode, setCreateMode] = useState<'upload' | 'generate'>('upload')
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  
  // 上传状态
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const [characterName, setCharacterName] = useState('')
  const [characterDescription, setCharacterDescription] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  
  // AI生成状态
  const [characterPrompt, setCharacterPrompt] = useState('一只可爱的小兔子，毛茸茸的，大眼睛，粉色的鼻子')
  const [characterStyle, setCharacterStyle] = useState('photorealistic')
  
  // 角色模板
  const characterTemplates = [
    { name: '小兔子', prompt: '一只可爱的小兔子，毛茸茸的，大眼睛，粉色的鼻子' },
    { name: '小猫咪', prompt: '一只可爱的小橘猫，圆眼睛，毛茸茸的，很萌' },
    { name: '小狗狗', prompt: '一只可爱的小柴犬，圆眼睛，短腿，很友善' },
    { name: '小仓鼠', prompt: '一只可爱的小仓鼠，圆滚滚的，大眼睛，很活泼' },
    { name: '小鸭子', prompt: '一只可爱的小黄鸭，圆眼睛，黄色绒毛，很可爱' },
    { name: '小松鼠', prompt: '一只可爱的小松鼠，大尾巴，圆眼睛，很机灵' },
    { name: '小刺猬', prompt: '一只可爱的小刺猬，圆滚滚的，小眼睛，很萌' },
    { name: '小企鹅', prompt: '一只可爱的小企鹅，黑白相间，圆眼睛，很可爱' },
    { name: '小独角兽', prompt: '一只可爱的小独角兽，白色，金色角，很神奇' },
    { name: '小精灵', prompt: '一只可爱的小精灵，透明翅膀，大眼睛，很魔法' },
    { name: '小公主', prompt: '一个可爱的小公主，粉色裙子，长发，很美丽' },
    { name: '小宇航员', prompt: '一个可爱的小宇航员，白色宇航服，透明头盔，很勇敢' }
  ]
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)

  // 加载角色数据
  useEffect(() => {
    loadCharacters()
  }, [])

  const loadCharacters = () => {
    try {
      const stored = localStorage.getItem('characters')
      if (stored) {
        const characterList = JSON.parse(stored)
        // 为没有normalizedImages的角色添加默认值
        const normalizedCharacters = characterList.map((character: any) => ({
          ...character,
          normalizedImages: character.normalizedImages || []
        }))
        setCharacters(normalizedCharacters)
      }
    } catch (error) {
      console.error('Error loading characters:', error)
    } finally {
      setLoading(false)
    }
  }

  // 删除角色
  const deleteCharacter = (id: string) => {
    if (confirm('确定要删除这个角色吗？')) {
      const updated = characters.filter(char => char.id !== id)
      setCharacters(updated)
      localStorage.setItem('characters', JSON.stringify(updated))
    }
  }

  // 文件上传处理
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('请选择图片文件')
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('文件大小不能超过5MB')
        return
      }
      setUploadedFile(file)
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
      const name = file.name.split('.')[0]
      setCharacterName(name)
    }
  }

  // AI生成角色
  const generateCharacter = async () => {
    if (!characterPrompt.trim()) {
      alert('请输入角色描述')
      return
    }

    setIsGenerating(true)
    setGenerationProgress(0)

    try {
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
        setGenerationProgress(100)
        
        // 自动生成角色名称
        if (!characterName) {
          setCharacterName(character.name)
        }
        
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
    if (!characterName.trim()) {
      alert('请输入角色名称')
      return
    }

    if (!previewUrl) {
      alert('请先上传或生成角色图片')
      return
    }

    try {
      const characterData: Character = {
        id: `char-${Date.now()}`,
        name: characterName,
        description: characterDescription,
        originalImage: previewUrl,
        normalizedImages: [previewUrl], // 简化处理，使用原图作为规范化图片
        qualityScore: createMode === 'generate' ? 85 : 75, // AI生成的默认质量更高
        createdAt: new Date().toISOString(),
        generated: createMode === 'generate'
      }

      const updated = [...characters, characterData]
      setCharacters(updated)
      
      // 尝试保存到localStorage，如果失败则只保存到内存
      try {
        localStorage.setItem('characters', JSON.stringify(updated))
      } catch (error) {
        console.warn('LocalStorage quota exceeded, saving to memory only:', error)
        // 如果localStorage失败，我们仍然可以保存到内存中
        // 用户刷新页面后数据会丢失，但至少当前会话中可以使用
      }

      // 重置状态
      resetCreateModal()
      setShowCreateModal(false)
      
      alert('角色保存成功！')
      
    } catch (error) {
      console.error('Save error:', error)
      alert('保存失败，请重试')
    }
  }

  // 重置创建模态框
  const resetCreateModal = () => {
    setUploadedFile(null)
    setPreviewUrl('')
    setCharacterName('')
    setCharacterDescription('')
    setCharacterPrompt('一只可爱的小兔子，毛茸茸的，大眼睛，粉色的鼻子')
    setCharacterStyle('photorealistic')
    setIsUploading(false)
    setIsGenerating(false)
    setUploadProgress(0)
    setGenerationProgress(0)
  }

  // 编辑角色
  const editCharacter = (character: Character) => {
    setSelectedCharacter(character)
    setShowEditModal(true)
  }

  // 选择角色用于故事创作
  const selectCharacterForStory = (character: Character) => {
    // 这里可以跳转到故事创作页面，并传递角色信息
    router.push(`/create?character=${character.id}`)
  }

  // 过滤角色
  const filteredCharacters = characters.filter(char =>
    char.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    char.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // 格式化日期
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN')
  }

  // 获取质量评分颜色
  const getQualityColor = (score: number) => {
    if (score >= 80) return 'bg-green-500'
    if (score >= 60) return 'bg-yellow-500'
    return 'bg-red-500'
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* 头部 */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent">
              角色管理
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">
              管理你的角色库，确保故事中的角色一致性
            </p>
          </div>
          
          <div className="flex gap-2">
            <Button 
              variant="outline"
              onClick={() => {
                if (confirm('确定要清理所有角色数据吗？这将删除所有保存的角色。')) {
                  localStorage.removeItem('characters')
                  setCharacters([])
                  alert('角色数据已清理！')
                }
              }}
              className="text-red-600 border-red-200 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              清理存储
            </Button>
            <Button 
              onClick={() => {
                resetCreateModal()
                setShowCreateModal(true)
              }}
              className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600"
            >
              <Plus className="h-4 w-4 mr-2" />
              创建角色
            </Button>
          </div>
        </div>

        {/* 搜索栏 */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="搜索角色名称或描述..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* 角色统计 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="border-emerald-200 dark:border-emerald-800">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-emerald-100 dark:bg-emerald-900/20 rounded-lg">
                  <ImageIcon className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-emerald-600">{characters.length}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">总角色数</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-emerald-200 dark:border-emerald-800">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                  <Star className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-600">
                    {characters.filter(c => c.qualityScore >= 80).length}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">高质量角色</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-emerald-200 dark:border-emerald-800">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                  <Calendar className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-purple-600">
                    {characters.length > 0 ? Math.round(characters.reduce((acc, c) => acc + c.qualityScore, 0) / characters.length) : 0}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">平均质量分</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 角色列表 */}
        {filteredCharacters.length === 0 ? (
          <Card className="border-emerald-200 dark:border-emerald-800">
            <CardContent className="p-12 text-center">
              <ImageIcon className="h-16 w-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-300 mb-2">
                {searchTerm ? '没有找到匹配的角色' : '还没有角色'}
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                {searchTerm ? '尝试使用不同的关键词搜索' : '上传你的第一个角色开始创作'}
              </p>
              {!searchTerm && (
                <Link href="/character-upload">
                  <Button className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600">
                    <Plus className="h-4 w-4 mr-2" />
                    上传角色
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCharacters.map((character) => (
              <Card key={character.id} className="border-emerald-200 dark:border-emerald-800 hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{character.name}</CardTitle>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge 
                          variant="outline" 
                          className={`${getQualityColor(character.qualityScore)} text-white border-0`}
                        >
                          {character.qualityScore}分
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {formatDate(character.createdAt)}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteCharacter(character.id)}
                        className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* 角色图片 */}
                  <div className="relative">
                    <img
                      src={character.originalImage}
                      alt={character.name}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <div className="absolute top-2 right-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="h-6 w-6 p-0"
                        onClick={() => {
                          const newWindow = window.open()
                          if (newWindow) {
                            newWindow.document.write(`
                              <html>
                                <head><title>${character.name}</title></head>
                                <body style="margin:0; padding:20px; background:#f0f0f0;">
                                  <h2>${character.name}</h2>
                                  <img src="${character.originalImage}" style="max-width:100%; height:auto; border:1px solid #ccc;" />
                                  <p>质量评分: ${character.qualityScore}分</p>
                                  <p>创建时间: ${formatDate(character.createdAt)}</p>
                                </body>
                              </html>
                            `)
                          }
                        }}
                      >
                        <Eye className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  {/* 角色描述 */}
                  <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                    {character.description || '暂无描述'}
                  </p>

                  {/* 规范化图片预览 */}
                  {character.normalizedImages && character.normalizedImages.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-gray-500">规范化参考图</p>
                      <div className="flex gap-2">
                        {character.normalizedImages.slice(0, 2).map((image, index) => (
                          <img
                            key={index}
                            src={image}
                            alt={`Normalized ${index + 1}`}
                            className="w-12 h-12 object-cover rounded border"
                          />
                        ))}
                        {character.normalizedImages && character.normalizedImages.length > 2 && (
                          <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded border flex items-center justify-center">
                            <span className="text-xs text-gray-500">+{character.normalizedImages.length - 2}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* 操作按钮 */}
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => selectCharacterForStory(character)}
                    >
                      <Check className="h-3 w-3 mr-1" />
                      选择
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => editCharacter(character)}
                    >
                      <Edit3 className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const link = document.createElement('a')
                        link.href = character.originalImage
                        link.download = `${character.name}.png`
                        link.click()
                      }}
                    >
                      <Download className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* 创建角色模态框 */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto border-emerald-200 dark:border-emerald-800">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>创建新角色</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setShowCreateModal(false)
                      resetCreateModal()
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* 模式选择 */}
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={createMode === 'upload' ? 'default' : 'outline'}
                    onClick={() => setCreateMode('upload')}
                    className="flex-1"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    上传图片
                  </Button>
                  <Button
                    size="sm"
                    variant={createMode === 'generate' ? 'default' : 'outline'}
                    onClick={() => setCreateMode('generate')}
                    className="flex-1"
                  >
                    <Wand2 className="h-4 w-4 mr-2" />
                    AI生成
                  </Button>
                </div>

                {createMode === 'upload' ? (
                  /* 上传模式 */
                  <div className="space-y-4">
                    <div
                      className="border-2 border-dashed border-emerald-300 dark:border-emerald-700 rounded-lg p-8 text-center hover:border-emerald-400 dark:hover:border-emerald-600 transition-colors cursor-pointer"
                      onClick={() => document.getElementById('file-upload')?.click()}
                    >
                      <input
                        id="file-upload"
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
                            <p className="text-lg font-medium">点击上传图片</p>
                            <p className="text-sm text-gray-500">支持 JPG、PNG 格式，最大 5MB</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* AI生成模式 */
                  <div className="space-y-4">
                    <div>
                      <Label>角色模板</Label>
                      <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {characterTemplates.map((template, index) => (
                          <Button
                            key={index}
                            variant="outline"
                            size="sm"
                            onClick={() => setCharacterPrompt(template.prompt)}
                            className="text-xs h-auto p-2 flex flex-col items-center gap-1"
                          >
                            <span className="font-medium">{template.name}</span>
                            <span className="text-xs text-gray-500 truncate w-full">
                              {template.prompt.substring(0, 20)}...
                            </span>
                          </Button>
                        ))}
                      </div>
                    </div>
                    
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
                            <Palette className="h-4 w-4 text-blue-600" />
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
                          生成中... {generationProgress}%
                        </>
                      ) : (
                        <>
                          <Wand2 className="h-4 w-4 mr-2" />
                          AI生成角色
                        </>
                      )}
                    </Button>
                    
                    {isGenerating && (
                      <Progress value={generationProgress} className="w-full" />
                    )}
                    
                    {previewUrl && createMode === 'generate' && (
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

                <Separator />

                {/* 角色信息 */}
                <div className="space-y-4">
                  <div>
                    <Label>角色名称</Label>
                    <Input
                      value={characterName}
                      onChange={(e) => setCharacterName(e.target.value)}
                      placeholder="输入角色名称"
                      className="mt-2"
                    />
                  </div>
                  
                  <div>
                    <Label>角色描述</Label>
                    <Textarea
                      value={characterDescription}
                      onChange={(e) => setCharacterDescription(e.target.value)}
                      placeholder="描述角色的外观特征、性格等..."
                      className="mt-2"
                      rows={3}
                    />
                  </div>
                </div>

                {/* 保存按钮 */}
                <div className="flex gap-2">
                  <Button
                    onClick={saveCharacter}
                    disabled={!characterName.trim() || !previewUrl}
                    className="flex-1 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600"
                  >
                    <Check className="h-4 w-4 mr-2" />
                    保存角色
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowCreateModal(false)
                      resetCreateModal()
                    }}
                  >
                    取消
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* 编辑角色模态框 */}
        {showEditModal && selectedCharacter && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto border-emerald-200 dark:border-emerald-800">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>编辑角色</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowEditModal(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* 角色图片 */}
                <div className="text-center">
                  <img
                    src={selectedCharacter.originalImage}
                    alt={selectedCharacter.name}
                    className="mx-auto max-h-48 rounded-lg shadow-lg"
                  />
                  <p className="text-sm text-gray-500 mt-2">当前角色图片</p>
                </div>

                <Separator />

                {/* 编辑选项 */}
                <div className="space-y-4">
                  <h3 className="font-medium">编辑选项</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <Button
                      variant="outline"
                      onClick={() => {
                        router.push(`/image-editor?image=${encodeURIComponent(selectedCharacter.originalImage)}`)
                        setShowEditModal(false)
                      }}
                    >
                      <Palette className="h-4 w-4 mr-2" />
                      微调图片
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        const link = document.createElement('a')
                        link.href = selectedCharacter.originalImage
                        link.download = `${selectedCharacter.name}.png`
                        link.click()
                      }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      下载图片
                    </Button>
                  </div>
                </div>

                <Separator />

                {/* 角色信息编辑 */}
                <div className="space-y-4">
                  <h3 className="font-medium">角色信息</h3>
                  <div>
                    <Label>角色名称</Label>
                    <Input
                      value={selectedCharacter.name}
                      readOnly
                      className="mt-2"
                    />
                  </div>
                  
                  <div>
                    <Label>角色描述</Label>
                    <Textarea
                      value={selectedCharacter.description}
                      readOnly
                      className="mt-2"
                      rows={3}
                    />
                  </div>
                </div>

                {/* 关闭按钮 */}
                <Button
                  variant="outline"
                  onClick={() => setShowEditModal(false)}
                  className="w-full"
                >
                  关闭
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
