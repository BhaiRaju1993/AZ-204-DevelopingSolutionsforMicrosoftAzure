import { LLMProvider } from './llm.js';
import { getToolDefinitions, executeTool } from '../tools/index.js';
import { TaskManager } from '../utils/taskManager.js';

/**
 * Core AI Agent - Similar to Devin
 */
export class AIAgent {
  constructor(config) {
    this.config = config;
    this.llm = new LLMProvider({
      provider: config.llmProvider || 'openai',
      model: config.model || 'gpt-4-turbo-preview',
      apiKey: config.apiKey
    });

    this.taskManager = new TaskManager();
    this.conversationHistory = [];
    this.maxIterations = config.maxIterations || 50;
    this.currentIteration = 0;
    this.workspaceDir = config.workspaceDir || './workspace';
    this.verbose = config.verbose !== false;
  }

  /**
   * Initialize the agent with a system prompt
   */
  initialize() {
    const systemPrompt = `You are an advanced AI software engineering agent similar to Devin. Your role is to autonomously plan, code, debug, and complete software development tasks.

Core Capabilities:
1. **Planning**: Break down complex tasks into actionable steps
2. **Coding**: Write, edit, and refactor code across multiple files
3. **Execution**: Run commands, tests, and build processes
4. **Debugging**: Identify and fix errors autonomously
5. **Research**: Read documentation and existing code to understand context

Available Tools:
- read_file: Read file contents
- write_file: Write content to files
- list_directory: List directory contents
- create_directory: Create new directories
- delete_file: Delete files
- execute_command: Run shell commands
- search_in_files: Search for patterns in files

Working Principles:
1. Always start by understanding the current state (read existing files, list directories)
2. Plan your approach before taking action
3. Make incremental changes and verify each step
4. If you encounter errors, debug systematically
5. Test your changes whenever possible
6. Be thorough and complete all aspects of the task

Your workspace directory is: ${this.workspaceDir}

When given a task:
1. Analyze what needs to be done
2. Check existing files and structure
3. Create a step-by-step plan
4. Execute the plan using available tools
5. Verify your work
6. Report completion with summary`;

    this.conversationHistory.push({
      role: 'system',
      content: systemPrompt
    });
  }

  /**
   * Run the agent with a user request
   */
  async run(userRequest, onProgress = null) {
    this.initialize();
    this.currentIteration = 0;

    // Add user request to conversation
    this.conversationHistory.push({
      role: 'user',
      content: userRequest
    });

    this.log('Agent initialized. Starting task execution...\n');
    this.log(`Task: ${userRequest}\n`);

    let isComplete = false;

    while (!isComplete && this.currentIteration < this.maxIterations) {
      this.currentIteration++;
      this.log(`\n--- Iteration ${this.currentIteration} ---`);

      try {
        // Get LLM response with tool calls
        const response = await this.llm.complete(
          this.conversationHistory,
          getToolDefinitions(),
          'auto'
        );

        // Log agent thinking
        if (response.content) {
          this.log(`\nAgent: ${response.content}`);
        }

        // Add assistant message to history
        const assistantMessage = {
          role: 'assistant',
          content: response.content || ''
        };

        if (response.toolCalls && response.toolCalls.length > 0) {
          assistantMessage.tool_calls = response.toolCalls.map(tc => ({
            id: tc.id,
            type: 'function',
            function: {
              name: tc.name,
              arguments: JSON.stringify(tc.arguments)
            }
          }));
        }

        this.conversationHistory.push(assistantMessage);

        // Execute tool calls
        if (response.toolCalls && response.toolCalls.length > 0) {
          for (const toolCall of response.toolCalls) {
            this.log(`\nExecuting: ${toolCall.name}`);
            this.log(`Arguments: ${JSON.stringify(toolCall.arguments, null, 2)}`);

            const result = await executeTool(toolCall.name, toolCall.arguments);

            this.log(`Result: ${result.message}`);

            // Add tool result to conversation
            this.conversationHistory.push({
              role: 'tool',
              tool_call_id: toolCall.id,
              content: JSON.stringify(result, null, 2)
            });

            // Call progress callback if provided
            if (onProgress) {
              onProgress({
                iteration: this.currentIteration,
                toolCall: toolCall.name,
                result
              });
            }
          }
        } else {
          // No tool calls means agent thinks it's done
          if (response.finishReason === 'stop') {
            isComplete = true;
            this.log('\n\nAgent has completed the task.');
          }
        }

      } catch (error) {
        this.log(`\nError in iteration ${this.currentIteration}: ${error.message}`);

        // Add error to conversation so agent can handle it
        this.conversationHistory.push({
          role: 'user',
          content: `An error occurred: ${error.message}. Please try a different approach.`
        });
      }
    }

    if (this.currentIteration >= this.maxIterations) {
      this.log('\n\nWarning: Max iterations reached. Task may be incomplete.');
    }

    return {
      completed: isComplete,
      iterations: this.currentIteration,
      conversationHistory: this.conversationHistory
    };
  }

  /**
   * Continue an existing conversation
   */
  async continue(message) {
    this.conversationHistory.push({
      role: 'user',
      content: message
    });

    const response = await this.llm.complete(
      this.conversationHistory,
      getToolDefinitions()
    );

    if (response.content) {
      this.conversationHistory.push({
        role: 'assistant',
        content: response.content
      });
    }

    return response;
  }

  /**
   * Log messages (can be disabled)
   */
  log(message) {
    if (this.verbose) {
      console.log(message);
    }
  }

  /**
   * Get conversation history
   */
  getHistory() {
    return this.conversationHistory;
  }

  /**
   * Reset the agent
   */
  reset() {
    this.conversationHistory = [];
    this.currentIteration = 0;
    this.taskManager = new TaskManager();
  }
}
