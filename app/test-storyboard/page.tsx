"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BookOpen, Wand2 } from 'lucide-react'
import Link from 'next/link'

export default function TestStoryboardPage() {
  const [testProjectId, setTestProjectId] = useState<string>('')

  const createTestProject = async () => {
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: '测试故事',
          pages: 3,
          style: 'comic',
          language: 'zh'
        }),
      })

      const result = await response.json()
      
      if (result.success) {
        setTestProjectId(result.data.id)
        console.log('Test project created:', result.data)
      } else {
        console.error('Failed to create test project:', result.error)
      }
    } catch (error) {
      console.error('Error creating test project:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
      <Card className="w-full max-w-md border-emerald-200 dark:border-emerald-800">
        <CardHeader className="text-center bg-gradient-to-r from-emerald-50 to-cyan-50 dark:from-emerald-900/20 dark:to-cyan-900/20">
          <div className="p-3 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-lg w-fit mx-auto mb-4">
            <BookOpen className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="text-2xl">故事板编辑器测试</CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              测试故事板编辑器的功能
            </p>
            
            {!testProjectId ? (
              <Button
                onClick={createTestProject}
                className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600"
              >
                <Wand2 className="h-4 w-4 mr-2" />
                创建测试项目
              </Button>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-green-600 dark:text-green-400">
                  ✅ 测试项目已创建
                </p>
                <p className="text-xs text-gray-500">
                  项目ID: {testProjectId}
                </p>
                <Link href={`/storyboard/${testProjectId}`}>
                  <Button className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600">
                    打开故事板编辑器
                  </Button>
                </Link>
              </div>
            )}
          </div>
          
          <div className="pt-4 border-t">
            <Link href="/dashboard">
              <Button variant="outline" className="w-full">
                返回仪表板
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
