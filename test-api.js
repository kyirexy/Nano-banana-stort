// 测试 Gemini API 调用
import { HttpsProxyAgent } from 'https-proxy-agent';
import fetch from 'node-fetch';

// 设置代理环境变量
process.env.HTTP_PROXY = 'http://127.0.0.1:15715';
process.env.HTTPS_PROXY = 'http://127.0.0.1:15715';

// 创建代理代理
const proxyAgent = new HttpsProxyAgent('http://127.0.0.1:15715');

// API配置
const API_KEY = "AIzaSyA9-MZuUerSdwqwTF3Vhp6zJgSjqAojfHk";
const BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

// 使用REST API调用Gemini
async function callGeminiAPI(model, contents) {
  const response = await fetch(`${BASE_URL}/models/${model}:generateContent?key=${API_KEY}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: contents
    }),
    agent: proxyAgent
  });
  
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${response.statusText}`);
  }
  
  return await response.json();
}

// 测试函数
async function testGeminiAPI() {
  try {
    console.log('🚀 Testing Gemini API call...');
    
    const contents = [{
      parts: [{
        text: "Create a simple test image of a cute cat"
      }]
    }];

    const result = await callGeminiAPI("gemini-2.5-flash-image-preview", contents);
    
    console.log('✅ API call successful!');
    console.log('📡 Response structure:', {
      candidates: result.candidates?.length || 0,
      hasContent: !!result.candidates?.[0]?.content,
      partsCount: result.candidates?.[0]?.content?.parts?.length || 0
    });
    
    // 检查是否有图片数据
    const parts = result.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData) {
          console.log('🖼️ Found image data, mimeType:', part.inlineData.mimeType);
          console.log('📊 Image data size:', part.inlineData.data.length, 'characters');
        }
      }
    }
    
  } catch (error) {
    console.error('❌ API call failed:', error.message);
    
    if (error.message.includes('fetch failed')) {
      console.log('🌐 Network error detected - this is expected if proxy is not running');
    }
  }
}

// 运行测试
testGeminiAPI();
