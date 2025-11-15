import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';

/**
 * LLM Provider abstraction
 */
export class LLMProvider {
  constructor(config) {
    this.config = config;
    this.provider = config.provider || 'openai';
    this.model = config.model || 'gpt-4-turbo-preview';

    if (this.provider === 'openai') {
      this.client = new OpenAI({
        apiKey: config.apiKey
      });
    } else if (this.provider === 'anthropic') {
      this.client = new Anthropic({
        apiKey: config.apiKey
      });
    } else {
      throw new Error(`Unsupported provider: ${this.provider}`);
    }
  }

  /**
   * Generate a completion with function calling support
   */
  async complete(messages, tools = null, toolChoice = 'auto') {
    if (this.provider === 'openai') {
      return await this.completeOpenAI(messages, tools, toolChoice);
    } else if (this.provider === 'anthropic') {
      return await this.completeAnthropic(messages, tools, toolChoice);
    }
  }

  /**
   * OpenAI completion
   */
  async completeOpenAI(messages, tools, toolChoice) {
    const params = {
      model: this.model,
      messages,
      temperature: 0.7,
      max_tokens: 4000
    };

    if (tools && tools.length > 0) {
      params.tools = tools;
      params.tool_choice = toolChoice;
    }

    const response = await this.client.chat.completions.create(params);
    const message = response.choices[0].message;

    return {
      content: message.content,
      toolCalls: message.tool_calls?.map(tc => ({
        id: tc.id,
        name: tc.function.name,
        arguments: JSON.parse(tc.function.arguments)
      })) || [],
      finishReason: response.choices[0].finish_reason
    };
  }

  /**
   * Anthropic completion
   */
  async completeAnthropic(messages, tools, toolChoice) {
    // Convert messages format for Anthropic
    const systemMessage = messages.find(m => m.role === 'system');
    const conversationMessages = messages.filter(m => m.role !== 'system');

    const params = {
      model: this.model,
      max_tokens: 4000,
      messages: conversationMessages,
      temperature: 0.7
    };

    if (systemMessage) {
      params.system = systemMessage.content;
    }

    if (tools && tools.length > 0) {
      params.tools = tools.map(t => ({
        name: t.function.name,
        description: t.function.description,
        input_schema: t.function.parameters
      }));
    }

    const response = await this.client.messages.create(params);

    const textContent = response.content.find(c => c.type === 'text');
    const toolUses = response.content.filter(c => c.type === 'tool_use');

    return {
      content: textContent?.text || null,
      toolCalls: toolUses.map(tu => ({
        id: tu.id,
        name: tu.name,
        arguments: tu.input
      })),
      finishReason: response.stop_reason
    };
  }

  /**
   * Generate a simple text completion without function calling
   */
  async generateText(prompt, systemPrompt = null) {
    const messages = [];

    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    }

    messages.push({ role: 'user', content: prompt });

    const response = await this.complete(messages);
    return response.content;
  }
}
