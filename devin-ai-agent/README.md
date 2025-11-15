# Devin AI Agent

An autonomous AI coding agent similar to Devin that can plan, code, debug, and complete software development tasks independently.

## Features

- **Autonomous Task Execution**: Give it a task and watch it work independently
- **Multi-Tool System**: File operations, command execution, and code search
- **LLM Integration**: Supports both OpenAI (GPT-4) and Anthropic (Claude)
- **Interactive CLI**: User-friendly command-line interface
- **Task Management**: Built-in task tracking and progress monitoring
- **Iterative Problem Solving**: Can debug and retry failed operations
- **Workspace Isolation**: Works in a dedicated workspace directory

## Architecture

```
devin-ai-agent/
├── src/
│   ├── agent/
│   │   ├── core.js       # Main agent logic
│   │   └── llm.js        # LLM provider abstraction
│   ├── tools/
│   │   ├── base.js       # Base tool class
│   │   ├── filesystem.js # File operation tools
│   │   ├── shell.js      # Command execution tools
│   │   └── index.js      # Tool registry
│   ├── utils/
│   │   └── taskManager.js # Task tracking system
│   └── index.js          # CLI entry point
├── examples/             # Example usage scripts
├── docs/                # Additional documentation
└── tests/               # Test suite
```

## Installation

1. Clone or download this repository:
```bash
cd devin-ai-agent
```

2. Install dependencies:
```bash
npm install
```

3. Configure API keys:
```bash
cp .env.example .env
# Edit .env and add your API key(s)
```

## Configuration

Create a `.env` file with your API credentials:

```env
# Choose one or both providers
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...

# Optional: Set default model
DEFAULT_MODEL=gpt-4-turbo-preview
# Or: claude-3-opus-20240229

# Optional: Configure workspace
WORKSPACE_DIR=./workspace
MAX_ITERATIONS=50
```

## Usage

### Interactive Mode

Run the agent in interactive mode:

```bash
npm start
```

This will launch an interactive menu where you can:
- Start a new task
- Run example tasks
- Configure settings

### Programmatic Usage

You can also use the agent programmatically in your own scripts:

```javascript
import { AIAgent } from './src/agent/core.js';
import dotenv from 'dotenv';

dotenv.config();

const agent = new AIAgent({
  llmProvider: 'openai',
  apiKey: process.env.OPENAI_API_KEY,
  model: 'gpt-4-turbo-preview',
  workspaceDir: './workspace',
  maxIterations: 50,
  verbose: true
});

// Run a task
await agent.run('Create a web server with Express that serves a simple HTML page');

// Continue the conversation
await agent.continue('Now add a /api/users endpoint that returns mock user data');
```

## Available Tools

The agent has access to the following tools:

### File Operations
- **read_file**: Read contents of a file
- **write_file**: Write content to a file (creates directories automatically)
- **list_directory**: List contents of a directory
- **create_directory**: Create a new directory
- **delete_file**: Delete a file

### Shell Operations
- **execute_command**: Execute shell commands (npm, git, etc.)
- **search_in_files**: Search for patterns in files using grep

## Examples

### Example 1: Create a Web Server

```bash
npm start
# Select "Run example tasks"
# Choose "Create a Hello World web server"
```

The agent will:
1. Create a package.json
2. Install Express
3. Write server code
4. Create instructions for running it

### Example 2: Build a CLI Tool

Ask the agent: "Create a command-line tool that converts JSON to CSV"

The agent will:
1. Plan the implementation
2. Write the conversion logic
3. Add CLI argument parsing
4. Test the tool
5. Create documentation

### Example 3: Debug Code

Ask the agent: "Find and fix any bugs in the files in the current directory"

The agent will:
1. Read all code files
2. Identify potential issues
3. Fix bugs systematically
4. Run tests to verify fixes

## How It Works

1. **Planning Phase**: The agent analyzes the task and creates a plan
2. **Execution Phase**: It uses available tools to complete each step
3. **Verification Phase**: It checks results and fixes any issues
4. **Iteration**: Repeats until the task is complete or max iterations reached

### Agent Loop

```
User Request
    ↓
Initialize Agent (System Prompt)
    ↓
LLM Reasoning (Plan Actions)
    ↓
Tool Selection & Execution
    ↓
Evaluate Results
    ↓
More Work? → Yes → Loop Back
    ↓
   No
    ↓
Task Complete
```

## Advanced Features

### Custom Tools

You can add custom tools by extending the `Tool` base class:

```javascript
import { Tool } from './src/tools/base.js';

class MyCustomTool extends Tool {
  constructor() {
    super(
      'my_tool',
      'Description of what my tool does',
      {
        type: 'object',
        properties: {
          param1: { type: 'string', description: 'Parameter description' }
        },
        required: ['param1']
      }
    );
  }

  async execute({ param1 }) {
    // Your tool logic here
    return {
      success: true,
      message: 'Tool executed successfully'
    };
  }
}
```

### Task Management

The agent includes a built-in task manager:

```javascript
const taskManager = agent.taskManager;

// Add tasks
taskManager.addTask('Write server code');
taskManager.addTask('Create tests');

// Track progress
taskManager.startTask(1);
taskManager.completeTask(1, { /* result */ });

// Get summary
const summary = taskManager.getSummary();
console.log(`Completed: ${summary.completed}/${summary.total}`);
```

## Limitations

- Maximum iterations: 50 (configurable)
- Commands timeout after 60 seconds
- File operations limited to workspace directory
- No internet access for security (can be enabled)
- API rate limits apply based on your provider

## Security Considerations

- The agent can execute arbitrary shell commands
- Always review the workspace directory after execution
- Use a dedicated workspace directory (don't point to system directories)
- Be cautious with sensitive data in the workspace
- Consider sandboxing for production use

## Troubleshooting

### "No API keys found"
- Ensure you've created a `.env` file with valid API keys
- Check that the `.env` file is in the project root

### "Command failed" errors
- Verify required tools are installed (npm, git, etc.)
- Check file permissions in the workspace
- Ensure workspace directory exists

### Agent seems stuck
- Check if you've hit API rate limits
- Increase `MAX_ITERATIONS` in config
- Try with a different model
- Check agent logs for errors

## Contributing

Contributions are welcome! Areas for improvement:

- Add more tools (web scraping, API calls, etc.)
- Improve error handling
- Add conversation memory/context management
- Create a web UI
- Add support for more LLM providers
- Implement agent persistence (save/load state)

## Comparison with Devin

| Feature | This Agent | Devin |
|---------|-----------|-------|
| Autonomous coding | ✅ | ✅ |
| Plan & execute tasks | ✅ | ✅ |
| File operations | ✅ | ✅ |
| Command execution | ✅ | ✅ |
| Web browsing | ❌ | ✅ |
| GUI interface | ❌ | ✅ |
| Built-in terminal | ❌ | ✅ |
| Cloud-based | ❌ | ✅ |
| Open source | ✅ | ❌ |
| Self-hostable | ✅ | ❌ |

## License

MIT License - See LICENSE file for details

## Acknowledgments

- Inspired by Cognition's Devin
- Built with OpenAI and Anthropic APIs
- Uses modern Node.js features

## Support

For issues and questions:
- Create an issue on GitHub
- Check existing documentation
- Review example tasks

---

**Note**: This is an autonomous AI agent that can write and execute code. Always review its output and use in a safe environment.
