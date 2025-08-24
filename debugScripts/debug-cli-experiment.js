#!/usr/bin/env node

/**
 * Debug CLI Experiment Logic
 * Step by step debug of what happens during CLI experiment loading
 */

import { ConfigManager } from './dist/utils/configManager.js';

async function main() {
  console.log('🔍 Debug CLI Experiment Logic');
  console.log('═'.repeat(50));
  
  // Simulate what the CLI experiment command does
  const configManager = new ConfigManager();
  let config;
  
  console.log('\n📋 Step 1: Default ConfigManager state');
  config = configManager.getConfig();
  console.log('Dataset:', config.dataset);
  console.log('Model:', config.modelName);
  console.log('Provider:', config.modelProvider);
  
  console.log('\n📁 Step 2: Load from file');
  const options = { config: 'debug-config.json' };
  if (options.config) {
    console.log(`Loading configuration from: ${options.config}`);
    config = configManager.loadFromFile(options.config);
    console.log('After loadFromFile - Dataset:', config.dataset);
    console.log('After loadFromFile - Model:', config.modelName);
    console.log('After loadFromFile - Provider:', config.modelProvider);
  }
  
  console.log('\n⚙️  Step 3: Apply command line overrides');
  const updates = {};
  
  // Simulate the CLI logic exactly
  if (!config.dataPath || config.dataPath === '') {
    const dataset = options.dataset || config.dataset || 'dblp';
    updates.dataPath = `../data/processed_data/${dataset}`;
    console.log('Setting dataPath to:', updates.dataPath);
  }
  
  if (options.dataset) {
    updates.dataset = options.dataset;
    updates.dataPath = `../data/processed_data/${options.dataset}`;
    console.log('Overriding with CLI dataset:', options.dataset);
  }
  
  console.log('Updates object:', updates);
  
  console.log('\n🔄 Step 4: Update config');
  configManager.updateConfig(updates);
  config = configManager.getConfig();
  console.log('After updateConfig - Dataset:', config.dataset);
  console.log('After updateConfig - Model:', config.modelName);
  console.log('After updateConfig - Provider:', config.modelProvider);
  
  console.log('\n📋 Step 5: Print config (like CLI does)');
  configManager.printConfig();
}

main().catch(console.error);