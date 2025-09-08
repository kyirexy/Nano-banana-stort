"use client"

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useLanguage } from '@/contexts/language-context'
import { BookOpen, Sparkles, Play, Wand2, Folder, Zap, Palette, Volume2, TestTube, Image as ImageIcon, Mic, Download, Loader2, Share } from 'lucide-react'

const texts = {
  zh: {
    title: "nano-banana-story AI 绘本创作平台",
    subtitle: "用 AI 创造属于你的故事世界",
    createStory: "创建新故事",
    myProjects: "我的项目",
    demo: "观看演示",
    testAPI: "测试API",
    geminiTest: "Gemini 图片生成",
    falTest: "Fal.ai 图片生成", 
    elevenlabsTest: "ElevenLabs 语音生成",
    prompt: "提示词",
    generate: "生成",
    generating: "生成中...",
    result: "结果",
    download: "下载",
    play: "播放",
    style: "风格",
    model: "模型",
    voice: "语音",
    text: "文本",
    imageSize: "图片尺寸",
    apiKeyConfig: "API 密钥配置",
    apiKeyDesc: "请填入对应的API密钥以测试功能。密钥仅存储在浏览器本地，不会上传到服务器。",
    getKey: "获取地址",
    enterPrompt: "输入图片描述...",
    enterText: "输入要转换的文本...",
    enterPromptEn: "Enter image description...",
    enterTextEn: "Enter text to convert...",
    selectStyle: "选择风格",
    selectModel: "选择模型",
    selectVoice: "选择语音",
    selectSize: "选择尺寸",
    tokenUsage: "Token 使用",
    generationTime: "生成时间",
    fileSize: "文件大小",
    error: "错误",
    success: "成功"
  },
  en: {
    title: "nano-banana-story AI Storybook Platform",
    subtitle: "Create your story world with AI",
    createStory: "Create New Story",
    myProjects: "My Projects",
    demo: "Watch Demo",
    testAPI: "Test API",
    geminiTest: "Gemini Image Generation",
    falTest: "Fal.ai Image Generation",
    elevenlabsTest: "ElevenLabs Voice Generation",
    prompt: "Prompt",
    generate: "Generate",
    generating: "Generating...",
    result: "Result",
    download: "Download",
    play: "Play",
    style: "Style",
    model: "Model",
    voice: "Voice",
    text: "Text",
    imageSize: "Image Size",
    apiKeyConfig: "API Key Configuration",
    apiKeyDesc: "Please enter the corresponding API keys to test functionality. Keys are only stored locally in the browser and will not be uploaded to the server.",
    getKey: "Get Key",
    enterPrompt: "Enter image description...",
    enterText: "Enter text to convert...",
    enterPromptEn: "Enter image description...",
    enterTextEn: "Enter text to convert...",
    selectStyle: "Select Style",
    selectModel: "Select Model",
    selectVoice: "Select Voice",
    selectSize: "Select Size",
    tokenUsage: "Token Usage",
    generationTime: "Generation Time",
    fileSize: "File Size",
    error: "Error",
    success: "Success"
  }
} as const

