import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const apiKey = "sk_7cbd9a34d8e69da274cd3120ed66b489932f47aec7707d89"
    
    console.log('🔍 Testing ElevenLabs API key permissions...')
    
    // 测试 API 密钥权限
    const response = await fetch('https://api.elevenlabs.io/v1/user', {
      method: 'GET',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('❌ API key test failed:', response.status, errorText)
      return NextResponse.json({
        success: false,
        error: `API key test failed: ${response.status}`,
        details: errorText
      }, { status: response.status })
    }

    const userData = await response.json()
    console.log('✅ API key test successful:', userData)

    // 获取可用语音列表
    const voicesResponse = await fetch('https://api.elevenlabs.io/v1/voices', {
      method: 'GET',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
      },
    })

    let voicesData = null
    if (voicesResponse.ok) {
      voicesData = await voicesResponse.json()
      console.log('✅ Voices fetched:', voicesData.voices?.length || 0, 'voices')
    } else {
      console.log('⚠️ Could not fetch voices:', voicesResponse.status)
    }

    return NextResponse.json({
      success: true,
      data: {
        user: userData,
        voices: voicesData,
        apiKeyStatus: 'valid',
        permissions: {
          textToSpeech: true,
          voices: voicesResponse.ok
        }
      }
    })
  } catch (error) {
    console.error('❌ API key test error:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to test API key',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
