#!/usr/bin/env node

/**
 * Debug Batch Config Test
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { writeFileSync, existsSync, mkdirSync, rmSync } from 'fs';
import { ModelProviderFactory } from '../dist/models/providers/modelProviderFactory.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

console.log('🔍 Debug: Checking provider detection...');

async function debugTest() {
    try {
        // Check provider detection
        const availableProviders = await ModelProviderFactory.checkAllProviders();
        
        console.log('📊 Available providers:');
        for (const provider of availableProviders) {
            console.log(`   ${provider.provider}: ${provider.available ? '✅' : '❌'}`);
            if (provider.available && provider.models.length > 0) {
                console.log(`      Models: ${provider.models.slice(0, 3).join(', ')}${provider.models.length > 3 ? '...' : ''}`);
            }
            if (provider.error) {
                console.log(`      Error: ${provider.error}`);
            }
        }
        
        // Find the first available provider
        const firstAvailable = availableProviders.find(p => p.available && p.models.length > 0);
        
        if (firstAvailable) {
            console.log(`\n🎯 Selected: ${firstAvailable.provider} with model: ${firstAvailable.models[0]}`);
            
            // Create a minimal batch config
            const batchConfig = {
                providers: [firstAvailable.provider],
                models: [firstAvailable.models[0]],
                datasets: ['amazon']
            };
            
            console.log('\n🔍 DEBUG - Batch config contents:');
            console.log('   providers:', batchConfig.providers);
            console.log('   models:', batchConfig.models);
            console.log('   datasets:', batchConfig.datasets);
            
        } else {
            console.log('\n❌ No available providers found');
        }
        
    } catch (error) {
        console.error('❌ Debug test failed:', error.message);
    }
}

debugTest().then(() => {
    console.log('\n✅ Debug test completed');
}).catch(error => {
    console.error('💥 Unhandled error:', error);
});