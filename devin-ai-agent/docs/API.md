# API Documentation

## AIAgent

The main agent class for autonomous task execution.

### Constructor

```javascript
new AIAgent(config)
```

**Parameters:**
- `config` (Object):
  - `llmProvider` (String): 'openai' or 'anthropic'
  - `apiKey` (String): API key for the provider
  - `model` (String): Model identifier (e.g., 'gpt-4-turbo-preview', 'claude-3-opus-20240229')
  - `workspaceDir` (String): Directory for file operations (default: './workspace')
  - `maxIterations` (Number): Maximum iteration limit (default: 50)
  - `verbose` (Boolean): Enable detailed logging (default: true)

**Example:**
```javascript
const agent = new AIAgent({
  llmProvider: 'openai',
  apiKey: process.env.OPENAI_API_KEY,
  model: 'gpt-4-turbo-preview',
  workspaceDir: './workspace',
  maxIterations: 50,
  verbose: true
});
```

### Methods

#### run(userRequest, onProgress)

Execute a task autonomously.

**Parameters:**
- `userRequest` (String): Description of the task to complete
- `onProgress` (Function, optional): Callback for progress updates

**Returns:** Promise<Object>
- `completed` (Boolean): Whether task completed successfully
- `iterations` (Number): Number of iterations used
- `conversationHistory` (Array): Full conversation log

**Example:**
```javascript
const result = await agent.run(
  'Create a REST API for user management',
  (progress) => {
    console.log(`Iteration ${progress.iteration}: ${progress.toolCall}`);
  }
);

console.log(`Completed: ${result.completed}`);
console.log(`Iterations: ${result.iterations}`);
```

#### continue(message)

Continue an existing conversation.

**Parameters:**
- `message` (String): Follow-up message or instruction

**Returns:** Promise<Object>
- `content` (String): Agent's response
- `toolCalls` (Array): Any tool calls made
- `finishReason` (String): Why generation stopped

**Example:**
```javascript
await agent.run('Create a web server');
await agent.continue('Now add authentication');
await agent.continue('Add unit tests');
```

#### initialize()

Initialize the agent with system prompt. Called automatically by `run()`.

**Returns:** void

#### getHistory()

Get the full conversation history.

**Returns:** Array<Object>

**Example:**
```javascript
const history = agent.getHistory();
history.forEach(msg => {
  console.log(`${msg.role}: ${msg.content}`);
});
```

#### reset()

Reset the agent to initial state.

**Returns:** void

**Example:**
```javascript
agent.reset(); // Clear all state
await agent.run('Start a new task');
```

#### log(message)

Internal logging method (respects verbose setting).

**Parameters:**
- `message` (String): Message to log

---

## LLMProvider

Abstraction layer for LLM providers.

### Constructor

```javascript
new LLMProvider(config)
```

**Parameters:**
- `config` (Object):
  - `provider` (String): 'openai' or 'anthropic'
  - `model` (String): Model identifier
  - `apiKey` (String): API key

**Example:**
```javascript
const llm = new LLMProvider({
  provider: 'openai',
  model: 'gpt-4-turbo-preview',
  apiKey: process.env.OPENAI_API_KEY
});
```

### Methods

#### complete(messages, tools, toolChoice)

Generate a completion with optional function calling.

**Parameters:**
- `messages` (Array): Conversation messages
- `tools` (Array, optional): Available tools
- `toolChoice` (String, optional): Tool selection strategy (default: 'auto')

**Returns:** Promise<Object>
- `content` (String): Response text
- `toolCalls` (Array): Tool calls made
- `finishReason` (String): Completion reason

**Example:**
```javascript
const response = await llm.complete(
  [
    { role: 'system', content: 'You are a helpful assistant' },
    { role: 'user', content: 'What is 2+2?' }
  ],
  getToolDefinitions(),
  'auto'
);
```

#### generateText(prompt, systemPrompt)

Simple text generation without tools.

**Parameters:**
- `prompt` (String): User prompt
- `systemPrompt` (String, optional): System instructions

**Returns:** Promise<String>

**Example:**
```javascript
const text = await llm.generateText(
  'Explain async/await in JavaScript',
  'You are an expert programmer'
);
```

---

## Tool System

### Tool Base Class

```javascript
class Tool {
  constructor(name, description, parameters)
  getDefinition()
  async execute(args)
  validateArgs(args)
}
```

### Creating Custom Tools

```javascript
import { Tool } from './tools/base.js';

class WeatherTool extends Tool {
  constructor() {
    super(
      'get_weather',
      'Get current weather for a location',
      {
        type: 'object',
        properties: {
          location: {
            type: 'string',
            description: 'City name'
          }
        },
        required: ['location']
      }
    );
  }

  async execute({ location }) {
    // Implementation
    const weather = await fetchWeather(location);
    return {
      success: true,
      data: weather,
      message: `Weather for ${location}`
    };
  }
}
```

### Tool Registry Functions

#### getAllTools()

Get all registered tools.

**Returns:** Array<Tool>

#### getToolDefinitions()

Get tool definitions for LLM function calling.

**Returns:** Array<Object>

