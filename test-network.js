// 测试网络连接到 Google AI API
const https = require('https');

async function testConnection() {
  console.log('🔍 Testing network connection to Google AI API...');
  
  const apiKey = 'AIzaSyA9-MZuUerSdwqwTF3Vhp6zJgSjqAojfHk';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image-preview:generateContent?key=${apiKey}`;
  
  const requestBody = {
    contents: [{
      parts: [{
        text: "Create a simple test image of a red circle"
      }]
    }],
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 1024,
    }
  };

  try {
    console.log('📤 Making test request to:', url);
    console.log('📤 Request body:', JSON.stringify(requestBody, null, 2));
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: AbortSignal.timeout(30000)
    });

    console.log('📡 Response status:', response.status);
    console.log('📡 Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ API Error:', errorText);
      return;
    }

    const result = await response.json();
    console.log('✅ API Response received successfully!');
    console.log('📡 Response structure:', Object.keys(result));
    
    if (result.candidates && result.candidates[0] && result.candidates[0].content) {
      console.log('📡 Content parts:', result.candidates[0].content.parts?.length || 0);
    }

  } catch (error) {
    console.error('❌ Network/Request Error:', error.message);
    console.error('❌ Error type:', error.constructor.name);
    
    if (error.code) {
      console.error('❌ Error code:', error.code);
    }
  }
}

testConnection();
