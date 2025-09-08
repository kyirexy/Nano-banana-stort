import { NextRequest, NextResponse } from 'next/server'

// 默认 API 密钥（用户提供的新密钥）
const DEFAULT_API_KEY = "sk_7cbd9a34d8e69da274cd3120ed66b489932f47aec7707d89"

export async function POST(request: NextRequest) {
  try {
    const { text, voice_id, apiKey, model_id, voice_settings, outputFormat } = await request.json()

    // 使用用户提供的密钥或默认密钥
    const finalApiKey = apiKey || DEFAULT_API_KEY

    if (!text) {
      return NextResponse.json({
        success: false,
        error: 'Text is required'
      }, { status: 400 })
    }

    if (!voice_id) {
      return NextResponse.json({
        success: false,
        error: 'Voice ID is required'
      }, { status: 400 })
    }

    console.log('🎤 ElevenLabs generation request:', { 
      voice_id, 
      text: text.substring(0, 50) + '...',
      model_id: model_id || 'eleven_multilingual_v2',
      outputFormat: outputFormat || 'mp3_44100_128'
    })

    // 使用 ElevenLabs API v1 端点
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice_id}`, {
      method: 'POST',
      headers: {
        'xi-api-key': finalApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: text,
        model_id: model_id || 'eleven_multilingual_v2',
        voice_settings: voice_settings || {
          stability: 0.5,
          similarity_boost: 0.5,
          style: 0.0,
          use_speaker_boost: true
        }
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('❌ ElevenLabs API error:', response.status, errorText)
      return NextResponse.json({
        success: false,
        error: `ElevenLabs API error: ${response.status} ${response.statusText}`,
        details: errorText
      }, { status: response.status })
    }

    const audioBuffer = await response.arrayBuffer()
    console.log('✅ ElevenLabs response:', { audioSize: audioBuffer.byteLength })

    // 将音频转换为base64
    const base64Audio = Buffer.from(audioBuffer).toString('base64')
    const audioUrl = `data:audio/mpeg;base64,${base64Audio}`

    return NextResponse.json({
      success: true,
      data: {
        audioUrl,
        voice_id,
        text,
        model_id: model_id || 'eleven_multilingual_v2',
        generatedAt: new Date().toISOString(),
        audioSize: audioBuffer.byteLength
      }
    })
  } catch (error) {
    console.error('❌ ElevenLabs generation error:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to generate speech with ElevenLabs',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
