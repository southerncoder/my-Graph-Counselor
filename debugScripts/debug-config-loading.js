#!/usr/bin/env node

/**
 * Debug Config Loading
 * Test to see what's happening with config loading in the CLI
 */

import { ConfigManager } from './dist/utils/configManager.js';

async function main() {
  console.log('🔍 Debug Config Loading Test');
  console.log('═'.repeat(40));
  
  const configManager = new ConfigManager();
  
  console.log('\n📋 Default Config:');
  const defaultConfig = configManager.getConfig();
  console.log('Dataset:', defaultConfig.dataset);
  console.log('Model:', defaultConfig.modelName);
  console.log('Provider:', defaultConfig.modelProvider);
  console.log('DataPath:', defaultConfig.dataPath);
  
  console.log('\n📁 Loading from debug-config.json:');
  try {
    const loadedConfig = configManager.loadFromFile('debug-config.json');
    console.log('Dataset:', loadedConfig.dataset);
    console.log('Model:', loadedConfig.modelName);
    console.log('Provider:', loadedConfig.modelProvider);
    console.log('DataPath:', loadedConfig.dataPath);
    
    console.log('\n🔍 Full loaded config:');
    console.log(JSON.stringify(loadedConfig, null, 2));
  } catch (error) {
    console.error('Error loading config:', error);
  }
}

main().catch(console.error);