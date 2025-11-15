#!/usr/bin/env node

/**
 * Example: Use the agent to review and improve existing code
 */

import { AIAgent } from '../src/agent/core.js';
import dotenv from 'dotenv';

dotenv.config();

async function main() {
  console.log('Starting code review and improvement...\n');

  const agent = new AIAgent({
    llmProvider: 'openai',
    apiKey: process.env.OPENAI_API_KEY,
    model: 'gpt-4-turbo-preview',
    workspaceDir: './workspace/review',
    maxIterations: 30,
    verbose: true
  });

  const task = `
    Analyze all JavaScript files in the current workspace directory and:

    1. **Code Review**:
       - Identify potential bugs
       - Find code smells and anti-patterns
       - Check for security vulnerabilities
       - Look for performance issues

    2. **Improvements**:
       - Suggest better naming conventions
       - Recommend code organization improvements
       - Identify opportunities for refactoring

    3. **Documentation**:
       - Check if functions have proper JSDoc comments
       - Verify README is comprehensive

    4. **Report**:
       - Create a code-review-report.md with:
         * Summary of findings
         * Specific issues with file/line references
         * Recommended fixes
         * Priority levels (high, medium, low)

    5. **Auto-fix**:
       - For simple issues (formatting, missing comments), fix them automatically
       - For complex issues, provide detailed recommendations

    Be thorough and provide actionable feedback.
  `;

  await agent.run(task);

  console.log('\n✓ Code review completed!');
  console.log('Check code-review-report.md for detailed findings.');
}

main().catch(error => {
  console.error('Error:', error.message);
  process.exit(1);
});
