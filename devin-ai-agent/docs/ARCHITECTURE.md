# Architecture Documentation

## Overview

The Devin AI Agent is built with a modular architecture that separates concerns and allows for easy extension and maintenance.

## Core Components

### 1. Agent Core (`src/agent/core.js`)

The main orchestrator that:
- Manages conversation flow with the LLM
- Coordinates tool execution
- Handles iteration loops
- Maintains state across operations

**Key Methods:**
- `initialize()`: Sets up system prompt and context
- `run(task)`: Main execution loop for a task
- `continue(message)`: Continue an existing conversation

### 2. LLM Provider (`src/agent/llm.js`)

Abstraction layer for different LLM providers:
- Supports OpenAI and Anthropic
- Normalizes API responses
- Handles function calling across providers

**Key Features:**
- Provider-agnostic interface
- Automatic message format conversion
- Tool/function calling support

### 3. Tool System (`src/tools/`)

Modular tool architecture:

#### Base Tool (`base.js`)
- Abstract base class for all tools
- Defines standard interface
- Handles argument validation

#### File System Tools (`filesystem.js`)
- `ReadFileTool`: Read file contents
- `WriteFileTool`: Write files with auto-directory creation
- `ListDirectoryTool`: List directory contents
- `CreateDirectoryTool`: Create directories
- `DeleteFileTool`: Delete files

#### Shell Tools (`shell.js`)
- `ExecuteCommandTool`: Run shell commands
- `SearchInFilesTool`: Grep-based file search

#### Tool Registry (`index.js`)
- Central tool management
- Tool discovery and execution
- Definition generation for LLMs

### 4. Task Manager (`src/utils/taskManager.js`)

Tracks task execution:
- Task creation and lifecycle
- Status tracking (pending, in_progress, completed, failed)
- Subtask management
- Progress reporting

### 5. CLI Interface (`src/index.js`)

User-facing interface:
- Interactive menu system
- Configuration management
- Progress visualization
- Example task runner

## Data Flow

```
┌─────────────┐
│    User     │
└──────┬──────┘
       │ Task Request
       ▼
┌─────────────┐
│     CLI     │
└──────┬──────┘
       │ Initialize
       ▼
┌─────────────────────┐
│    Agent Core       │
│  - System Prompt    │
│  - Conversation     │
│  - Iteration Loop   │
└──────┬──────────────┘
       │ Request Reasoning
       ▼
┌─────────────────────┐
│   LLM Provider      │
│  - OpenAI/Anthropic │
│  - Function Calling │
└──────┬──────────────┘
       │ Tool Calls
       ▼
┌─────────────────────┐
│   Tool System       │
│  - Execute Tools    │
│  - Return Results   │
└──────┬──────────────┘
       │ Results
       ▼
┌─────────────────────┐
│   Agent Core        │
│  - Add to Context   │
│  - Continue Loop    │
└──────┬──────────────┘
       │ Complete/Continue
       ▼
┌─────────────┐
│    User     │
└─────────────┘
```

## Message Flow

### OpenAI Format
```javascript
[
  { role: 'system', content: 'System prompt' },
  { role: 'user', content: 'User request' },
  {
    role: 'assistant',
    content: 'Response',
    tool_calls: [...]
  },
  {
    role: 'tool',
    tool_call_id: 'id',
    content: 'Tool result'
  }
]
```

### Anthropic Format
```javascript
// System message separate
system: 'System prompt'

messages: [
  { role: 'user', content: 'User request' },
  {
    role: 'assistant',
    content: [
      { type: 'text', text: 'Response' },
      { type: 'tool_use', id: 'id', name: 'tool', input: {...} }
    ]
  },
  {
    role: 'user',
    content: [
      { type: 'tool_result', tool_use_id: 'id', content: 'Result' }
    ]
  }
]
```

## Iteration Loop

1. **Start**: User provides task
2. **LLM Reasoning**: Agent decides what to do
3. **Tool Selection**: Choose appropriate tools
4. **Execution**: Run tools and gather results
5. **Evaluation**: Analyze results
6. **Decision**:
   - If complete → End
   - If not → Return to step 2
7. **Max Iterations**: Safety limit (default 50)

## Extension Points

### Adding New Tools

1. Create tool class extending `Tool`:
```javascript
class MyTool extends Tool {
  constructor() {
    super('tool_name', 'description', parameters);
  }

  async execute(args) {
    // Implementation
  }
}
```

2. Register in `src/tools/index.js`:
```javascript
export function getAllTools() {
  return [
    // ... existing tools
    new MyTool()
  ];
}
```

### Adding New LLM Providers

Extend `LLMProvider` class in `src/agent/llm.js`:

```javascript
async completeNewProvider(messages, tools, toolChoice) {
  // Implement provider-specific logic
  // Return normalized response
}
```

### Custom Agent Behaviors

Extend `AIAgent` class in `src/agent/core.js`:

```javascript
class CustomAgent extends AIAgent {
  async run(task) {
    // Add custom pre-processing
    await super.run(task);
    // Add custom post-processing
  }
}
```

## Security Considerations

### Sandboxing
- All operations are scoped to workspace directory
- Commands execute with user permissions
- No elevated privileges

### Input Validation
- All tool arguments validated before execution
- Required parameters checked
- Type validation where applicable

### API Key Management
- Keys stored in environment variables
- Never logged or exposed
- Separate keys per provider

### Command Execution
- Timeout limits (60 seconds default)
- Buffer size limits (10MB)
- Working directory restrictions

## Performance Optimizations

### Token Management
- System prompt cached
- Conversation pruning for long sessions
- Efficient message formatting

### Tool Execution
- Async/await throughout
- No blocking operations
- Error recovery without restart

### LLM Calls
- Minimize unnecessary calls
- Batch tool executions when possible
- Use appropriate temperature settings

## Error Handling

### Tool Errors
```javascript
{
  success: false,
  error: 'Error message',
  message: 'User-friendly description'
}
```

### LLM Errors
- Automatic retry with exponential backoff
- Fallback to alternative reasoning
- Context injection for recovery

### System Errors
- Graceful degradation
- User notification
- State preservation where possible

## Future Enhancements

### Planned Features
- Web browsing capability
- Multi-agent collaboration
- Long-term memory/persistence
- GUI interface
- Docker containerization
- GitHub integration
- CI/CD pipeline tools

### Scalability
- Distributed tool execution
- Load balancing for multiple tasks
- Cloud deployment options
- Database backend for persistence

## Testing Strategy

### Unit Tests
- Individual tool testing
- LLM provider mocking
- Message formatting validation

### Integration Tests
- Full agent execution
- Multi-step task completion
- Error recovery scenarios

### End-to-End Tests
- Real API usage
- Example task validation
- Performance benchmarking

## Monitoring & Debugging

### Logging
- Verbose mode for detailed output
- Structured logging format
- Tool execution tracking

### Metrics
- Iteration counts
- Tool usage statistics
- Token consumption
- Task completion rates

### Debugging
- Conversation history export
- Tool result inspection
- State snapshots at each iteration
