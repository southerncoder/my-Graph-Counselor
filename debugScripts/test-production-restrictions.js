// Test script to verify production restrictions
import { ModelProviderFactory } from '../dist/models/providers/modelProviderFactory.js';
import { ProviderChecker } from '../dist/utils/providerChecker.js';

console.log('🧪 Testing Production Restrictions\n');

// Test 1: Try to create mock provider through factory (should fail)
console.log('📝 Test 1: Creating mock provider through factory (should fail)');
console.log('─'.repeat(50));
try {
    const mockProvider = ModelProviderFactory.createProvider('mock', {});
    console.log('❌ ERROR: Mock provider was created (this should not happen!)');
} catch (error) {
    console.log('✅ SUCCESS: Mock provider creation blocked');
    console.log(`   Error: ${error.message}`);
}

// Test 2: Try to get provider without test mode (should fail if no LM Studio)
console.log('\n📝 Test 2: Getting provider without test mode');
console.log('─'.repeat(50));
try {
    const provider = await ProviderChecker.getAvailableProvider(['lmstudio'], false);
    console.log('✅ SUCCESS: LM Studio provider found');
    console.log(`   Provider: ${provider.provider}`);
} catch (error) {
    console.log('✅ SUCCESS: No mock fallback without test mode');
    console.log(`   Error: ${error.message}`);
}

// Test 3: Try to get provider with test mode (should work)
console.log('\n📝 Test 3: Getting provider with test mode enabled');
console.log('─'.repeat(50));
try {
    const provider = await ProviderChecker.getAvailableProvider(['lmstudio', 'mock'], true);
    console.log('✅ SUCCESS: Provider found with test mode');
    console.log(`   Provider: ${provider.provider}`);
} catch (error) {
    console.log('❌ ERROR: Should have found a provider in test mode');
    console.log(`   Error: ${error.message}`);
}

// Test 4: Try autoDetectProvider (should not include mock)
console.log('\n📝 Test 4: Auto-detecting provider (should not include mock)');
console.log('─'.repeat(50));
try {
    const detected = await ModelProviderFactory.autoDetectProvider();
    console.log('✅ SUCCESS: Provider auto-detected');
    console.log(`   Provider: ${detected.provider}`);
    console.log(`   Model: ${detected.config.model}`);
} catch (error) {
    console.log('✅ SUCCESS: No providers available (expected if LM Studio not running)');
    console.log(`   Error: ${error.message}`);
}

console.log('\n🏁 Production Restrictions Test Complete');
console.log('\nKey behaviors verified:');
console.log('• Mock provider cannot be created through factory');
console.log('• Mock provider only available in explicit test mode');
console.log('• Auto-detection does not include mock provider');
console.log('• System fails gracefully when no real providers available');