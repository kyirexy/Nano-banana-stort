import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import { generateCharacterPrompt } from '@/lib/character-utils'
import { HttpsProxyAgent } from 'https-proxy-agent'
import fetch from 'node-fetch'

const DATA_DIR = path.join(process.cwd(), 'data')
const CHARACTERS_FILE = path.join(DATA_DIR, 'characters.json')

// 设置代理环境变量
process.env.HTTP_PROXY = 'http://127.0.0.1:15715'
process.env.HTTPS_PROXY = 'http://127.0.0.1:15715'

// 创建代理代理
const proxyAgent = new HttpsProxyAgent('http://127.0.0.1:15715')

// API配置
const API_KEY = "AIzaSyA9-MZuUerSdwqwTF3Vhp6zJgSjqAojfHk"
const BASE_URL = "https://generativelanguage.googleapis.com/v1beta"

// 读取角色数据
async function readCharacters() {
  try {
    await fs.access(CHARACTERS_FILE)
    const data = await fs.readFile(CHARACTERS_FILE, 'utf-8')
    return JSON.parse(data)
  } catch {
    return []
  }
}

// 写入角色数据
async function writeCharacters(characters: any[]) {
  await fs.mkdir(DATA_DIR, { recursive: true })
  await fs.writeFile(CHARACTERS_FILE, JSON.stringify(characters, null, 2))
}

// 使用REST API调用Gemini
async function callGeminiAPI(model: string, contents: any[]) {
  const response = await fetch(`${BASE_URL}/models/${model}:generateContent?key=${API_KEY}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: contents
    }),
    agent: proxyAgent as any
  })
  
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${response.statusText}`)
  }
  
  return await response.json()
}

// 生成角色图片
async function generateCharacterImage(prompt: string, style: string = 'comic') {
  try {
    console.log('🚀 Generating character image with prompt:', prompt)
    console.log('🎨 Style:', style)

    // 构建增强的提示词
    const enhancedPrompt = `Create a high-quality ${style} style character illustration. ${prompt}. The character should be suitable for a children's story, with clear and friendly appearance. Aspect ratio: 1:1 square. High-quality illustration (1024x1024). Ensure the character is well-defined and visually appealing.`

    console.log('🎨 Enhanced prompt:', enhancedPrompt)

    // 构建请求内容
    const contents = [
      {
        parts: [
          {
            text: enhancedPrompt
          }
        ]
      }
    ]

    // 使用REST API调用Gemini
    const response = await callGeminiAPI("gemini-2.5-flash-image-preview", contents)

    console.log('📡 Gemini API response received')
    console.log('📡 Response structure:', {
      candidates: response.candidates?.length || 0,
      hasContent: !!response.candidates?.[0]?.content,
      partsCount: response.candidates?.[0]?.content?.parts?.length || 0
    })
    
    // 检查是否有图片数据
    const parts = response.candidates?.[0]?.content?.parts
    if (parts) {
      const images: string[] = []
      
      for (const part of parts) {
        console.log('📡 Processing part:', {
          hasText: !!part.text,
          hasInlineData: !!part.inlineData,
          mimeType: part.inlineData?.mimeType
        })
        
        if (part.inlineData) {
          console.log('🖼️ Found image data, mimeType:', part.inlineData.mimeType)
          // 将base64图片数据转换为data URL
          const imageData = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`
          images.push(imageData)
        }
      }
      
      if (images.length > 0) {
        console.log(`✅ Generated ${images.length} images successfully`)
        return images[0] // 返回第一张图片
      }
    }
    
    console.log('❌ No image data found in Gemini response')
    return null
  } catch (error) {
    console.error('Error generating character image:', error)
    return null
  }
}

// 使用 fal.ai 生成角色图片
async function generateCharacterImageWithFalAI(prompt: string, apiKey: string, style: string): Promise<string | null> {
  try {
    console.log('🎨 Generating character with fal.ai:', { prompt: prompt.substring(0, 50) + '...', style })
    
    const response = await fetch('https://fal.run/fal-ai/flux/schnell', {
      method: 'POST',
      headers: {
        'Authorization': `Key ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: `${style} style character, ${prompt}`,
        image_size: 'square_hd',
        num_inference_steps: 4,
        enable_safety_checker: true
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('❌ Fal.ai API error:', response.status, errorText)
      return null
    }

    const data = await response.json()
    console.log('✅ Fal.ai response:', { hasImages: !!data.images, imageCount: data.images?.length })

    if (data.images && data.images.length > 0) {
      // 将 fal.ai 的图片URL转换为base64 data URL
      const imageUrl = data.images[0].url
      const imageResponse = await fetch(imageUrl)
      const imageBuffer = await imageResponse.arrayBuffer()
      const base64Image = Buffer.from(imageBuffer).toString('base64')
      return `data:image/png;base64,${base64Image}`
    }
    
    return null
  } catch (error) {
    console.error('Error generating character with fal.ai:', error)
    return null
  }
}

// POST /api/characters/generate - 生成角色
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { characterRole, style, projectStyle, customPrompt, useFalAI, falAIKey } = body

    if (!characterRole) {
      return NextResponse.json({
        success: false,
        error: '角色信息不能为空'
      }, { status: 400 })
    }

    console.log('🎭 Character generation request:', { 
      characterRole: characterRole.name, 
      style, 
      projectStyle, 
      useFalAI,
      hasFalAIKey: !!falAIKey 
    })

    // 使用自定义提示词或生成默认提示词
    const imagePrompt = customPrompt || generateCharacterPrompt(characterRole, projectStyle || style || 'comic')
    
    let imageData = null
    let generatedWith = 'gemini'

    // 选择生成服务
    if (useFalAI && falAIKey) {
      console.log('🎨 Using fal.ai for character generation')
      imageData = await generateCharacterImageWithFalAI(imagePrompt, falAIKey, projectStyle || style || 'comic')
      generatedWith = 'fal-ai'
    } else {
      console.log('🤖 Using Gemini for character generation')
      imageData = await generateCharacterImage(imagePrompt, projectStyle || style || 'comic')
    }
    
    // 生成角色ID
    const characterId = `character-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    
    // 创建角色对象
    const newCharacter = {
      id: characterId,
      name: characterRole.name,
      description: characterRole.description,
      originalImage: imageData || null,
      normalizedImages: imageData ? [imageData] : [],
      qualityScore: useFalAI ? 95 : 85, // fal.ai 质量更高
      createdAt: new Date().toISOString(),
      userId: 'anonymous',
      generatedWith: generatedWith
    }

    // 保存到角色库
    const characters = await readCharacters()
    characters.push(newCharacter)
    await writeCharacters(characters)

    console.log('✅ Character created:', newCharacter.id, 'with', generatedWith)

    return NextResponse.json({
      success: true,
      data: {
        character: newCharacter,
        imagePrompt: imagePrompt,
        hasImage: !!imageData,
        generatedWith: generatedWith
      }
    })

  } catch (error) {
    console.error('Error generating character:', error)
    return NextResponse.json({
      success: false,
      error: '生成角色失败，请重试'
    }, { status: 500 })
  }
}
