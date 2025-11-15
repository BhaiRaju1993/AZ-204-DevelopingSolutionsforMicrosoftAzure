#!/usr/bin/env node

/**
 * Simple example: Run a single task with the agent
 */

import { AIAgent } from '../src/agent/core.js';
import dotenv from 'dotenv';

dotenv.config();

async function main() {
  console.log('Starting AI Agent with a simple task...\n');

  const agent = new AIAgent({
    llmProvider: 'openai',
    apiKey: process.env.OPENAI_API_KEY,
    model: 'gpt-4-turbo-preview',
    workspaceDir: './workspace',
    maxIterations: 30,
    verbose: true
  });

  const task = `
    Create a simple calculator module in JavaScript that can:
    1. Add two numbers
    2. Subtract two numbers
    3. Multiply two numbers
    4. Divide two numbers (with error handling for division by zero)

    Save it as calculator.js with proper JSDoc comments.
  `;

  await agent.run(task);

  console.log('\n✓ Task completed!');
  console.log('Check the workspace directory for the generated files.');
}

main().catch(error => {
  console.error('Error:', error.message);
  process.exit(1);
});
