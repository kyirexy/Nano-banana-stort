"use client"

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BookOpen, ChevronLeft, Image as ImageIcon, Check, X, Star, Clock, Users, Palette, Globe, Wand2, Loader2 } from 'lucide-react'
import { storyTemplates, StoryTemplate, getCategories, getAgeGroups, CharacterRole } from '@/lib/story-templates'
import { createCharacterMapping, validateCharacterMapping, generateCharacterPrompt } from '@/lib/character-utils'

interface ProjectForm {
  title: string
  pages: number
  style: string
  language: string
  characterId?: string
  templateId?: string
  characterMapping?: any
}

interface Character {
  id: string
  name: string
  description: string
  originalImage: string
  qualityScore: number
}

export default function CreatePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [form, setForm] = useState<ProjectForm>({
    title: '',
    pages: 3,
    style: 'comic',
    language: 'zh'
  })
  const [characters, setCharacters] = useState<Character[]>([])
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<StoryTemplate | null>(null)
  const [selectedCharacters, setSelectedCharacters] = useState<{[roleId: string]: Character}>({})
  const [activeTab, setActiveTab] = useState('template')
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [filterAgeGroup, setFilterAgeGroup] = useState<string>('all')
  const [generatingCharacter, setGeneratingCharacter] = useState<string | null>(null)
  const [generatedCharacter, setGeneratedCharacter] = useState<{[roleId: string]: Character}>({})
  const [previewCharacter, setPreviewCharacter] = useState<{character: Character, roleId: string} | null>(null)
  const [showPromptModal, setShowPromptModal] = useState<{roleId: string, characterRole: CharacterRole} | null>(null)
  const [customPrompt, setCustomPrompt] = useState('')
  const [customStyle, setCustomStyle] = useState('comic')
  const [isCreating, setIsCreating] = useState(false)

  useEffect(() => {
    loadCharacters()
    
    // 检查URL参数中是否有预选的角色
    const characterId = searchParams.get('character')
    if (characterId) {
      // 稍后在loadCharacters完成后设置选中的角色
      setTimeout(() => {
        const character = characters.find(c => c.id === characterId)
        if (character) {
          setSelectedCharacter(character)
          setForm(prev => ({ ...prev, characterId: character.id }))
        }
      }, 100)
    }
  }, [searchParams])

  const loadCharacters = () => {
    try {
      const stored = localStorage.getItem('characters')
      if (stored) {
        const characterList = JSON.parse(stored)
        setCharacters(characterList)
        
        // 如果有URL参数指定角色，自动选择
        const characterId = searchParams.get('character')
        if (characterId) {
          const character = characterList.find((c: Character) => c.id === characterId)
          if (character) {
            setSelectedCharacter(character)
            setForm(prev => ({ ...prev, characterId: character.id }))
          }
        }
      }
    } catch (error) {
      console.error('Error loading characters:', error)
    }
  }

  const handleTemplateSelect = (template: StoryTemplate) => {
    setSelectedTemplate(template)
    setForm(prev => ({
      ...prev,
      title: template.name,
      pages: template.pages,
      style: template.style,
      language: template.language,
      templateId: template.id
    }))
  }

  // 显示提示词编辑模态框
  const showPromptEditor = (characterRole: CharacterRole) => {
    // 生成默认提示词
    const defaultPrompt = generateCharacterPrompt(characterRole, form.style)
    setCustomPrompt(defaultPrompt)
    setCustomStyle(form.style)
    setShowPromptModal({
      roleId: characterRole.id,
      characterRole
    })
  }

  // 生成角色
  const generateCharacter = async (characterRole: CharacterRole, customPrompt?: string, customStyle?: string, useFalAI: boolean = false) => {
    setGeneratingCharacter(characterRole.id)
    
    try {
      console.log('🚀 Starting character generation for:', characterRole.name, 'with', useFalAI ? 'fal.ai' : 'Gemini')
      
      // 获取 fal.ai API密钥
      const falAIKey = useFalAI ? localStorage.getItem('falAIKey') : null
      
      const response = await fetch('/api/characters/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          characterRole,
          style: customStyle || form.style,
          projectStyle: selectedTemplate?.style,
          customPrompt: customPrompt,
          useFalAI: useFalAI,
          falAIKey: falAIKey
        }),
      })

      console.log('📥 API response status:', response.status)
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error('API error:', errorText)
        throw new Error(`API请求失败: ${response.status}`)
      }

      const result = await response.json()
      console.log('📥 API result:', result)
      
      if (result.success) {
        const newCharacter = result.data.character
        const hasImage = result.data.hasImage
        console.log('✅ Character generated successfully:', newCharacter.name, 'Has image:', hasImage)
        
        // 更新角色列表
        setCharacters(prev => [...prev, newCharacter])
        
        // 保存到localStorage的角色库
        try {
          const existingCharacters = JSON.parse(localStorage.getItem('characters') || '[]')
          existingCharacters.push(newCharacter)
          localStorage.setItem('characters', JSON.stringify(existingCharacters))
          console.log('✅ Character saved to localStorage')
        } catch (error) {
          console.warn('Failed to save character to localStorage:', error)
        }
        
        // 保存生成的角色
        setGeneratedCharacter(prev => ({
          ...prev,
          [characterRole.id]: newCharacter
        }))
        
        // 显示预览
        setPreviewCharacter({
          character: newCharacter,
          roleId: characterRole.id
        })
        
        // 如果没有图片，显示提示
        if (!hasImage) {
          alert('角色创建成功！但由于Nano Banana服务未运行，暂时没有生成图片。请启动Nano Banana服务后重新生成图片。')
        }
      } else {
        console.error('Generation failed:', result.error)
        alert('生成角色失败：' + result.error)
      }
    } catch (error) {
      console.error('Error generating character:', error)
      if (error.message.includes('超时')) {
        alert('生成角色超时，请检查Nano Banana服务是否正在运行 (http://localhost:3001)')
      } else if (error.message.includes('fetch')) {
        alert('网络连接失败，请检查Nano Banana服务是否正在运行')
      } else {
        alert('生成角色失败：' + error.message)
      }
    } finally {
      setGeneratingCharacter(null)
    }
  }

  const handleSubmit = async () => {
    if (!form.title.trim()) return
    
    // 防止重复提交
    if (isCreating) {
      console.log('⚠️ Project creation already in progress, ignoring duplicate request')
      return
    }
    
    setIsCreating(true)
    console.log('🚀 Starting project creation...', {
      title: form.title,
      pages: form.pages,
      style: form.style,
      language: form.language,
      templateId: form.templateId,
      hasCharacterMapping: !!form.characterMapping
    })

    // 如果选择了模板，创建角色映射（不强制要求所有角色）
    if (selectedTemplate && selectedTemplate.requiredCharacters) {
      const characterMapping = createCharacterMapping(selectedTemplate, Object.values(selectedCharacters))
      form.characterMapping = characterMapping
      console.log('📝 Created character mapping:', characterMapping)
    }

    try {
      console.log('📡 Sending request to /api/projects...')
      const startTime = Date.now()
      
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: form.title,
          pages: form.pages,
          style: form.style,
          language: form.language,
          characterId: form.characterId,
          templateId: form.templateId,
          characterMapping: form.characterMapping
        }),
      })

      const endTime = Date.now()
      console.log(`⏱️ API request took ${endTime - startTime}ms`)

      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ API response error:', response.status, errorText)
        throw new Error(`API request failed: ${response.status} ${response.statusText}`)
      }

      const result = await response.json()
      console.log('📥 API response:', result)
      
      if (result.success) {
        console.log('✅ Project created successfully, redirecting to:', `/storyboard/${result.data.id}`)
        router.push(`/storyboard/${result.data.id}`)
      } else {
        console.error('❌ Project creation failed:', result.error)
        alert('创建项目失败：' + result.error)
      }
    } catch (error) {
      console.error('💥 Error creating project:', error)
      alert('创建项目失败，请重试: ' + (error instanceof Error ? error.message : 'Unknown error'))
    } finally {
      setIsCreating(false)
    }
  }

  // 过滤模板
  const filteredTemplates = storyTemplates.filter(template => {
    const categoryMatch = filterCategory === 'all' || template.category === filterCategory
    const ageGroupMatch = filterAgeGroup === 'all' || template.ageGroup === filterAgeGroup
    return categoryMatch && ageGroupMatch
  })

  const categories = getCategories()
  const ageGroups = getAgeGroups()

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-emerald-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="p-2 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-lg">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent">
              创建新故事
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                选择故事模板
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                选择一个模板开始你的故事创作之旅
              </p>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-8">
                <TabsTrigger value="template" className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  选择模板
                </TabsTrigger>
                <TabsTrigger value="custom" className="flex items-center gap-2">
                  <Palette className="h-4 w-4" />
                  自定义创建
                </TabsTrigger>
              </TabsList>

              {/* 模板选择 */}
              <TabsContent value="template" className="space-y-6">
                {/* 过滤器 */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">筛选模板</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>故事类型</Label>
                        <Select value={filterCategory} onValueChange={setFilterCategory}>
                          <SelectTrigger className="mt-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">全部类型</SelectItem>
                            {categories.map(category => (
                              <SelectItem key={category} value={category}>
                                {category === 'adventure' ? '冒险' :
                                 category === 'friendship' ? '友谊' :
                                 category === 'mystery' ? '悬疑' :
                                 category === 'fantasy' ? '奇幻' :
                                 category === 'educational' ? '教育' :
                                 category === 'comedy' ? '喜剧' : category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>适合年龄</Label>
                        <Select value={filterAgeGroup} onValueChange={setFilterAgeGroup}>
                          <SelectTrigger className="mt-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">全部年龄</SelectItem>
                            {ageGroups.map(ageGroup => (
                              <SelectItem key={ageGroup} value={ageGroup}>
                                {ageGroup === '3-6' ? '3-6岁' :
                                 ageGroup === '6-9' ? '6-9岁' :
                                 ageGroup === '9-12' ? '9-12岁' :
                                 ageGroup === 'all' ? '全年龄' : ageGroup}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* 模板列表 */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredTemplates.map((template) => (
                    <Card 
                      key={template.id} 
                      className={`cursor-pointer transition-all hover:shadow-lg ${
                        selectedTemplate?.id === template.id 
                          ? 'ring-2 ring-emerald-500 bg-emerald-50 dark:bg-emerald-950/20' 
                          : 'hover:border-emerald-300'
                      }`}
                      onClick={() => handleTemplateSelect(template)}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-lg mb-2">{template.name}</CardTitle>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                              {template.description}
                            </p>
                            <div className="flex flex-wrap gap-2 mb-3">
                              <Badge variant="outline" className="text-xs">
                                {template.pages}页
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {template.style === 'comic' ? '漫画' :
                                 template.style === 'watercolor' ? '水彩' :
                                 template.style === 'realistic' ? '写实' :
                                 template.style === 'flat' ? '扁平' : template.style}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {template.ageGroup === '3-6' ? '3-6岁' :
                                 template.ageGroup === '6-9' ? '6-9岁' :
                                 template.ageGroup === '9-12' ? '9-12岁' :
                                 template.ageGroup === 'all' ? '全年龄' : template.ageGroup}
                              </Badge>
                            </div>
                          </div>
                          {selectedTemplate?.id === template.id && (
                            <div className="p-1 bg-emerald-500 rounded-full">
                              <Check className="h-4 w-4 text-white" />
                            </div>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        {/* 场景预览 */}
                        <div className="space-y-2">
                          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">场景预览：</h4>
                          {template.scenes.slice(0, 3).map((scene) => (
                            <div key={scene.id} className="text-xs text-gray-600 dark:text-gray-400">
                              {scene.id}. {scene.title}
                            </div>
                          ))}
                          {template.scenes.length > 3 && (
                            <div className="text-xs text-gray-500">
                              ...还有{template.scenes.length - 3}个场景
                            </div>
                          )}
                        </div>
                        
                        {/* 模板信息 */}
                        <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {template.estimatedTime}
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {template.characterSuggestions.length}个角色建议
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* 选择角色 */}
                {selectedTemplate && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">选择角色（可选）</CardTitle>
                      <CardDescription>
                        为故事中的每个角色选择对应的角色，或者稍后在故事板中添加。角色选择是可选的，你可以跳过这一步直接创建项目。
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {selectedTemplate.requiredCharacters && selectedTemplate.requiredCharacters.length > 0 ? (
                        <div className="space-y-6">
                          {selectedTemplate.requiredCharacters.map((requiredChar) => (
                            <div key={requiredChar.id} className="border rounded-lg p-4">
                              <div className="mb-4">
                                <h4 className="font-medium text-gray-900 dark:text-white mb-1">
                                  {requiredChar.name}
                                </h4>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  {requiredChar.description}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                  <Badge variant="outline" className="text-xs">
                                    {requiredChar.gender === 'male' ? '男' : requiredChar.gender === 'female' ? '女' : '中性'}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    {requiredChar.age === 'child' ? '儿童' : requiredChar.age === 'adult' ? '成人' : '老人'}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    {requiredChar.personality}
                                  </Badge>
                                </div>
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                <div 
                                  className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                                    !selectedCharacters[requiredChar.id]
                                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20' 
                                      : 'border-gray-200 hover:border-emerald-300'
                                  }`}
                                  onClick={() => {
                                    setSelectedCharacters(prev => {
                                      const newSelected = { ...prev }
                                      delete newSelected[requiredChar.id]
                                      return newSelected
                                    })
                                  }}
                                >
                                  <div className="text-center">
                                    <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-lg mx-auto mb-2 flex items-center justify-center">
                                      <X className="h-6 w-6 text-gray-400" />
                                    </div>
                                    <p className="text-xs font-medium">稍后添加</p>
                                  </div>
                                </div>
                                
                                {/* 生成角色按钮 */}
                                <div 
                                  className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                                    generatingCharacter === requiredChar.id
                                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/20' 
                                      : 'border-blue-200 hover:border-blue-300'
                                  }`}
                                  onClick={() => showPromptEditor(requiredChar)}
                                >
                                  <div className="text-center">
                                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg mx-auto mb-2 flex items-center justify-center">
                                      {generatingCharacter === requiredChar.id ? (
                                        <Loader2 className="h-6 w-6 text-blue-600 animate-spin" />
                                      ) : (
                                        <Wand2 className="h-6 w-6 text-blue-600" />
                                      )}
                                    </div>
                                    <p className="text-xs font-medium">
                                      {generatingCharacter === requiredChar.id ? '生成中...' : 'AI生成'}
                                    </p>
                                    <p className="text-xs text-gray-500">智能生成角色</p>
                                  </div>
                                </div>
                                
                                {characters.map((character) => (
                                  <div 
                                    key={character.id}
                                    className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                                      selectedCharacters[requiredChar.id]?.id === character.id
                                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20' 
                                        : 'border-gray-200 hover:border-emerald-300'
                                    }`}
                                    onClick={() => {
                                      setSelectedCharacters(prev => ({
                                        ...prev,
                                        [requiredChar.id]: character
                                      }))
                                    }}
                                  >
                                    <div className="text-center">
                                      <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-lg mx-auto mb-2 flex items-center justify-center">
                                        {character.originalImage ? (
                                          <img 
                                            src={character.originalImage} 
                                            alt={character.name}
                                            className="w-full h-full object-cover rounded-lg"
                                          />
                                        ) : (
                                          <ImageIcon className="h-6 w-6 text-gray-400" />
                                        )}
                                      </div>
                                      <p className="text-xs font-medium">{character.name}</p>
                                      <p className="text-xs text-gray-500 truncate">{character.description}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                          <p className="text-gray-500 mb-4">这个模板不需要特定角色</p>
                        </div>
                      )}
                      
                      {characters.length === 0 && (
                        <div className="text-center py-8">
                          <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                          <p className="text-gray-500 mb-4">还没有创建角色</p>
                          <Link href="/characters">
                            <Button variant="outline">
                              创建角色
                            </Button>
                          </Link>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              {/* 自定义创建 */}
              <TabsContent value="custom" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">自定义故事设置</CardTitle>
                    <CardDescription>
                      手动设置故事的基本信息
                    </CardDescription>
            </CardHeader>
                  <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">故事标题</Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="输入你的故事标题"
                  className="mt-2"
                />
              </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>页数</Label>
                        <Select value={form.pages.toString()} onValueChange={(value) => setForm(prev => ({ ...prev, pages: parseInt(value) }))}>
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                            <SelectItem value="3">3页</SelectItem>
                            <SelectItem value="4">4页</SelectItem>
                            <SelectItem value="5">5页</SelectItem>
                            <SelectItem value="6">6页</SelectItem>
                            <SelectItem value="8">8页</SelectItem>
                            <SelectItem value="10">10页</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                        <Label>艺术风格</Label>
                        <Select value={form.style} onValueChange={(value) => setForm(prev => ({ ...prev, style: value }))}>
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="comic">漫画</SelectItem>
                      <SelectItem value="watercolor">水彩</SelectItem>
                      <SelectItem value="realistic">写实</SelectItem>
                      <SelectItem value="flat">扁平</SelectItem>
                    </SelectContent>
                  </Select>
              </div>

              <div>
                        <Label>语言</Label>
                        <Select value={form.language} onValueChange={(value) => setForm(prev => ({ ...prev, language: value }))}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="zh">中文</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                  </SelectContent>
                </Select>
              </div>
                            </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* 创建按钮 */}
            <div className="flex justify-center mt-8">
                          <Button
                onClick={handleSubmit}
                disabled={!form.title.trim() || isCreating}
                size="lg"
                className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white px-8 py-3"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    创建中...
                  </>
                ) : (
                  <>
                    <BookOpen className="h-5 w-5 mr-2" />
                    创建故事
                  </>
                )}
              </Button>
                        </div>
                        </div>
                  </div>
                </div>

      {/* 提示词编辑模态框 */}
      {showPromptModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-2">编辑角色生成提示词</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  为 <strong>{showPromptModal.characterRole.name}</strong> 自定义生成提示词
                </p>
              </div>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="character-style">艺术风格</Label>
                  <Select value={customStyle} onValueChange={setCustomStyle}>
                      <SelectTrigger>
                      <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                      <SelectItem value="comic">漫画风格</SelectItem>
                      <SelectItem value="watercolor">水彩画风格</SelectItem>
                      <SelectItem value="realistic">写实风格</SelectItem>
                      <SelectItem value="flat">扁平化设计</SelectItem>
                      <SelectItem value="photorealistic">超写实风格</SelectItem>
                      </SelectContent>
                    </Select>
                </div>
                
                <div>
                  <Label htmlFor="character-prompt">角色描述提示词</Label>
                  <Textarea
                    id="character-prompt"
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder="描述角色的外观、特征、服装等..."
                    rows={6}
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    提示：详细描述角色的外观特征，包括服装、表情、姿势等，这样AI能生成更准确的角色图片。
                  </p>
                </div>
                        </div>
              
              <div className="flex gap-3 justify-end">
                        <Button
                  variant="outline"
                          onClick={() => {
                    setShowPromptModal(null)
                    setCustomPrompt('')
                  }}
                >
                  取消
                </Button>
                <Button
                  onClick={() => {
                    generateCharacter(showPromptModal.characterRole, customPrompt, customStyle)
                    setShowPromptModal(null)
                  }}
                  disabled={!customPrompt.trim()}
                >
                  生成角色
                        </Button>
                      </div>
            </div>
                  </div>
                  </div>
                )}

      {/* 角色预览模态框 */}
      {previewCharacter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-4">角色生成成功！</h3>
              
              <div className="mb-4">
                <div className="w-32 h-32 bg-gray-100 dark:bg-gray-700 rounded-lg mx-auto mb-3 flex items-center justify-center">
                  {previewCharacter.character.originalImage ? (
                    <img 
                      src={previewCharacter.character.originalImage} 
                      alt={previewCharacter.character.name}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <ImageIcon className="h-16 w-16 text-gray-400" />
                  )}
                </div>
                <h4 className="font-medium text-gray-900 dark:text-white">
                  {previewCharacter.character.name}
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {previewCharacter.character.description}
                </p>
              </div>

              <div className="flex gap-3 justify-center">
                <Button
                  variant="outline"
                  onClick={() => {
                    setPreviewCharacter(null)
                  }}
                >
                  重新生成
                  </Button>
                <Button
                  onClick={() => {
                    // 应用角色
                    setSelectedCharacters(prev => ({
                      ...prev,
                      [previewCharacter.roleId]: previewCharacter.character
                    }))
                    setPreviewCharacter(null)
                  }}
                >
                  应用角色
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}