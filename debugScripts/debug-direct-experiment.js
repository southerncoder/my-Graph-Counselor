#!/usr/bin/env node

/**
 * Direct Test of Experiment Runner with Config
 * Bypass CLI and test ExperimentRunner directly with loaded config
 */

import { ConfigManager } from './dist/utils/configManager.js';

async function main() {
  console.log('🧪 Direct ExperimentRunner Test');
  console.log('═'.repeat(40));
  
  // Load config exactly like CLI should
  const configManager = new ConfigManager();
  console.log('\n📁 Loading configuration from debug-config.json');
  const config = configManager.loadFromFile('debug-config.json');
  
  console.log('\n📋 Loaded Configuration:');
  console.log('Dataset:', config.dataset);
  console.log('Model:', config.modelName);
  console.log('Provider:', config.modelProvider);
  console.log('DataPath:', config.dataPath);
  
  // Test what happens with ProviderChecker
  console.log('\n🔍 Testing ProviderChecker with loaded config:');
  
  try {
    const { ProviderChecker } = await import('./dist/utils/providerChecker.js');
    
    console.log(`Checking provider: ${config.modelProvider}`);
    const providerStatus = await ProviderChecker.getAvailableProvider([config.modelProvider]);
    console.log('Provider Status:', providerStatus);
    
  } catch (error) {
    console.error('Error testing ProviderChecker:', error);
  }
}

main().catch(console.error);