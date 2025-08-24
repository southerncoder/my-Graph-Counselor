/**
 * Main CLI entry point - TypeScript port of run.py
 */

import { ExperimentRunner } from './runner/experimentRunner.js';
import { ConfigManager } from './utils/configManager.js';

async function main(): Promise<void> {
  try {
    console.log('🔬 Graph-Counselor TypeScript Implementation');
    console.log('='.repeat(50));
    
    // Create config manager and parse arguments
    const configManager = new ConfigManager();
    const config = configManager.getConfig();
    
    // Create and initialize experiment runner
    const runner = new ExperimentRunner(config);
    await runner.initialize();
    
    // Run the experiment
    const results = await runner.runExperiment();
    
    // Print final results
    console.log('\n🎉 Experiment completed successfully!');
    console.log(`Final accuracy: ${(results.accuracy * 100).toFixed(2)}%`);
    
    process.exit(0);
    
  } catch (error) {
    console.error('💥 Experiment failed:', error);
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Run the main function
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { main };
export default main;