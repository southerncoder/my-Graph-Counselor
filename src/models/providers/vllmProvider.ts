import { BaseModelProvider, ProviderConfig } from './baseProvider.js';
import { ModelProvider, ModelResponse, ModelConfig } from '../../types/index.js';

export interface VLLMRequest {
  model: string;
  prompt: string;
  max_tokens?: number;
  temperature?: number;
  top_p?: number;
  frequency_penalty?: number;
  presence_penalty?: number;
  stop?: string[];
  stream?: boolean;
  logprobs?: number;
  echo?: boolean;
}

export interface VLLMResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    text: string;
    logprobs?: any;
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface VLLMModelsResponse {
  object: string;
  data: Array<{
    id: string;
    object: string;
    created: number;
    owned_by: string;
  }>;
}

export class VLLMProvider extends BaseModelProvider {
  private baseUrl: string;

  constructor(config: ProviderConfig) {
    super(config, 'vllm' as ModelProvider);
    this.baseUrl = config.baseUrl || 'http://localhost:8000/v1';
  }

  async generateResponse(prompt: string, modelConfig?: ModelConfig): Promise<ModelResponse> {
    const mergedConfig = this.mergeConfig(modelConfig);
    
    return this.retryWithBackoff(async () => {
      // Get available models if no specific model is configured
      let modelName = mergedConfig.model;
      if (!modelName) {
        const availableModels = await this.listModels();
        if (availableModels.length === 0) {
          throw new Error('No models available in vLLM server');
        }
        modelName = availableModels[0];
        console.log(`Using first available vLLM model: ${modelName}`);
      }

      const request: VLLMRequest = {
        model: modelName,
        prompt: prompt,
        max_tokens: mergedConfig.maxTokens,
        temperature: mergedConfig.temperature,
        top_p: mergedConfig.topP,
        frequency_penalty: mergedConfig.frequencyPenalty,
        presence_penalty: mergedConfig.presencePenalty,
        stream: false
      };

      const response = await fetch(`${this.baseUrl}/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request),
        signal: AbortSignal.timeout(mergedConfig.timeout || 60000)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`vLLM API error (${response.status}): ${errorText}`);
      }

      const data: VLLMResponse = await response.json();
      
      if (!data.choices || data.choices.length === 0) {
        throw new Error('No response choices from vLLM API');
      }

      const content = data.choices[0].text;
      const usage = {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens
      };

      return this.createModelResponse(content, usage);
    });
  }

  // Method to list available models in vLLM server
  async listModels(): Promise<string[]> {
    try {
      const response = await fetch(`${this.baseUrl}/models`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        },
        signal: AbortSignal.timeout(5000)
      });

      if (!response.ok) {
        throw new Error(`Failed to list vLLM models: ${response.status}`);
      }

      const data: VLLMModelsResponse = await response.json();
      return data.data?.map(model => model.id) || [];
    } catch (error) {
      console.warn('Could not connect to vLLM server:', error);
      return [];
    }
  }

  async isAvailable(): Promise<boolean> {
    try {
      const models = await this.listModels();
      return models.length > 0;
    } catch {
      return false;
    }
  }

  // Method to check server health
  async getServerHealth(): Promise<{ healthy: boolean; models: string[]; version?: string }> {
    try {
      // Check if server is responding
      const healthResponse = await fetch(`${this.baseUrl.replace('/v1', '')}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000)
      });

      const models = await this.listModels();
      
      return {
        healthy: healthResponse.ok && models.length > 0,
        models: models,
        version: 'vLLM'
      };
    } catch (error) {
      return {
        healthy: false,
        models: []
      };
    }
  }
}