export default function HomePage() {
  const { language, t: globalT } = useLanguage()
  const t = texts[language]

  // API测试状态
  const [activeTab, setActiveTab] = useState('main')
  
  // API密钥配置
  const [geminiApiKey, setGeminiApiKey] = useState('') // 现在通过Nano Banana服务器处理
  const [falApiKey, setFalApiKey] = useState('a26bd37f-14c9-4d1a-a0b6-d375e148af18:fa4d692630c2c5dbce5e82631b12fca7')
  const [elevenlabsApiKey, setElevenlabsApiKey] = useState('sk_6ca472d87800670d7cb8ac76ae373ef76a31584faa9155ba')
  
  // Gemini状态
  const [geminiPrompt, setGeminiPrompt] = useState('一只可爱的小兔子在阳光明媚的花园里玩耍，花朵盛开，使用微距镜头拍摄的写实特写肖像')
  const [geminiStyle, setGeminiStyle] = useState('photorealistic')
  const [geminiGenerating, setGeminiGenerating] = useState(false)
  const [geminiResult, setGeminiResult] = useState<any>(null)

  // Fal.ai状态
  const [falPrompt, setFalPrompt] = useState('A cute little rabbit playing in the garden')
  const [falModel, setFalModel] = useState('fal-ai/flux/schnell')
  const [falImageSize, setFalImageSize] = useState('square_hd')
  const [falGenerating, setFalGenerating] = useState(false)
  const [falResult, setFalResult] = useState<any>(null)

  // ElevenLabs状态
  const [elevenlabsText, setElevenlabsText] = useState('Hello, this is a test of ElevenLabs text-to-speech.')
  const [elevenlabsVoice, setElevenlabsVoice] = useState('JBFqnCBsd6RMkjVDRZzb')
  const [elevenlabsModel, setElevenlabsModel] = useState('eleven_multilingual_v2')
  const [elevenlabsGenerating, setElevenlabsGenerating] = useState(false)
  const [elevenlabsResult, setElevenlabsResult] = useState<any>(null)

  // 当语言切换时更新默认提示词
  useEffect(() => {
    if (language === 'en') {
      setGeminiPrompt('A photorealistic close-up portrait of a cute little rabbit playing in a beautiful garden with blooming flowers under bright sunlight, captured with a macro lens')
      setElevenlabsText('Hello, this is a test of ElevenLabs text-to-speech.')
    } else {
      setGeminiPrompt('一只可爱的小兔子在阳光明媚的花园里玩耍，花朵盛开，使用微距镜头拍摄的写实特写肖像')
      setElevenlabsText('你好，这是ElevenLabs语音合成的测试。')
    }
  }, [language])

  // 根据风格生成专业提示词
  const generateStylePrompt = (style: string, prompt: string, lang: string) => {
    const stylePrompts = {
      'photorealistic': {
        zh: `一张逼真的特写肖像照片，${prompt}。场景采用摄影棚灯光照明，营造出专业氛围。使用专业相机和镜头拍摄，强调细节和质感。图像应该是高清格式。`,
        en: `A photorealistic close-up portrait of ${prompt}. The scene is illuminated by professional studio lighting, creating a professional atmosphere. Captured with a professional camera and lens, emphasizing details and textures. The image should be in high resolution format.`
      },
      'kawaii-sticker': {
        zh: `一张可爱风格的贴纸，${prompt}，具有鲜明的色彩搭配。设计采用简洁的线条和柔和的阴影。背景必须是透明的。`,
        en: `A kawaii style sticker of ${prompt}, featuring vibrant color palette. The design should have clean lines and soft shading. The background must be transparent.`
      },
      'commercial-product': {
        zh: `一张高分辨率的摄影棚级商品照片，展示${prompt}。采用三点柔光箱设置，突出产品特点。相机角度为特写镜头，展示关键细节。超写实，焦点清晰。`,
        en: `A high-resolution, studio-lit product photograph of ${prompt}. The lighting is a three-point softbox setup to highlight product features. The camera angle is a close-up shot to showcase key details. Ultra-realistic, with sharp focus.`
      },
      'minimalist-design': {
        zh: `一幅极简主义构图，${prompt}位于画面的右下角。背景是广阔的空白画布，创造大量负空间。柔和、微妙的光线。`,
        en: `A minimalist composition featuring ${prompt} positioned in the bottom-right of the frame. The background is a vast, empty canvas, creating significant negative space. Soft, subtle lighting.`
      },
      'comic-panel': {
        zh: `一张采用漫画艺术风格的漫画单格画面。前景中，${prompt}。背景中，场景细节丰富。画面有对话气泡，文字为"对话内容"。光线营造出戏剧性氛围。`,
        en: `A single comic book panel in a comic art style. In the foreground, ${prompt}. In the background, rich scene details. The panel has a dialogue bubble with text "Dialogue content". The lighting creates a dramatic mood.`
      },
      'logo-design': {
        zh: `为${prompt}设计一个现代简约的徽标，文字清晰易读，位置合理。设计应该简洁现代，色彩搭配协调。`,
        en: `Create a modern, minimalist logo for ${prompt} with clear, legible text that is well-positioned. The design should be clean and modern, with a harmonious color scheme.`
      },
      'watercolor-art': {
        zh: `一幅水彩艺术作品，${prompt}。采用柔和的水彩技法，色彩渐变自然，笔触流畅。整体风格优雅，富有艺术感。`,
        en: `A watercolor artwork of ${prompt}. Using soft watercolor techniques with natural color gradients and smooth brushstrokes. Overall style is elegant and artistic.`
      },
      'oil-painting': {
        zh: `一幅油画作品，${prompt}。采用印象派风格，色彩丰富，笔触明显。光线和阴影处理专业，具有古典绘画的质感。`,
        en: `An oil painting of ${prompt}. In impressionist style with rich colors and visible brushstrokes. Professional handling of light and shadow with classical painting texture.`
      }
    }
    
    return stylePrompts[style]?.[lang] || prompt
  }

  // API测试函数
  const testGeminiAPI = async () => {
    console.log('testGeminiAPI called')
    
    if (!geminiPrompt.trim()) {
      console.log('No prompt provided')
      setGeminiResult({ success: false, error: '请先输入提示词' })
      return
    }

    console.log('Starting Nano Banana API call')
    setGeminiGenerating(true)
    setGeminiResult(null)
    
    try {
      const requestBody = {
        prompt: generateStylePrompt(geminiStyle, geminiPrompt, language),
        type: geminiStyle
      }
      
      console.log('Request body:', requestBody)
      console.log('Generated prompt:', generateStylePrompt(geminiStyle, geminiPrompt, language))
      
      const response = await fetch('http://localhost:3001/api/gemini-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: generateStylePrompt(geminiStyle, geminiPrompt, language),
          type: geminiStyle
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`API请求失败: ${response.status} - ${errorData.error?.message || '未知错误'}`)
      }

      const result = await response.json()
      console.log('Nano Banana API response:', result)
      console.log('Response status:', response.status)
      
      if (result.success && result.images && result.images.length > 0) {
        console.log('Success! Found', result.images.length, 'images')
        console.log('First image data:', result.images[0])
        console.log('Image mime type:', result.images[0].mime_type)
        console.log('Image data length:', result.images[0].data?.length)
        console.log('Image data preview:', result.images[0].data?.substring(0, 50))
        
        setGeminiResult({
          success: true,
          images: result.images,
          usage: result.usage
        })
      } else {
        console.log('Failed or no images:', result.error || 'Unknown error')
        setGeminiResult({ 
          success: false, 
          error: result.error || '图片生成失败' 
        })
      }
    } catch (error) {
      console.error('Gemini API test failed:', error)
      setGeminiResult({ success: false, error: 'API调用失败: ' + (error as Error).message })
    } finally {
      setGeminiGenerating(false)
    }
  }

  const testFalAPI = async () => {
    if (!falApiKey.trim()) {
      setFalResult({ success: false, error: '请先输入Fal.ai API密钥' })
      return
    }

    setFalGenerating(true)
    setFalResult(null)
    
    try {
      const response = await fetch(`https://fal.run/${falModel}`, {
        method: 'POST',
        headers: {
          'Authorization': `Key ${falApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: falPrompt,
          image_size: falImageSize,
          num_inference_steps: 4,
          num_images: 1
        }),
      })

      const result = await response.json()
      
      if (result.images && result.images.length > 0) {
        setFalResult({
          success: true,
          images: result.images.map((img: any) => ({
            url: img.url,
            width: img.width,
            height: img.height
          })),
          inference_time: result.timings?.inference || 0
        })
      } else {
        setFalResult({ success: false, error: '未生成图片，请检查提示词或API密钥' })
      }
    } catch (error) {
      console.error('Fal.ai API test failed:', error)
      setFalResult({ success: false, error: 'API调用失败: ' + (error as Error).message })
    } finally {
      setFalGenerating(false)
    }
  }

  const testElevenLabsAPI = async () => {
    if (!elevenlabsApiKey.trim()) {
      setElevenlabsResult({ success: false, error: '请先输入ElevenLabs API密钥' })
      return
    }

    setElevenlabsGenerating(true)
    setElevenlabsResult(null)
    
    try {
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${elevenlabsVoice}`, {
        method: 'POST',
        headers: {
          'xi-api-key': elevenlabsApiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: elevenlabsText,
          model_id: elevenlabsModel,
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.5
          }
        }),
      })

      if (response.ok) {
        const audioBlob = await response.blob()
        const audioUrl = URL.createObjectURL(audioBlob)
        setElevenlabsResult({
          success: true,
          audio_url: audioUrl,
          audio_size: audioBlob.size
        })
      } else {
        const errorData = await response.json()
        setElevenlabsResult({ success: false, error: errorData.detail?.message || 'API调用失败' })
      }
    } catch (error) {
      console.error('ElevenLabs API test failed:', error)
      setElevenlabsResult({ success: false, error: 'API调用失败: ' + (error as Error).message })
    } finally {
      setElevenlabsGenerating(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Main Content */}
      <div className="pt-8">
        <div className="container mx-auto px-4 py-16">
          {activeTab === 'main' ? (
            <div className="text-center mb-16">
            <div className="flex items-center justify-center mb-8">
              <div className="p-4 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-2xl mr-6 shadow-2xl">
                <BookOpen className="h-12 w-12 text-white" />
              </div>
              <div>
                <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-emerald-600 via-cyan-600 to-blue-600 bg-clip-text text-transparent mb-2">
                  {t.title}
                </h1>
                <p className="text-xl text-gray-600 dark:text-gray-300">{t.subtitle}</p>
              </div>
            </div>

            {/* Demo Video Section */}
            <div className="relative mx-auto mb-16 max-w-6xl">
              <Card className="overflow-hidden border-2 border-emerald-200 dark:border-emerald-800 shadow-2xl bg-gradient-to-br from-white to-emerald-50 dark:from-gray-800 dark:to-gray-900">
                <CardContent className="p-0">
                  <div className="aspect-video bg-gradient-to-br from-emerald-100 via-cyan-50 to-blue-100 dark:from-gray-700 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center relative overflow-hidden">
                    {/* Animated background elements */}
                    <div className="absolute inset-0 opacity-20">
                      <div className="absolute top-10 left-10 w-20 h-20 bg-emerald-400 rounded-full animate-pulse"></div>
                      <div className="absolute top-20 right-20 w-16 h-16 bg-cyan-400 rounded-full animate-bounce"></div>
                      <div className="absolute bottom-20 left-1/3 w-12 h-12 bg-blue-400 rounded-full animate-ping"></div>
                    </div>

                    <div className="text-center z-10">
                      <div className="relative mb-6">
                        <Sparkles className="h-20 w-20 text-emerald-500 mx-auto animate-pulse" />
                        <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-full blur-xl opacity-30 animate-pulse"></div>
                      </div>
                      <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">30秒演示动画</h3>
                      <p className="text-gray-600 dark:text-gray-300 mb-4">上传角色 → AI生成 → 导出作品</p>
                      <Button className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white font-medium">
                        <Play className="h-4 w-4 mr-2" />
                        {t.demo}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <Link href="/create">
                <Button
                  size="lg"
                  className="text-lg px-8 py-6 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 shadow-xl"
                >
                  <Wand2 className="mr-2 h-5 w-5" />
                  {t.createStory}
                </Button>
              </Link>
              <Link href="/my-projects">
                <Button
                  size="lg"
                  variant="outline"
                  className="text-lg px-8 py-6 border-2 border-emerald-300 hover:bg-emerald-50 dark:border-emerald-700 dark:hover:bg-emerald-900 bg-transparent"
                >
                  <Folder className="mr-2 h-5 w-5" />
                  {t.myProjects}
                </Button>
              </Link>
              <Link href="/characters">
                <Button
                  size="lg"
                  variant="outline"
                  className="text-lg px-8 py-6 border-2 border-blue-300 hover:bg-blue-50 dark:border-blue-700 dark:hover:bg-blue-900 bg-transparent"
                >
                  <ImageIcon className="mr-2 h-5 w-5" />
                  角色管理
                </Button>
              </Link>
            </div>

            {/* Feature Cards */}
            <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <Card className="border-emerald-200 dark:border-emerald-800 hover:shadow-lg transition-shadow">
                <CardContent className="p-6 text-center">
                  <Zap className="h-12 w-12 text-emerald-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">AI 智能生成</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">先进的 Gemini AI 技术，确保角色一致性</p>
                </CardContent>
              </Card>
              <Card className="border-cyan-200 dark:border-cyan-800 hover:shadow-lg transition-shadow">
                <CardContent className="p-6 text-center">
                  <Palette className="h-12 w-12 text-cyan-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">多样风格</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">漫画、水彩、写实等多种艺术风格</p>
                </CardContent>
              </Card>
              <Card className="border-blue-200 dark:border-blue-800 hover:shadow-lg transition-shadow">
                <CardContent className="p-6 text-center">
                  <Volume2 className="h-12 w-12 text-blue-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">配音合成</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">专业 TTS 技术，生成动态视频</p>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <div className="p-4 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-2xl w-fit mx-auto mb-4">
                <TestTube className="h-12 w-12 text-white" />
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent mb-2">
                Nano Banana API 测试
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                测试 Gemini、Fal.ai 和 ElevenLabs API 功能
              </p>
            </div>

            {/* API密钥配置区域 */}
            <Card className="mb-8 border-emerald-200 dark:border-emerald-800">
              <CardHeader>
                <CardTitle className="text-lg">{t.apiKeyConfig}</CardTitle>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {t.apiKeyDesc}
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="gemini-key">Gemini API Key</Label>
                    <Input
                      id="gemini-key"
                      type="password"
                      value={geminiApiKey}
                      onChange={(e) => setGeminiApiKey(e.target.value)}
                      placeholder="通过Nano Banana服务器自动处理"
                      className="mt-2"
                      disabled
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      ✅ 已通过Nano Banana服务器自动配置API密钥
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="fal-key">Fal.ai API Key</Label>
                    <Input
                      id="fal-key"
                      type="password"
                      value={falApiKey}
                      onChange={(e) => setFalApiKey(e.target.value)}
                      placeholder="a26bd37f-14c9-4d1a-a0b6-d375e148af18:fa4d692630c2c5dbce5e82631b12fca7"
                      className="mt-2"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {t.getKey}: <a href="https://fal.ai/" target="_blank" className="text-cyan-600 hover:underline">Fal.ai</a>
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="elevenlabs-key">ElevenLabs API Key</Label>
                    <Input
                      id="elevenlabs-key"
                      type="password"
                      value={elevenlabsApiKey}
                      onChange={(e) => setElevenlabsApiKey(e.target.value)}
                      placeholder="sk_6ca472d87800670d7cb8ac76ae373ef76a31584faa9155ba"
                      className="mt-2"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {t.getKey}: <a href="https://elevenlabs.io/" target="_blank" className="text-blue-600 hover:underline">ElevenLabs</a>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="gemini" className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-8">
                <TabsTrigger value="gemini" className="flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" />
                  {t.geminiTest}
                </TabsTrigger>
                <TabsTrigger value="fal" className="flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" />
                  {t.falTest}
                </TabsTrigger>
                <TabsTrigger value="elevenlabs" className="flex items-center gap-2">
                  <Mic className="h-4 w-4" />
                  {t.elevenlabsTest}
                </TabsTrigger>
              </TabsList>

              {/* Gemini API 测试 */}
              <TabsContent value="gemini">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* 左侧：控制面板 */}
                  <Card className="border-emerald-200 dark:border-emerald-800">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <ImageIcon className="h-5 w-5 text-emerald-500" />
                        Gemini 2.5 Flash 图片生成
                      </CardTitle>
                      <div className="text-sm text-gray-500">
                        当前风格: {geminiStyle} | 语言: {language}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="gemini-prompt">{t.prompt}</Label>
                      <Textarea
                        id="gemini-prompt"
                        value={geminiPrompt}
                        onChange={(e) => setGeminiPrompt(e.target.value)}
                        placeholder={language === 'zh' ? t.enterPrompt : t.enterPromptEn}
                        className="mt-2"
                        rows={3}
                      />
                      {/* 显示英文提示词 */}
                      <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                        <div className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-1">
                          {language === 'zh' ? '英文提示词 (English Prompt):' : 'English Prompt:'}
                        </div>
                        <div className="text-sm text-blue-700 dark:text-blue-300 font-mono">
                          {generateStylePrompt(geminiStyle, geminiPrompt, 'en')}
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <Label>{t.style}</Label>
                      <Select value={geminiStyle} onValueChange={setGeminiStyle}>
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="photorealistic">{language === 'zh' ? '写实摄影' : 'Photorealistic'}</SelectItem>
                          <SelectItem value="kawaii-sticker">{language === 'zh' ? '可爱贴纸' : 'Kawaii Sticker'}</SelectItem>
                          <SelectItem value="commercial-product">{language === 'zh' ? '商业产品' : 'Commercial Product'}</SelectItem>
                          <SelectItem value="minimalist-design">{language === 'zh' ? '极简设计' : 'Minimalist Design'}</SelectItem>
                          <SelectItem value="comic-panel">{language === 'zh' ? '漫画分格' : 'Comic Panel'}</SelectItem>
                          <SelectItem value="logo-design">{language === 'zh' ? '标志设计' : 'Logo Design'}</SelectItem>
                          <SelectItem value="watercolor-art">{language === 'zh' ? '水彩艺术' : 'Watercolor Art'}</SelectItem>
                          <SelectItem value="oil-painting">{language === 'zh' ? '油画风格' : 'Oil Painting'}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      {/* 测试base64数据按钮 */}
                      {geminiResult && geminiResult.success && geminiResult.images && geminiResult.images.length > 0 && (
                        <div className="space-y-2">
                          <Button
                            onClick={() => {
                              const image = geminiResult.images[0]
                              console.log('Testing base64 data:')
                              console.log('MIME type:', image.mime_type)
                              console.log('Data length:', image.data?.length)
                              console.log('Data starts with:', image.data?.substring(0, 20))
                              console.log('Data ends with:', image.data?.substring(image.data.length - 20))
                              
                              // 测试创建一个新的img元素
                              const testImg = new Image()
                              testImg.onload = () => console.log('Test image loaded successfully')
                              testImg.onerror = () => console.error('Test image failed to load')
                              testImg.src = `data:${image.mime_type};base64,${image.data}`
                            }}
                            variant="outline"
                            className="w-full"
                          >
                            测试图片数据 (Test Image Data)
                          </Button>
                          
                          <Button
                            onClick={() => {
                              const image = geminiResult.images[0]
                              // 在新窗口中打开图片
                              const newWindow = window.open()
                              if (newWindow) {
                                newWindow.document.write(`
                                  <html>
                                    <head><title>Generated Image</title></head>
                                    <body style="margin:0; padding:20px; background:#f0f0f0;">
                                      <h2>Generated Image</h2>
                                      <img src="data:${image.mime_type};base64,${image.data}" 
                                           style="max-width:100%; height:auto; border:1px solid #ccc;" />
                                      <p>MIME Type: ${image.mime_type}</p>
                                      <p>Data Length: ${image.data.length}</p>
                                    </body>
                                  </html>
                                `)
                              }
                            }}
                            variant="outline"
                            className="w-full"
                          >
                            在新窗口查看图片 (View in New Window)
                          </Button>
                          
                          {/* 测试图片显示 */}
                          <div className="w-full bg-white rounded-lg p-4 border-2 border-red-500">
                            <p className="text-sm text-gray-600 mb-2">测试图片显示:</p>
                            <img
                              src={`data:${geminiResult.images[0].mime_type};base64,${geminiResult.images[0].data}`}
                              alt="Test image"
                              className="w-full h-auto max-h-40 object-contain rounded-lg"
                              style={{ display: 'block', backgroundColor: 'white' }}
                            />
                          </div>
                        </div>
                      )}
                      
                      <Button
                        onClick={testGeminiAPI}
                        disabled={geminiGenerating}
                        className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600"
                      >
                      {geminiGenerating ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          {t.generating}
                        </>
                      ) : (
                        <>
                          <Wand2 className="h-4 w-4 mr-2" />
                          {t.generate}
                        </>
                      )}
                      </Button>
                    </div>

                    {geminiResult && (
                      <div className="mt-6">
                        <h3 className="font-semibold mb-4 text-lg">{t.result}</h3>
                        {geminiResult.success ? (
                          <div className="space-y-6">
                            {geminiResult.images?.map((image: any, index: number) => (
                              <div key={index} className="border-2 border-emerald-200 dark:border-emerald-800 rounded-xl p-6 bg-gradient-to-br from-emerald-50 to-cyan-50 dark:from-emerald-950/20 dark:to-cyan-950/20">
                                <div className="flex flex-col items-center space-y-4">
                                  <div className="w-full">
                                    <div className="bg-white rounded-xl p-4 border-2 border-gray-200">
                                      <img
                                        src={`data:${image.mime_type};base64,${image.data}`}
                                        alt={`Generated image ${index + 1}`}
                                        className="max-w-full max-h-96 w-auto h-auto rounded-xl shadow-lg"
                                        style={{ 
                                          display: 'block', 
                                          backgroundColor: 'white',
                                          minHeight: '200px',
                                          maxWidth: '100%'
                                        }}
                                        onLoad={(e) => {
                                          console.log('Left panel image loaded successfully')
                                          console.log('Image dimensions:', e.target.naturalWidth, 'x', e.target.naturalHeight)
                                        }}
                                      />
                                    </div>
                                    <div className="mt-2 flex gap-2 justify-center">
                                      <Button 
                                        size="sm" 
                                        variant="outline"
                                        onClick={() => {
                                          const link = document.createElement('a')
                                          link.href = `data:${image.mime_type};base64,${image.data}`
                                          link.download = `gemini-generated-${index + 1}.png`
                                          link.click()
                                        }}
                                      >
                                        <Download className="h-4 w-4 mr-2" />
                                        {t.download}
                                      </Button>
                                      <Button 
                                        size="sm" 
                                        variant="outline"
                                        onClick={() => {
                                          const newWindow = window.open()
                                          if (newWindow) {
                                            newWindow.document.write(`
                                              <html>
                                                <head><title>Generated Image</title></head>
                                                <body style="margin:0; padding:20px; background:#f0f0f0;">
                                                  <h2>Generated Image</h2>
                                                  <img src="data:${image.mime_type};base64,${image.data}" 
                                                       style="max-width:100%; height:auto; border:1px solid #ccc;" />
                                                  <p>MIME Type: ${image.mime_type}</p>
                                                  <p>Data Length: ${image.data.length}</p>
                                                </body>
                                              </html>
                                            `)
                                          }
                                        }}
                                      >
                                        <Share className="h-4 w-4 mr-2" />
                                        {language === 'zh' ? '分享' : 'Share'}
                                      </Button>
                                    </div>
                                  </div>
                                  <div className="text-center">
                                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 max-w-md">
                                      {image.description}
                                    </p>
                                    <div className="flex gap-2 justify-center">
                                      <Button size="sm" variant="outline" className="bg-white/50">
                                        <Download className="h-4 w-4 mr-2" />
                                        {t.download}
                                      </Button>
                                      <Button size="sm" variant="outline" className="bg-white/50">
                                        <Share className="h-4 w-4 mr-2" />
                                        {language === 'zh' ? '分享' : 'Share'}
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                            {geminiResult.usage && (
                              <div className="text-sm text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 p-3 rounded-lg">
                                <p><strong>{t.tokenUsage}:</strong> {geminiResult.usage.totalTokens}</p>
                                {geminiResult.usage.promptTokens && (
                                  <p><strong>{language === 'zh' ? '提示词Token' : 'Prompt Tokens'}:</strong> {geminiResult.usage.promptTokens}</p>
                                )}
                                {geminiResult.usage.candidatesTokens && (
                                  <p><strong>{language === 'zh' ? '生成Token' : 'Candidates Tokens'}:</strong> {geminiResult.usage.candidatesTokens}</p>
                                )}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
                            <p className="font-medium">{t.error}:</p>
                            <p>{geminiResult.error}</p>
                          </div>
                        )}
                      </div>
                    )}
                    </CardContent>
                  </Card>

                  {/* 右侧：图片预览区域 */}
                  <Card className="border-emerald-200 dark:border-emerald-800">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <ImageIcon className="h-5 w-5 text-emerald-500" />
                        {language === 'zh' ? '图片预览' : 'Image Preview'}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {geminiResult && geminiResult.success ? (
                        <div className="space-y-4">
                          {geminiResult.images?.map((image: any, index: number) => (
                            <div key={index} className="border-2 border-emerald-200 dark:border-emerald-800 rounded-xl p-4 bg-gradient-to-br from-emerald-50 to-cyan-50 dark:from-emerald-950/20 dark:to-cyan-950/20">
                              <div className="flex flex-col items-center space-y-3">
                                <div className="w-full">
                                  <div className="w-full bg-white rounded-lg p-4 border-2 border-gray-200">
                                    <img
                                      src={`data:${image.mime_type};base64,${image.data}`}
                                      alt={`Generated image ${index + 1}`}
                                      className="w-full h-auto max-h-80 object-contain rounded-lg shadow-lg"
                                      style={{ 
                                        display: 'block',
                                        backgroundColor: 'white',
                                        minHeight: '200px',
                                        maxWidth: '100%'
                                      }}
                                      onLoad={(e) => {
                                        console.log('Image loaded successfully')
                                        console.log('Image dimensions:', e.target.naturalWidth, 'x', e.target.naturalHeight)
                                        console.log('Image display size:', e.target.offsetWidth, 'x', e.target.offsetHeight)
                                        console.log('Image parent container:', e.target.parentElement)
                                      }}
                                      onError={(e) => {
                                        console.error('Image load error:', e)
                                        console.log('Image src length:', `data:${image.mime_type};base64,${image.data}`.length)
                                      }}
                                    />
                                  </div>
                                  <div className="mt-2 flex gap-2 justify-center">
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => {
                                        const link = document.createElement('a')
                                        link.href = `data:${image.mime_type};base64,${image.data}`
                                        link.download = `gemini-generated-${index + 1}.png`
                                        link.click()
                                      }}
                                    >
                                      <Download className="h-4 w-4 mr-2" />
                                      {t.download}
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => {
                                        const newWindow = window.open()
                                        if (newWindow) {
                                          newWindow.document.write(`
                                            <html>
                                              <head><title>Generated Image</title></head>
                                              <body style="margin:0; padding:20px; background:#f0f0f0;">
                                                <h2>Generated Image</h2>
                                                <img src="data:${image.mime_type};base64,${image.data}" 
                                                     style="max-width:100%; height:auto; border:1px solid #ccc;" />
                                                <p>MIME Type: ${image.mime_type}</p>
                                                <p>Data Length: ${image.data.length}</p>
                                              </body>
                                            </html>
                                          `)
                                        }
                                      }}
                                    >
                                      <Share className="h-4 w-4 mr-2" />
                                      {language === 'zh' ? '分享' : 'Share'}
                                    </Button>
                                  </div>
                                </div>
                                <div className="text-center w-full">
                                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                                    {image.description}
                                  </p>
                                  <div className="flex gap-2 justify-center">
                                    <Button size="sm" variant="outline" className="bg-white/50">
                                      <Download className="h-4 w-4 mr-2" />
                                      {t.download}
                                    </Button>
                                    <Button size="sm" variant="outline" className="bg-white/50">
                                      <Share className="h-4 w-4 mr-2" />
                                      {language === 'zh' ? '分享' : 'Share'}
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                          {geminiResult.usage && (
                            <div className="text-sm text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 p-3 rounded-lg">
                              <p><strong>{t.tokenUsage}:</strong> {geminiResult.usage.totalTokens}</p>
                              {geminiResult.usage.promptTokens && (
                                <p><strong>{language === 'zh' ? '提示词Token' : 'Prompt Tokens'}:</strong> {geminiResult.usage.promptTokens}</p>
                              )}
                              {geminiResult.usage.candidatesTokens && (
                                <p><strong>{language === 'zh' ? '生成Token' : 'Candidates Tokens'}:</strong> {geminiResult.usage.candidatesTokens}</p>
                              )}
                            </div>
                          )}
                        </div>
                      ) : geminiResult && !geminiResult.success ? (
                        <div className="text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
                          <p className="font-medium">{t.error}:</p>
                          <p>{geminiResult.error}</p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-500 dark:text-gray-400">
                          <ImageIcon className="h-16 w-16 mb-4 opacity-50" />
                          <p className="text-lg font-medium mb-2">
                            {language === 'zh' ? '等待生成图片...' : 'Waiting for image generation...'}
                          </p>
                          <p className="text-sm text-center">
                            {language === 'zh' 
                              ? '在左侧输入提示词并点击生成按钮开始创建图片' 
                              : 'Enter a prompt on the left and click generate to start creating images'
                            }
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Fal.ai API 测试 */}
              <TabsContent value="fal">
                <Card className="border-emerald-200 dark:border-emerald-800">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ImageIcon className="h-5 w-5 text-cyan-500" />
                      Fal.ai 快速图片生成
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="fal-prompt">{t.prompt}</Label>
                      <Textarea
                        id="fal-prompt"
                        value={falPrompt}
                        onChange={(e) => setFalPrompt(e.target.value)}
                        placeholder={language === 'zh' ? '输入英文图片描述...' : 'Enter English image description...'}
                        className="mt-2"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>{t.model}</Label>
                        <Select value={falModel} onValueChange={setFalModel}>
                          <SelectTrigger className="mt-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="fal-ai/flux/schnell">Flux Schnell</SelectItem>
                            <SelectItem value="fal-ai/flux/dev">Flux Dev</SelectItem>
                            <SelectItem value="fal-ai/stable-diffusion-v3-medium">SD v3 Medium</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label>{t.imageSize}</Label>
                        <Select value={falImageSize} onValueChange={setFalImageSize}>
                          <SelectTrigger className="mt-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="square_hd">1024x1024</SelectItem>
                            <SelectItem value="portrait_4_3">1024x768</SelectItem>
                            <SelectItem value="landscape_4_3">768x1024</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <Button
                      onClick={testFalAPI}
                      disabled={falGenerating || !falApiKey.trim()}
                      className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
                    >
                      {falGenerating ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          {t.generating}
                        </>
                      ) : (
                        <>
                          <Wand2 className="h-4 w-4 mr-2" />
                          {t.generate}
                        </>
                      )}
                    </Button>

                    {falResult && (
                      <div className="mt-6">
                        <h3 className="font-semibold mb-3">{t.result}</h3>
                        {falResult.success ? (
                          <div className="space-y-4">
                            {falResult.images?.map((image: any, index: number) => (
                              <div key={index} className="border rounded-lg p-4">
                                <img
                                  src={image.url}
                                  alt={`Generated image ${index + 1}`}
                                  className="max-w-full h-auto rounded-lg mb-2"
                                />
                                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                                  尺寸: {image.width}x{image.height}
                                </p>
                                <Button size="sm" variant="outline">
                                  <Download className="h-4 w-4 mr-2" />
                                  {t.download}
                                </Button>
                              </div>
                            ))}
                            {falResult.inference_time && (
                              <div className="text-sm text-gray-600 dark:text-gray-300">
                                <p>{t.generationTime}: {falResult.inference_time}秒</p>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-red-600 dark:text-red-400">
                            <p>{t.error}: {falResult.error}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* ElevenLabs API 测试 */}
              <TabsContent value="elevenlabs">
                <Card className="border-emerald-200 dark:border-emerald-800">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Mic className="h-5 w-5 text-blue-500" />
                      ElevenLabs 语音生成
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="elevenlabs-text">{t.text}</Label>
                      <Textarea
                        id="elevenlabs-text"
                        value={elevenlabsText}
                        onChange={(e) => setElevenlabsText(e.target.value)}
                        placeholder={language === 'zh' ? t.enterText : t.enterTextEn}
                        className="mt-2"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>{t.voice}</Label>
                        <Select value={elevenlabsVoice} onValueChange={setElevenlabsVoice}>
                          <SelectTrigger className="mt-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="JBFqnCBsd6RMkjVDRZzb">{language === 'zh' ? 'George (男声)' : 'George (Male)'}</SelectItem>
                            <SelectItem value="21m00Tcm4TlvDq8ikWAM">{language === 'zh' ? 'Rachel (女声)' : 'Rachel (Female)'}</SelectItem>
                            <SelectItem value="AZnzlk1XvdvUeBnXmlld">{language === 'zh' ? 'Domi (女声)' : 'Domi (Female)'}</SelectItem>
                            <SelectItem value="EXAVITQu4vr4xnSDxMaL">{language === 'zh' ? 'Bella (女声)' : 'Bella (Female)'}</SelectItem>
                            <SelectItem value="ErXwobaYiN019PkySvjV">{language === 'zh' ? 'Antoni (男声)' : 'Antoni (Male)'}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label>{t.model}</Label>
                        <Select value={elevenlabsModel} onValueChange={setElevenlabsModel}>
                          <SelectTrigger className="mt-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="eleven_multilingual_v2">Multilingual v2</SelectItem>
                            <SelectItem value="eleven_monolingual_v1">Monolingual v1</SelectItem>
                            <SelectItem value="eleven_turbo_v2">Turbo v2</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <Button
                      onClick={testElevenLabsAPI}
                      disabled={elevenlabsGenerating || !elevenlabsApiKey.trim()}
                      className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                    >
                      {elevenlabsGenerating ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          {t.generating}
                        </>
                      ) : (
                        <>
                          <Mic className="h-4 w-4 mr-2" />
                          {t.generate}
                        </>
                      )}
                    </Button>

                    {elevenlabsResult && (
                      <div className="mt-6">
                        <h3 className="font-semibold mb-3">{t.result}</h3>
                        {elevenlabsResult.success ? (
                          <div className="space-y-4">
                            <div className="border rounded-lg p-4">
                              <audio controls className="w-full mb-2">
                                <source src={elevenlabsResult.audio_url} type="audio/mpeg" />
                                您的浏览器不支持音频播放。
                              </audio>
                              <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                                {t.fileSize}: {elevenlabsResult.audio_size} bytes
                              </p>
                              <Button size="sm" variant="outline">
                                <Download className="h-4 w-4 mr-2" />
                                {t.download}
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="text-red-600 dark:text-red-400">
                            <p>{t.error}: {elevenlabsResult.error}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
        </div>
      </div>
    </div>
  )
}