// Debug script to check LM Studio endpoint issues
import { LMStudioProvider } from './dist/models/providers/lmstudioProvider.js';

console.log('🔍 Debugging LM Studio Endpoint Issues\n');

const lmStudio = new LMStudioProvider({
    baseUrl: 'http://localhost:1234/v1'
});

// Test 1: Check if server is available
console.log('📡 Test 1: Server Availability');
console.log('─'.repeat(50));
try {
    const status = await lmStudio.getServerStatus();
    console.log('✅ Server Status:', JSON.stringify(status, null, 2));
} catch (error) {
    console.log('❌ Server Status Error:', error.message);
}

// Test 2: List models endpoint
console.log('\n📋 Test 2: Models Endpoint');
console.log('─'.repeat(50));
try {
    const response = await fetch('http://localhost:1234/v1/models', {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    });
    
    console.log('Response Status:', response.status);
    console.log('Response Headers:', Object.fromEntries(response.headers.entries()));
    
    if (response.ok) {
        const data = await response.json();
        console.log('✅ Models Response:', JSON.stringify(data, null, 2));
    } else {
        const errorText = await response.text();
        console.log('❌ Models Error:', errorText);
    }
} catch (error) {
    console.log('❌ Models Fetch Error:', error.message);
}

// Test 3: Chat completions endpoint with minimal request
console.log('\n💬 Test 3: Chat Completions Endpoint');
console.log('─'.repeat(50));
try {
    // First get a model name
    const models = await lmStudio.listModels();
    const modelName = models.length > 0 ? models[0] : 'unknown-model';
    console.log(`Using model: ${modelName}`);
    
    const request = {
        model: modelName,
        messages: [
            { role: 'user', content: 'Hello, can you respond with just "Hi"?' }
        ],
        temperature: 0.7,
        max_tokens: 10,
        stream: false
    };
    
    console.log('Request Body:', JSON.stringify(request, null, 2));
    
    const response = await fetch('http://localhost:1234/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(request)
    });
    
    console.log('Response Status:', response.status);
    console.log('Response Headers:', Object.fromEntries(response.headers.entries()));
    
    if (response.ok) {
        const data = await response.json();
        console.log('✅ Chat Response:', JSON.stringify(data, null, 2));
    } else {
        const errorText = await response.text();
        console.log('❌ Chat Error:', errorText);
    }
} catch (error) {
    console.log('❌ Chat Fetch Error:', error.message);
}

// Test 4: Try with LMStudioProvider generateResponse method
console.log('\n🤖 Test 4: LMStudioProvider Method');
console.log('─'.repeat(50));
try {
    const response = await lmStudio.generateResponse('Hello, respond with just "Hi"', {
        maxTokens: 10,
        temperature: 0.7
    });
    console.log('✅ Provider Response:', JSON.stringify(response, null, 2));
} catch (error) {
    console.log('❌ Provider Error:', error.message);
    console.log('Stack trace:', error.stack);
}

console.log('\n🏁 Debug Complete');