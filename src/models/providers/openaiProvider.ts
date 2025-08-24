import { BaseModelProvider, ProviderConfig } from './baseProvider.js';
import { ModelProvider, ModelResponse, ModelConfig } from '../../types/index.js';

export interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OpenAIRequest {
  model: string;
  messages: OpenAIMessage[];
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
  frequency_penalty?: number;
  presence_penalty?: number;
  stream?: boolean;
}

export interface OpenAIResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export class OpenAIProvider extends BaseModelProvider {
  private baseUrl: string;
  private apiKey: string;

  constructor(config: ProviderConfig & { apiKey: string }) {
    super(config, 'openai' as ModelProvider);
    this.baseUrl = config.baseUrl || 'https://api.openai.com/v1';
    this.apiKey = config.apiKey;
  }

  async generateResponse(prompt: string, modelConfig?: ModelConfig): Promise<ModelResponse> {
    const mergedConfig = this.mergeConfig(modelConfig);
    
    return this.retryWithBackoff(async () => {
      const request: OpenAIRequest = {
        model: mergedConfig.model || 'gpt-3.5-turbo',
        messages: [
          { role: 'user', content: prompt }
        ],
        temperature: mergedConfig.temperature,
        max_tokens: mergedConfig.maxTokens,
        top_p: mergedConfig.topP,
        frequency_penalty: mergedConfig.frequencyPenalty,
        presence_penalty: mergedConfig.presencePenalty
      };

      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify(request),
        signal: AbortSignal.timeout(mergedConfig.timeout || 30000)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenAI API error (${response.status}): ${errorText}`);
      }

      const data: OpenAIResponse = await response.json();
      
      if (!data.choices || data.choices.length === 0) {
        throw new Error('No response choices from OpenAI API');
      }

      const content = data.choices[0].message.content;
      const usage = {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens
      };

      return this.createModelResponse(content, usage);
    });
  }
}