**Example:**
```javascript
const tools = getToolDefinitions();
// Pass to LLM as function definitions
```

#### executeTool(toolName, args)

Execute a tool by name.

**Parameters:**
- `toolName` (String): Name of tool to execute
- `args` (Object): Tool arguments

**Returns:** Promise<Object>

**Example:**
```javascript
const result = await executeTool('read_file', {
  path: './package.json'
});

if (result.success) {
  console.log(result.content);
}
```

---

## Built-in Tools

### read_file

Read file contents.

**Parameters:**
- `path` (String): File path

**Returns:**
```javascript
{
  success: true,
  content: 'file contents',
  message: 'Successfully read {path}'
}
```

### write_file

Write content to a file.

**Parameters:**
- `path` (String): File path
- `content` (String): File content

**Returns:**
```javascript
{
  success: true,
  message: 'Successfully wrote to {path}'
}
```

### list_directory

List directory contents.

**Parameters:**
- `path` (String): Directory path

**Returns:**
```javascript
{
  success: true,
  items: [
    { name: 'file.js', type: 'file', path: '/full/path/file.js' },
    { name: 'dir', type: 'directory', path: '/full/path/dir' }
  ],
  message: 'Successfully listed {path}'
}
```

### create_directory

Create a directory.

**Parameters:**
- `path` (String): Directory path

**Returns:**
```javascript
{
  success: true,
  message: 'Successfully created directory {path}'
}
```

### delete_file

Delete a file.

**Parameters:**
- `path` (String): File path

**Returns:**
```javascript
{
  success: true,
  message: 'Successfully deleted {path}'
}
```

### execute_command

Execute a shell command.

**Parameters:**
- `command` (String): Command to execute
- `workingDirectory` (String, optional): Working directory

**Returns:**
```javascript
{
  success: true,
  stdout: 'command output',
  stderr: 'error output',
  message: 'Command executed successfully: {command}'
}
```

### search_in_files

Search for text in files.

**Parameters:**
- `pattern` (String): Search pattern (regex)
- `path` (String): Directory or file to search
- `filePattern` (String, optional): File filter (e.g., '*.js')

**Returns:**
```javascript
{
  success: true,
  results: 'grep output with matches',
  message: 'Found matches for "{pattern}"'
}
```

---

## TaskManager

Task tracking and management.

### Constructor

```javascript
const taskManager = new TaskManager();
```

### Methods

#### addTask(description, metadata)

Add a new task.

**Parameters:**
- `description` (String): Task description
- `metadata` (Object, optional): Additional data

**Returns:** Task object

**Example:**
```javascript
const task = taskManager.addTask('Write server code', {
  priority: 'high'
});
```

#### startTask(taskId)

Mark a task as in progress.

**Parameters:**
- `taskId` (Number): Task ID

**Returns:** Task object

#### completeTask(taskId, result)

Mark a task as completed.

**Parameters:**
- `taskId` (Number): Task ID
- `result` (Any, optional): Task result

**Returns:** Task object

#### failTask(taskId, error)

Mark a task as failed.

**Parameters:**
- `taskId` (Number): Task ID
- `error` (String): Error message

**Returns:** Task object

#### getSummary()

Get task statistics.

**Returns:**
```javascript
{
  total: 10,
  pending: 2,
  inProgress: 1,
  completed: 6,
  failed: 1,
  completionRate: '60.0'
}
```

#### formatTasks()

Get formatted task list.

**Returns:** Array of formatted task objects

---

## Events & Callbacks

### Progress Callback

Called during `agent.run()` for each tool execution.

**Signature:**
```javascript
function onProgress(progress) {
  // progress.iteration - Current iteration number
  // progress.toolCall - Name of tool being called
  // progress.result - Tool execution result
}
```

**Example:**
```javascript
await agent.run('Create API', (progress) => {
  console.log(`[${progress.iteration}] ${progress.toolCall}`);
  if (!progress.result.success) {
    console.error('Tool failed:', progress.result.error);
  }
});
```

---

## Error Handling

All async methods can throw errors. Always use try-catch:

```javascript
try {
  await agent.run('Complex task');
} catch (error) {
  if (error.message.includes('API key')) {
    console.error('Check your API configuration');
  } else if (error.message.includes('rate limit')) {
    console.error('Rate limited, try again later');
  } else {
    console.error('Unexpected error:', error);
  }
}
```

Tool execution errors are returned in the result object, not thrown:

```javascript
const result = await executeTool('read_file', { path: 'nonexistent.txt' });
if (!result.success) {
  console.error('Tool error:', result.error);
}
```

---

## TypeScript Definitions

While the project is in JavaScript, here are TypeScript-style definitions for reference:

```typescript
interface AgentConfig {
  llmProvider: 'openai' | 'anthropic';
  apiKey: string;
  model: string;
  workspaceDir?: string;
  maxIterations?: number;
  verbose?: boolean;
}

interface AgentResult {
  completed: boolean;
  iterations: number;
  conversationHistory: Message[];
}

interface ToolResult {
  success: boolean;
  message: string;
  [key: string]: any;
}

interface ProgressUpdate {
  iteration: number;
  toolCall: string;
  result: ToolResult;
}
```
