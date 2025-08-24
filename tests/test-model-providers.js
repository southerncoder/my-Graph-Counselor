/**
 * Test script for model provider integrations
 * Tests OpenAI, Ollama, LM Studio, vLLM, and auto-detection
 */

import { ModelManager, ModelProviderFactory } from './dist/models/index.js';

async function testModelProviders() {
  console.log('🧪 Testing Model Provider Integrations\n');
  
  // Test 1: Check all available providers
  console.log('📋 1. Checking available providers...');
  const providerStatuses = await ModelManager.checkAvailableProviders();
  
  console.log('\nProvider Status:');
  providerStatuses.forEach(status => {
    const icon = status.available ? '✅' : '❌';
    console.log(`${icon} ${status.provider.toUpperCase()}: ${status.available ? 'Available' : 'Not available'}`);
    if (status.models.length > 0) {
      console.log(`   Models: ${status.models.slice(0, 3).join(', ')}${status.models.length > 3 ? '...' : ''}`);
    }
    if (status.error) {
      console.log(`   Error: ${status.error}`);
    }
  });
  
  // Test 2: Auto-detection
  console.log('\n🔍 2. Testing auto-detection...');
  const autoDetected = await ModelManager.createWithAutoDetection();
  
  if (autoDetected) {
    const info = autoDetected.getProviderInfo();
    console.log(`✅ Auto-detected: ${info.provider} with model: ${info.model}`);
    if (info.endpoint) {
      console.log(`   Endpoint: ${info.endpoint}`);
    }
    
    // Test connection
    console.log('   Testing connection...');
    const testResult = await autoDetected.testConnection();
    
    if (testResult.success) {
      console.log('   ✅ Connection test passed');
      console.log(`   Response: "${testResult.response?.content?.substring(0, 100)}..."`);
      console.log(`   Tokens: ${testResult.response?.usage.totalTokens}`);
    } else {
      console.log(`   ❌ Connection test failed: ${testResult.error}`);
    }
  } else {
    console.log('❌ No providers auto-detected');
  }
  
  // Test 3: Environment variables
  console.log('\n🌍 3. Testing environment variables...');
  const envManager = ModelManager.createFromEnv();
  
  if (envManager) {
    const info = envManager.getProviderInfo();
    console.log(`✅ Created from env: ${info.provider} with model: ${info.model}`);
  } else {
    console.log('❌ Could not create from environment variables');
    console.log('   Set MODEL_PROVIDER, MODEL_NAME, and relevant API keys');
  }
  
  // Test 4: Test specific providers that are available
  console.log('\n🔬 4. Testing specific providers...');
  
  for (const status of providerStatuses) {
    if (!status.available || status.models.length === 0) continue;
    
    console.log(`\n   Testing ${status.provider.toUpperCase()}...`);
    
    try {
      let config = {
        provider: status.provider,
        model: status.models[0],
        temperature: 0.7,
        maxTokens: 100
      };
      
      // Add API key for OpenAI
      if (status.provider === 'openai') {
        config.apiKey = process.env.OPENAI_API_KEY;
        if (!config.apiKey) {
          console.log('   ⚠️  Skipping OpenAI test - no API key');
          continue;
        }
      }
      
      const manager = new ModelManager(config);
      const testResult = await manager.testConnection();
      
      if (testResult.success) {
        console.log(`   ✅ ${status.provider} test passed`);
        console.log(`   Model: ${status.models[0]}`);
        console.log(`   Response length: ${testResult.response?.content.length} chars`);
        console.log(`   Usage: ${testResult.response?.usage.totalTokens} tokens`);
      } else {
        console.log(`   ❌ ${status.provider} test failed: ${testResult.error}`);
      }
      
    } catch (error) {
      console.log(`   ❌ ${status.provider} error:`, error instanceof Error ? error.message : error);
    }
  }
  
  // Test 5: Model switching
  console.log('\n🔄 5. Testing model switching...');
  
  if (autoDetected) {
    const originalConfig = autoDetected.getConfig();
    console.log(`   Original: ${originalConfig.provider} - ${originalConfig.model}`);
    
    // Try to switch to mock provider
    autoDetected.updateConfig({
      provider: 'mock',
      model: 'mock-model'
    });
    
    const newConfig = autoDetected.getConfig();
    console.log(`   Switched to: ${newConfig.provider} - ${newConfig.model}`);
    
    const mockTest = await autoDetected.testConnection();
    if (mockTest.success) {
      console.log('   ✅ Mock provider working after switch');
    }
  }
  
  // Test 6: Error handling
  console.log('\n❌ 6. Testing error handling...');
  
  try {
    // Test invalid provider
    new ModelManager({
      provider: 'invalid',
      model: 'test'
    });
    console.log('   ❌ Should have thrown error for invalid provider');
  } catch (error) {
    console.log('   ✅ Correctly caught invalid provider error');
  }
  
  try {
    // Test invalid endpoint
    const invalidManager = new ModelManager({
      provider: 'ollama',
      model: 'test',
      baseUrl: 'http://invalid:99999'
    });
    
    const result = await invalidManager.testConnection();
    if (!result.success) {
      console.log('   ✅ Correctly handled invalid endpoint');
    }
  } catch (error) {
    console.log('   ✅ Correctly caught invalid endpoint error');
  }
  
  console.log('\n🎉 Model provider tests completed!');
}

// Run tests
testModelProviders().catch(error => {
  console.error('Test suite failed:', error);
  process.exit(1);
});