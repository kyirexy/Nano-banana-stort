"use client"

import { useState, useRef } from 'react'
import Link from 'next/link'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { BookOpen, ChevronLeft, Upload, Camera } from 'lucide-react'

export default function CharacterPage() {
  const router = useRouter()
  const params = useParams()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [character, setCharacter] = useState<{
    file: File | null
    url: string | null
    quality: number | null
  }>({
    file: null,
    url: null,
    quality: null
  })

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      try {
        // 上传文件到服务器
        const formData = new FormData()
        formData.append('file', file)

        const response = await fetch('/api/assets/upload', {
          method: 'POST',
          body: formData,
        })

        const result = await response.json()
        
        if (result.success) {
          // 模拟质量分析
          const quality = Math.floor(Math.random() * 30) + 70 // 70-100
          setCharacter({
            file,
            url: result.data.url,
            quality
          })

          // 更新项目信息
          await fetch(`/api/projects/${params.id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              characterUrl: result.data.url
            }),
          })
        } else {
          console.error('Upload failed:', result.error)
          alert('上传失败，请重试')
        }
      } catch (error) {
        console.error('Upload error:', error)
        alert('上传失败，请重试')
      }
    }
  }

  const handleNext = () => {
    if (!character.file) return
    router.push(`/storyboard/${params.id}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-emerald-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/create">
              <Button variant="ghost" size="sm">
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="p-2 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-lg">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent">
              GeminiStory
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="pt-20">
        <div className="container mx-auto px-4 py-16">
          <Card className="max-w-3xl mx-auto shadow-xl border-emerald-200 dark:border-emerald-800">
            <CardHeader className="text-center bg-gradient-to-r from-emerald-50 to-cyan-50 dark:from-emerald-900/20 dark:to-cyan-900/20">
              <CardTitle className="text-2xl">角色上传</CardTitle>
              <CardDescription>上传主角参考图片，系统将自动分析并优化</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 p-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Upload Area */}
                <div>
                  <div className="border-2 border-dashed border-emerald-300 dark:border-emerald-700 rounded-lg p-8 text-center hover:border-emerald-400 dark:hover:border-emerald-600 transition-colors bg-gradient-to-br from-emerald-50/50 to-cyan-50/50 dark:from-emerald-900/10 dark:to-cyan-900/10">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="character-upload"
                    />
                    <label htmlFor="character-upload" className="cursor-pointer">
                      <Upload className="h-12 w-12 text-emerald-500 mx-auto mb-4" />
                      <p className="text-lg mb-2">拖拽或点击上传角色图片</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">JPG, PNG 最大 5MB</p>
                      <p className="text-xs text-gray-500 mt-2">建议：正面或半侧脸，光线充足，背景简洁</p>
                    </label>
                  </div>

                  {/* Upload Guidelines */}
                  <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">上传建议</h4>
                    <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                      <li>• 人物面部清晰可见</li>
                      <li>• 光线均匀，避免阴影遮挡</li>
                      <li>• 背景简洁，突出主角</li>
                      <li>• 分辨率建议 1024px 以上</li>
                    </ul>
                  </div>
                </div>

                {/* Preview and Analysis */}
                <div>
                  {character.url ? (
                    <div className="space-y-4">
                      <div className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
                        <img
                          src={character.url}
                          alt="Character preview"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Quality Analysis */}
                      {character.quality && (
                        <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">质量评分</span>
                            <Badge variant={character.quality > 80 ? "default" : "secondary"}>
                              {character.quality}/100
                            </Badge>
                          </div>
                          <Progress value={character.quality} className="mb-2" />
                          <p className="text-sm text-green-700 dark:text-green-300">
                            {character.quality > 80 ? "✓ 光线和清晰度良好" : "⚠ 建议调整光线或角度"}
                          </p>
                        </div>
                      )}

                      {/* Auto-generated thumbnails preview */}
                      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <h4 className="font-medium mb-3">自动生成参考图</h4>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center">
                            <span className="text-xs text-gray-500">正面视图</span>
                          </div>
                          <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center">
                            <span className="text-xs text-gray-500">侧面视图</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <Camera className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500">预览将在此显示</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <Link href="/create" className="flex-1">
                  <Button variant="outline" className="w-full">
                    返回
                  </Button>
                </Link>
                <Button
                  onClick={handleNext}
                  className="flex-1 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600"
                  disabled={!character.file}
                >
                  开始创作
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}