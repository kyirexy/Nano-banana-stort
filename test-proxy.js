// 测试代理连接
const { HttpsProxyAgent } = require('https-proxy-agent');

async function testProxy() {
  console.log('🔍 Testing proxy connection...');
  
  const proxyUrl = 'http://127.0.0.1:15715';
  const agent = new HttpsProxyAgent(proxyUrl);
  
  try {
    console.log('📤 Testing connection through proxy...');
    
    const response = await fetch('https://httpbin.org/ip', {
      agent: agent,
      signal: AbortSignal.timeout(10000)
    });
    
    if (response.ok) {
      const result = await response.json();
      console.log('✅ Proxy connection successful!');
      console.log('📡 Response:', result);
    } else {
      console.log('❌ Proxy connection failed:', response.status);
    }
  } catch (error) {
    console.error('❌ Proxy test error:', error.message);
  }
}

testProxy();
