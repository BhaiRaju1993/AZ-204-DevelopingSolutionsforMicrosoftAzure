#!/usr/bin/env node

/**
 * Complex example: Build a complete project with multiple steps
 */

import { AIAgent } from '../src/agent/core.js';
import dotenv from 'dotenv';

dotenv.config();

async function main() {
  console.log('Building a complete REST API project...\n');

  const agent = new AIAgent({
    llmProvider: 'openai',
    apiKey: process.env.OPENAI_API_KEY,
    model: 'gpt-4-turbo-preview',
    workspaceDir: './workspace/todo-api',
    maxIterations: 50,
    verbose: true
  });

  const task = `
    Create a complete REST API for a Todo application with the following requirements:

    1. **Setup**:
       - Initialize a Node.js project with package.json
       - Install Express, body-parser, and cors
       - Create a proper project structure

    2. **API Endpoints**:
       - POST /todos - Create a new todo
       - GET /todos - Get all todos
       - GET /todos/:id - Get a specific todo
       - PUT /todos/:id - Update a todo
       - DELETE /todos/:id - Delete a todo

    3. **Data Model**:
       - Each todo should have: id, title, description, completed, createdAt
       - Use in-memory storage (array)

    4. **Features**:
       - Input validation
       - Error handling
       - CORS enabled
       - Pretty JSON responses

    5. **Documentation**:
       - Create a README.md with:
         * API documentation
         * How to install and run
         * Example requests for each endpoint

    6. **Testing**:
       - Create a test.sh script with curl commands to test all endpoints

    Make sure all code is well-structured, commented, and follows best practices.
  `;

  await agent.run(task, (progress) => {
    console.log(`\n[Progress] Tool: ${progress.toolCall}, Iteration: ${progress.iteration}`);
  });

  console.log('\n✓ Project completed!');
  console.log('Check the workspace/todo-api directory for the complete project.');
}

main().catch(error => {
  console.error('Error:', error.message);
  process.exit(1);
});
