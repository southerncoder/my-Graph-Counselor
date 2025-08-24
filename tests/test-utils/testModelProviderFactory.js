/**
 * Test-Specific Model Provider Factory
 * 
 * This extends the main ModelProviderFactory to allow mock provider usage in tests
 */

import { ModelProviderFactory, MockProvider } from '../../dist/models/providers/modelProviderFactory.js';

export class TestModelProviderFactory extends ModelProviderFactory {
  /**
   * Create a model provider instance - including mock for tests
   */
  static createProvider(provider, config) {
    if (provider === 'mock') {
      // Allow mock provider only in test environment
      return new MockProvider(config);
    }
    
    // Delegate to parent for all other providers
    return super.createProvider(provider, config);
  }

  /**
   * Check the status of all available providers - including mock for tests
   */
  static async checkAllProviders() {
    const results = await super.checkAllProviders();
    
    // Add mock provider for testing
    results.push({
      provider: 'mock',
      available: true,
      models: ['test-model', 'mock-llm'],
      error: undefined
    });
    
    return results;
  }

  /**
   * Auto-detect the best available provider - including mock for tests
   */
  static async autoDetectProvider() {
    try {
      // Try parent auto-detection first
      return await super.autoDetectProvider();
    } catch (error) {
      // Fallback to mock if no real providers available
      console.log('⚠️  No real providers available, falling back to mock provider for testing');
      return {
        provider: 'mock',
        config: { model: 'test-model' }
      };
    }
  }
}