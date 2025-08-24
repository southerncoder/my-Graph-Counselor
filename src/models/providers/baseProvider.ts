import { ModelProvider, ModelResponse, ModelConfig } from '../../types/index.js';

export interface ProviderConfig {
  apiKey?: string;
  baseUrl?: string;
  timeout?: number;
  maxRetries?: number;
  retryDelay?: number;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
}

export abstract class BaseModelProvider {
  protected config: ProviderConfig;
  protected providerType: ModelProvider;

  constructor(config: ProviderConfig, providerType: ModelProvider) {
    this.config = {
      timeout: 30000,
      maxRetries: 3,
      retryDelay: 1000,
      temperature: 0.7,
      maxTokens: 2048,
      topP: 1.0,
      frequencyPenalty: 0,
      presencePenalty: 0,
      ...config
    };
    this.providerType = providerType;
  }

  abstract generateResponse(prompt: string, modelConfig?: ModelConfig): Promise<ModelResponse>;

  protected async retryWithBackoff<T>(
    operation: () => Promise<T>,
    retries: number = this.config.maxRetries || 3
  ): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (retries <= 0) {
        throw error;
      }
      
      console.warn(`Operation failed, retrying in ${this.config.retryDelay}ms. Retries left: ${retries - 1}`);
      await this.delay(this.config.retryDelay || 1000);
      return this.retryWithBackoff(operation, retries - 1);
    }
  }

  protected delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  protected createModelResponse(
    content: string,
    usage?: { promptTokens: number; completionTokens: number; totalTokens: number }
  ): ModelResponse {
    return {
      content,
      usage: usage || { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
      provider: this.providerType,
      model: this.config.model || 'unknown',
      timestamp: new Date().toISOString()
    };
  }

  protected mergeConfig(modelConfig?: ModelConfig): ProviderConfig {
    return {
      ...this.config,
      ...modelConfig
    };
  }
}