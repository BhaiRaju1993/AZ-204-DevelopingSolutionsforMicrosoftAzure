# Quick Start Guide

Get up and running with the Devin AI Agent in 5 minutes.

## Prerequisites

- Node.js 18+ installed
- An API key from OpenAI or Anthropic

## Installation

### Step 1: Install Dependencies

```bash
cd devin-ai-agent
npm install
```

### Step 2: Configure API Key

```bash
cp .env.example .env
```

Edit `.env` and add your API key:

```env
# For OpenAI
OPENAI_API_KEY=sk-your-key-here

# OR for Anthropic
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

### Step 3: Run the Agent

```bash
npm start
```

## Your First Task

When the menu appears:

1. Select `🚀 Start a new task`
2. Choose your LLM provider
3. Set workspace directory (default: `./workspace`)
4. Enter a task description

### Example Task

Try this simple task:

```
Create a JavaScript function that generates a random password
with configurable length and character types. Save it as
password-generator.js with examples and documentation.
```

Press Enter and watch the agent work!

## What Just Happened?

The agent:
1. Analyzed your task
2. Created a plan
3. Used tools to write files
4. Generated working code
5. Added documentation

Check the `workspace` directory for the results.

## Next Steps

### Try Example Tasks

```bash
npm start
# Select "📝 Run example tasks"
```

Choose from pre-built examples:
- Hello World web server
- Todo CLI app
- REST API
- Documentation generator

### Use Programmatically

Create a file `my-task.js`:

```javascript
import { AIAgent } from './src/agent/core.js';
import dotenv from 'dotenv';

dotenv.config();

const agent = new AIAgent({
  llmProvider: 'openai',
  apiKey: process.env.OPENAI_API_KEY,
  model: 'gpt-4-turbo-preview',
  workspaceDir: './my-workspace',
  maxIterations: 30
});

await agent.run('Your task here');
```

Run it:
```bash
node my-task.js
```

### Run Example Scripts

```bash
# Simple task
node examples/simple-task.js

# Complex project
node examples/multi-step-project.js

# Code review
node examples/code-review.js
```

## Common Tasks

### Create a Web Server

```
Create an Express web server with routes for:
- GET / - Homepage
- GET /api/health - Health check
- POST /api/data - Accept JSON data

Include error handling and CORS.
```

### Build a CLI Tool

```
Create a command-line tool that converts CSV to JSON.
Use Commander.js for CLI parsing. Add options for:
- Input file
- Output file
- Pretty printing
Include usage examples.
```

### Debug Existing Code

```
Read all JavaScript files in the workspace, find bugs,
and create a detailed report with fixes. Focus on:
- Logic errors
- Unhandled promises
- Resource leaks
- Security issues
```

### Generate Documentation

```
Analyze the codebase and generate:
1. README.md with overview and usage
2. API.md with all public functions documented
3. CONTRIBUTING.md with development guidelines
```

## Configuration Options

### Workspace Directory

The workspace is where the agent creates and modifies files:

```javascript
const agent = new AIAgent({
  workspaceDir: './my-project'
});
```

Always use a dedicated directory!

### Max Iterations

Control how long the agent works:

```javascript
const agent = new AIAgent({
  maxIterations: 30  // Stop after 30 reasoning cycles
});
```

- Simple tasks: 10-20 iterations
- Complex projects: 30-50 iterations
- Large refactoring: 50-100 iterations

### Verbose Output

Control logging detail:

```javascript
const agent = new AIAgent({
  verbose: true  // Show all steps (default)
  // verbose: false  // Quiet mode
});
```

## Troubleshooting

### "No API keys found"

Make sure `.env` file exists and has valid keys:
```bash
cat .env
# Should show: OPENAI_API_KEY=sk-...
```

### "Module not found" errors

Install dependencies:
```bash
npm install
```

### Agent seems stuck

The agent might be:
- Working on a complex task (be patient)
- Hit API rate limits (wait a few minutes)
- Reached max iterations (increase limit)

Check the last log message for clues.

### Wrong files modified

The agent works in the workspace directory only. Check:
```bash
ls workspace/
```

To use a different directory:
```javascript
workspaceDir: './my-custom-dir'
```

### Poor results

Try:
1. Be more specific in task description
2. Break large tasks into smaller steps
3. Use GPT-4 instead of GPT-3.5
4. Increase max iterations

## Best Practices

### 1. Clear Task Descriptions

❌ Bad:
```
Make a website
```

✅ Good:
```
Create a single-page website with:
- Header with navigation
- Hero section with title
- Feature cards (3 columns)
- Contact form
- Responsive CSS
Use vanilla HTML/CSS/JS
```

### 2. Incremental Development

Instead of one huge task:
```javascript
await agent.run('Build complete e-commerce site');
```

Break it down:
```javascript
await agent.run('Create product catalog API with CRUD operations');
await agent.continue('Add user authentication with JWT');
await agent.continue('Create shopping cart functionality');
await agent.continue('Add checkout and payment processing');
```

### 3. Verification Steps

Include testing in your task:
```
Create a calculator module and write unit tests to verify:
- Addition works correctly
- Division by zero is handled
- Floating point precision is acceptable
Run the tests and fix any failures.
```

### 4. Provide Context

When working with existing code:
```
Read the user.js model file to understand the schema,
then create a user controller with CRUD operations that
follows the same patterns used in the product controller.
```

## Examples Gallery

### Web Development

```javascript
// Express API
await agent.run(`
  Create a REST API with Express for a blog:
  - POST /posts - Create post
  - GET /posts - List all posts
  - GET /posts/:id - Get single post
  - PUT /posts/:id - Update post
  - DELETE /posts/:id - Delete post
  Include validation and error handling
`);

// Static Website
await agent.run(`
  Create a portfolio website with:
  - index.html with hero section and projects
  - about.html with bio
  - contact.html with form
  - styles.css with modern design
  - Responsive for mobile
`);
```

### CLI Tools

```javascript
// File Converter
await agent.run(`
  Create a CLI tool that converts between JSON, YAML, and CSV.
  Use Commander.js with commands:
  - convert <input> <output> --from <format> --to <format>
  Include validation and helpful error messages
`);

// Code Generator
await agent.run(`
  Create a CLI that generates boilerplate code:
  - generate-api <name> - Creates Express API files
  - generate-model <name> - Creates Mongoose model
  - generate-test <name> - Creates test file
`);
```

### Automation

```javascript
// Batch Processing
await agent.run(`
  Create a script that:
  1. Reads all .txt files in ./input
  2. Converts them to uppercase
  3. Saves to ./output with .processed.txt extension
  4. Generates a summary report
`);

// Data Migration
await agent.run(`
  Read data from old-format.json and convert to new format:
  - Flatten nested objects
  - Convert dates to ISO format
  - Rename fields according to mapping.json
  - Validate all required fields exist
  Save as new-format.json
`);
```

## Next Reading

- [Architecture Documentation](./ARCHITECTURE.md) - Understand how it works
- [API Reference](./API.md) - Detailed API documentation
- [README](../README.md) - Full feature overview

## Getting Help

- Check example files in `examples/`
- Review documentation in `docs/`
- Read the main README.md
- Look at tool implementations in `src/tools/`

Happy coding with your AI agent! 🚀
