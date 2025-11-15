/**
 * Base Tool class that all tools inherit from
 */
export class Tool {
  constructor(name, description, parameters) {
    this.name = name;
    this.description = description;
    this.parameters = parameters;
  }

  /**
   * Get tool definition for LLM function calling
   */
  getDefinition() {
    return {
      type: 'function',
      function: {
        name: this.name,
        description: this.description,
        parameters: this.parameters
      }
    };
  }

  /**
   * Execute the tool - must be implemented by subclasses
   */
  async execute(args) {
    throw new Error('execute() must be implemented by subclass');
  }

  /**
   * Validate arguments before execution
   */
  validateArgs(args) {
    const required = this.parameters.required || [];
    for (const param of required) {
      if (!(param in args)) {
        throw new Error(`Missing required parameter: ${param}`);
      }
    }
    return true;
  }
}
