"use client"

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useLanguage } from '@/contexts/language-context'
import { TestTube, Image as ImageIcon, Volume2, Loader2, Download, Play } from 'lucide-react'

const texts = {
  zh: {
    title: "API 测试中心",
    subtitle: "测试各种 AI 服务的 API 接口",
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
    selectStyle: "选择风格",
    selectModel: "选择模型",
    selectVoice: "选择语音",
    selectSize: "选择尺寸",
    tokenUsage: "Token 使用",
    generationTime: "生成时间",
    error: "错误",
    success: "成功"
  },
  en: {
    title: "API Test Center",
    subtitle: "Test various AI service APIs",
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
    apiKeyDesc: "Please enter the corresponding API keys to test functionality. Keys are stored locally in the browser and will not be uploaded to the server.",
    getKey: "Get Key",
    enterPrompt: "Enter image description...",
    enterText: "Enter text to convert...",
    selectStyle: "Select Style",
    selectModel: "Select Model",
    selectVoice: "Select Voice",
    selectSize: "Select Size",
    tokenUsage: "Token Usage",
    generationTime: "Generation Time",
    error: "Error",
    success: "Success"
  }
} as const

export default function TestAPIPage() {
  const { language } = useLanguage()
  const t = texts[language]

  // API密钥配置
  const [geminiApiKey, setGeminiApiKey] = useState('')
  const [falApiKey, setFalApiKey] = useState('')
  const [elevenlabsApiKey, setElevenlabsApiKey] = useState('')

  // Gemini测试状态
  const [geminiPrompt, setGeminiPrompt] = useState('')
  const [geminiStyle, setGeminiStyle] = useState('comic')
  const [geminiResult, setGeminiResult] = useState('')
  const [geminiGenerating, setGeminiGenerating] = useState(false)

  // Fal.ai测试状态
  const [falPrompt, setFalPrompt] = useState('')
  const [falModel, setFalModel] = useState('fal-ai/flux/schnell')
  const [falResult, setFalResult] = useState('')
  const [falGenerating, setFalGenerating] = useState(false)

  // ElevenLabs测试状态
  const [elevenlabsText, setElevenlabsText] = useState('The first move is what sets everything in motion.')
  const [elevenlabsVoice, setElevenlabsVoice] = useState('JBFqnCBsd6RMkjVDRZzb') // 使用你提供的默认语音ID
  const [elevenlabsResult, setElevenlabsResult] = useState('')
  const [elevenlabsGenerating, setElevenlabsGenerating] = useState(false)
  const [elevenlabsModel, setElevenlabsModel] = useState('eleven_multilingual_v2')
  const [apiKeyStatus, setApiKeyStatus] = useState<'unknown' | 'testing' | 'valid' | 'invalid'>('unknown')

  // 从localStorage加载API密钥
  useEffect(() => {
    const savedGeminiKey = localStorage.getItem('geminiApiKey')
    const savedFalKey = localStorage.getItem('falApiKey')
    const savedElevenlabsKey = localStorage.getItem('elevenlabsApiKey')
    
    if (savedGeminiKey) setGeminiApiKey(savedGeminiKey)
    if (savedFalKey) setFalApiKey(savedFalKey)
    if (savedElevenlabsKey) setElevenlabsApiKey(savedElevenlabsKey)
    
    // 测试默认 ElevenLabs API 密钥
    testElevenLabsApiKey()
  }, [])

  // 测试 ElevenLabs API 密钥
  const testElevenLabsApiKey = async () => {
    setApiKeyStatus('testing')
    try {
      const response = await fetch('/api/test-elevenlabs-key')
      const result = await response.json()
      
      if (result.success) {
        setApiKeyStatus('valid')
        console.log('✅ ElevenLabs API key is valid:', result.data)
      } else {
        setApiKeyStatus('invalid')
        console.error('❌ ElevenLabs API key test failed:', result.error)
      }
    } catch (error) {
      setApiKeyStatus('invalid')
      console.error('❌ ElevenLabs API key test error:', error)
    }
  }

  // 保存API密钥到localStorage
  const saveApiKey = (key: string, value: string) => {
    localStorage.setItem(key, value)
  }

  const generateStylePrompt = (style: string, prompt: string, lang: string) => {
    const stylePrompts = {
      zh: {
        comic: `漫画风格，${prompt}`,
        realistic: `写实风格，${prompt}`,
        anime: `动漫风格，${prompt}`,
        watercolor: `水彩画风格，${prompt}`,
        oil: `油画风格，${prompt}`
      },
      en: {
        comic: `Comic style, ${prompt}`,
        realistic: `Realistic style, ${prompt}`,
        anime: `Anime style, ${prompt}`,
        watercolor: `Watercolor style, ${prompt}`,
        oil: `Oil painting style, ${prompt}`
      }
    }
    return stylePrompts[lang as keyof typeof stylePrompts]?.[style as keyof typeof stylePrompts.zh] || prompt
  }

  const testGeminiAPI = async () => {
    if (!geminiPrompt.trim()) return
    
    setGeminiGenerating(true)
    setGeminiResult('')
    
    try {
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
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      if (data.success && data.imageUrl) {
        setGeminiResult(data.imageUrl)
      } else {
        setGeminiResult(t.error + ': ' + (data.error || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error:', error)
      setGeminiResult(t.error + ': ' + (error instanceof Error ? error.message : 'Unknown error'))
    } finally {
      setGeminiGenerating(false)
    }
  }

  const testFalAPI = async () => {
    if (!falPrompt.trim() || !falApiKey.trim()) return
    
    setFalGenerating(true)
    setFalResult('')
    
    try {
      // 使用项目内部的API路由
      const response = await fetch('/api/generation/fal-ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: falPrompt,
          model: falModel,
          apiKey: falApiKey
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      if (data.success && data.data.imageUrl) {
        setFalResult(data.data.imageUrl)
      } else {
        setFalResult(t.error + ': ' + (data.error || 'No image generated'))
      }
    } catch (error) {
      console.error('Error:', error)
      setFalResult(t.error + ': ' + (error instanceof Error ? error.message : 'Unknown error'))
    } finally {
      setFalGenerating(false)
    }
  }

  const testElevenLabsAPI = async () => {
    if (!elevenlabsText.trim()) return
    
    setElevenlabsGenerating(true)
    setElevenlabsResult('')
    
    try {
      // 使用项目内部的API路由，使用默认API密钥
      const response = await fetch('/api/generation/elevenlabs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: elevenlabsText,
          voice_id: elevenlabsVoice,
          apiKey: elevenlabsApiKey || undefined, // 使用默认密钥
          model_id: elevenlabsModel,
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.5,
            style: 0.0,
            use_speaker_boost: true
          }
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`HTTP error! status: ${response.status} - ${errorData.error || errorData.details}`)
      }

      const data = await response.json()
      if (data.success && data.data.audioUrl) {
        setElevenlabsResult(data.data.audioUrl)
        console.log('✅ ElevenLabs audio generated:', {
          voice_id: data.data.voice_id,
          model: data.data.model_id,
          size: data.data.audioSize
        })
      } else {
        setElevenlabsResult(t.error + ': ' + (data.error || 'No audio generated'))
      }
    } catch (error) {
      console.error('Error:', error)
      setElevenlabsResult(t.error + ': ' + (error instanceof Error ? error.message : 'Unknown error'))
    } finally {
      setElevenlabsGenerating(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="p-4 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-2xl mr-6 shadow-2xl">
              <TestTube className="h-12 w-12 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent mb-2">
                {t.title}
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-300">
                {t.subtitle}
              </p>
            </div>
          </div>
          
          {/* 集成状态指示器 */}
          <div className="flex justify-center gap-4 mb-8">
            <div className="flex items-center gap-2 px-4 py-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm font-medium text-green-700 dark:text-green-300">Fal.ai 已集成</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm font-medium text-green-700 dark:text-green-300">ElevenLabs 已集成</span>
            </div>
          </div>
        </div>

        <Tabs defaultValue="gemini" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="gemini" className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4" />
              {t.geminiTest}
            </TabsTrigger>
            <TabsTrigger value="fal" className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4" />
              {t.falTest}
            </TabsTrigger>
            <TabsTrigger value="elevenlabs" className="flex items-center gap-2">
              <Volume2 className="h-4 w-4" />
              {t.elevenlabsTest}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="gemini" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5" />
                  {t.geminiTest}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>{t.style}</Label>
                    <Select value={geminiStyle} onValueChange={setGeminiStyle}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="comic">Comic</SelectItem>
                        <SelectItem value="realistic">Realistic</SelectItem>
                        <SelectItem value="anime">Anime</SelectItem>
                        <SelectItem value="watercolor">Watercolor</SelectItem>
                        <SelectItem value="oil">Oil Painting</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>{t.prompt}</Label>
                    <Input
                      placeholder={t.enterPrompt}
                      value={geminiPrompt}
                      onChange={(e) => setGeminiPrompt(e.target.value)}
                    />
                  </div>
                </div>
                
                <Button 
                  onClick={testGeminiAPI} 
                  disabled={geminiGenerating || !geminiPrompt.trim()}
                  className="w-full"
                >
                  {geminiGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {t.generating}
                    </>
                  ) : (
                    <>
                      <ImageIcon className="h-4 w-4 mr-2" />
                      {t.generate}
                    </>
                  )}
                </Button>

                {geminiResult && (
                  <div className="space-y-2">
                    <Label>{t.result}</Label>
                    {geminiResult.startsWith('data:') || geminiResult.startsWith('http') ? (
                      <div className="space-y-2">
                        <img 
                          src={geminiResult} 
                          alt="Generated" 
                          className="w-full max-w-md mx-auto rounded-lg border"
                        />
                        <Button 
                          onClick={() => window.open(geminiResult, '_blank')}
                          className="w-full"
                        >
                          <Download className="h-4 w-4 mr-2" />
                          {t.download}
                        </Button>
                      </div>
                    ) : (
                      <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                        <p className="text-red-600 dark:text-red-400">{geminiResult}</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="fal" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5" />
                  {t.falTest}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Fal.ai API Key</Label>
                  <Input
                    type="password"
                    placeholder="Enter your Fal.ai API key"
                    value={falApiKey}
                    onChange={(e) => {
                      setFalApiKey(e.target.value)
                      saveApiKey('falApiKey', e.target.value)
                    }}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    <a href="https://fal.ai/dashboard/keys" target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline">
                      {t.getKey}
                    </a>
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>{t.model}</Label>
                    <Select value={falModel} onValueChange={setFalModel}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fal-ai/flux/schnell">Flux Schnell</SelectItem>
                        <SelectItem value="fal-ai/flux/dev">Flux Dev</SelectItem>
                        <SelectItem value="fal-ai/flux/pro">Flux Pro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>{t.prompt}</Label>
                    <Input
                      placeholder={t.enterPrompt}
                      value={falPrompt}
                      onChange={(e) => setFalPrompt(e.target.value)}
                    />
                  </div>
                </div>
                
                <Button 
                  onClick={testFalAPI} 
                  disabled={falGenerating || !falPrompt.trim() || !falApiKey.trim()}
                  className="w-full"
                >
                  {falGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {t.generating}
                    </>
                  ) : (
                    <>
                      <ImageIcon className="h-4 w-4 mr-2" />
                      {t.generate}
                    </>
                  )}
                </Button>

                {falResult && (
                  <div className="space-y-2">
                    <Label>{t.result}</Label>
                    {falResult.startsWith('http') ? (
                      <div className="space-y-2">
                        <img 
                          src={falResult} 
                          alt="Generated" 
                          className="w-full max-w-md mx-auto rounded-lg border"
                        />
                        <Button 
                          onClick={() => window.open(falResult, '_blank')}
                          className="w-full"
                        >
                          <Download className="h-4 w-4 mr-2" />
                          {t.download}
                        </Button>
                      </div>
                    ) : (
                      <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                        <p className="text-red-600 dark:text-red-400">{falResult}</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="elevenlabs" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Volume2 className="h-5 w-5" />
                  {t.elevenlabsTest}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>ElevenLabs API Key (可选)</Label>
                  <Input
                    type="password"
                    placeholder="使用默认密钥或输入你的API密钥"
                    value={elevenlabsApiKey}
                    onChange={(e) => {
                      setElevenlabsApiKey(e.target.value)
                      saveApiKey('elevenlabsApiKey', e.target.value)
                    }}
                  />
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm text-gray-500">API密钥状态:</span>
                    {apiKeyStatus === 'testing' && (
                      <span className="text-sm text-yellow-600">🔄 测试中...</span>
                    )}
                    {apiKeyStatus === 'valid' && (
                      <span className="text-sm text-green-600">✅ 有效</span>
                    )}
                    {apiKeyStatus === 'invalid' && (
                      <span className="text-sm text-red-600">❌ 无效或权限不足</span>
                    )}
                    {apiKeyStatus === 'unknown' && (
                      <span className="text-sm text-gray-500">❓ 未知</span>
                    )}
                    <button 
                      onClick={testElevenLabsApiKey}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      重新测试
                    </button>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    <a href="https://elevenlabs.io/app/settings/api-keys" target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline">
                      {t.getKey}
                    </a>
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>语音模型</Label>
                    <Select value={elevenlabsModel} onValueChange={setElevenlabsModel}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="eleven_multilingual_v2">Multilingual v2 (推荐)</SelectItem>
                        <SelectItem value="eleven_monolingual_v1">Monolingual v1</SelectItem>
                        <SelectItem value="eleven_turbo_v2">Turbo v2 (快速)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>{t.voice}</Label>
                    <Select value={elevenlabsVoice} onValueChange={setElevenlabsVoice}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="JBFqnCBsd6RMkjVDRZzb">Default Voice (推荐)</SelectItem>
                        <SelectItem value="21m00Tcm4TlvDq8ikWAM">Rachel (女声)</SelectItem>
                        <SelectItem value="AZnzlk1XvdvUeBnXmlld">Domi (女声)</SelectItem>
                        <SelectItem value="EXAVITQu4vr4xnSDxMaL">Bella (女声)</SelectItem>
                        <SelectItem value="ErXwobaYiN019PkySvjV">Antoni (男声)</SelectItem>
                        <SelectItem value="MF3mGyEYCl7XYWbV9V6O">Elli (女声)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label>{t.text}</Label>
                  <Textarea
                    placeholder={t.enterText}
                    value={elevenlabsText}
                    onChange={(e) => setElevenlabsText(e.target.value)}
                    rows={3}
                  />
                </div>
                
                <Button 
                  onClick={testElevenLabsAPI} 
                  disabled={elevenlabsGenerating || !elevenlabsText.trim()}
                  className="w-full"
                >
                  {elevenlabsGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {t.generating}
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4 mr-2" />
                      {t.generate}
                    </>
                  )}
                </Button>

                {elevenlabsResult && (
                  <div className="space-y-2">
                    <Label>{t.result}</Label>
                    {elevenlabsResult.startsWith('blob:') ? (
                      <div className="space-y-2">
                        <audio controls className="w-full">
                          <source src={elevenlabsResult} type="audio/mpeg" />
                        </audio>
                        <Button 
                          onClick={() => {
                            const a = document.createElement('a')
                            a.href = elevenlabsResult
                            a.download = 'generated-audio.mp3'
                            a.click()
                          }}
                          className="w-full"
                        >
                          <Download className="h-4 w-4 mr-2" />
                          {t.download}
                        </Button>
                      </div>
                    ) : (
                      <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                        <p className="text-red-600 dark:text-red-400">{elevenlabsResult}</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
