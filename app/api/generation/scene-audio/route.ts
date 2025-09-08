import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'

const DATA_DIR = path.join(process.cwd(), 'data')
const SCENES_FILE = path.join(DATA_DIR, 'scenes.json')

// 读取场景数据
async function readScenes() {
  try {
    const data = await fs.readFile(SCENES_FILE, 'utf-8')
    return JSON.parse(data)
  } catch {
    return []
  }
}

// 写入场景数据
async function writeScenes(scenes: any[]) {
  await fs.mkdir(DATA_DIR, { recursive: true })
  await fs.writeFile(SCENES_FILE, JSON.stringify(scenes, null, 2))
}

// POST /api/generation/scene-audio - 为场景生成语音
export async function POST(request: NextRequest) {
  try {
    const { sceneId, text, voice_id, apiKey, projectId } = await request.json()

    if (!sceneId) {
      return NextResponse.json({
        success: false,
        error: 'Scene ID is required'
      }, { status: 400 })
    }

    if (!text) {
      return NextResponse.json({
        success: false,
        error: 'Text is required'
      }, { status: 400 })
    }

    // 使用默认 API 密钥或用户提供的密钥
    const finalApiKey = apiKey || "sk_7cbd9a34d8e69da274cd3120ed66b489932f47aec7707d89"

    console.log('🎤 Scene audio generation request:', { 
      sceneId, 
      text: text.substring(0, 50) + '...', 
      voice_id: voice_id || 'default' 
    })

    // 调用 ElevenLabs API
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice_id || '21m00Tcm4TlvDq8ikWAM'}`, {
      method: 'POST',
      headers: {
        'xi-api-key': finalApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: text,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.5
        }
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('❌ ElevenLabs API error:', response.status, errorText)
      return NextResponse.json({
        success: false,
        error: `ElevenLabs API error: ${response.status} ${response.statusText}`
      }, { status: response.status })
    }

    const audioBuffer = await response.arrayBuffer()
    console.log('✅ ElevenLabs response:', { audioSize: audioBuffer.byteLength })

    // 将音频转换为base64
    const base64Audio = Buffer.from(audioBuffer).toString('base64')
    const audioUrl = `data:audio/mpeg;base64,${base64Audio}`

    // 更新场景数据，添加音频URL
    const scenes = await readScenes()
    const sceneIndex = scenes.findIndex(s => s.id === sceneId)
    
    if (sceneIndex !== -1) {
      scenes[sceneIndex].audioUrl = audioUrl
      scenes[sceneIndex].hasAudio = true
      scenes[sceneIndex].audioGeneratedAt = new Date().toISOString()
      await writeScenes(scenes)
      console.log('✅ Scene audio saved:', sceneId)
    }

    return NextResponse.json({
      success: true,
      data: {
        audioUrl,
        sceneId,
        text,
        voice_id: voice_id || '21m00Tcm4TlvDq8ikWAM',
        generatedAt: new Date().toISOString()
      }
    })
  } catch (error) {
    console.error('❌ Scene audio generation error:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to generate scene audio'
    }, { status: 500 })
  }
}
