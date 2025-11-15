#!/usr/bin/env node

import { AIAgent } from './agent/core.js';
import dotenv from 'dotenv';
import inquirer from 'inquirer';
import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs/promises';
import path from 'path';

// Load environment variables
dotenv.config();

/**
 * Main CLI interface
 */
class DevinAICLI {
  constructor() {
    this.agent = null;
    this.config = null;
  }

  /**
   * Start the CLI
   */
  async start() {
    console.log(chalk.bold.cyan('\n╔════════════════════════════════════════╗'));
    console.log(chalk.bold.cyan('║   Devin AI Agent - Autonomous Coder   ║'));
    console.log(chalk.bold.cyan('╚════════════════════════════════════════╝\n'));

    await this.configure();
    await this.mainMenu();
  }

  /**
   * Configure the agent
   */
  async configure() {
    const hasOpenAI = !!process.env.OPENAI_API_KEY;
    const hasAnthropic = !!process.env.ANTHROPIC_API_KEY;

    if (!hasOpenAI && !hasAnthropic) {
      console.log(chalk.red('Error: No API keys found!'));
      console.log(chalk.yellow('Please set either OPENAI_API_KEY or ANTHROPIC_API_KEY in your .env file'));
      console.log(chalk.gray('Copy .env.example to .env and add your API key\n'));
      process.exit(1);
    }

    const answers = await inquirer.prompt([
      {
        type: 'list',
        name: 'provider',
        message: 'Select LLM provider:',
        choices: [
          ...(hasOpenAI ? [{ name: 'OpenAI (GPT-4)', value: 'openai' }] : []),
          ...(hasAnthropic ? [{ name: 'Anthropic (Claude)', value: 'anthropic' }] : [])
        ]
      },
      {
        type: 'input',
        name: 'workspaceDir',
        message: 'Workspace directory:',
        default: './workspace'
      },
      {
        type: 'number',
        name: 'maxIterations',
        message: 'Maximum iterations:',
        default: 50
      }
    ]);

    this.config = {
      llmProvider: answers.provider,
      apiKey: answers.provider === 'openai' ? process.env.OPENAI_API_KEY : process.env.ANTHROPIC_API_KEY,
      model: answers.provider === 'openai' ? 'gpt-4-turbo-preview' : 'claude-3-opus-20240229',
      workspaceDir: answers.workspaceDir,
      maxIterations: answers.maxIterations,
      verbose: true
    };

    // Create workspace directory if it doesn't exist
    try {
      await fs.mkdir(this.config.workspaceDir, { recursive: true });
    } catch (error) {
      // Directory already exists
    }

    console.log(chalk.green('\n✓ Configuration complete!\n'));
  }

  /**
   * Main menu
   */
  async mainMenu() {
    const { action } = await inquirer.prompt([
      {
        type: 'list',
        name: 'action',
        message: 'What would you like to do?',
        choices: [
          { name: '🚀 Start a new task', value: 'new' },
          { name: '📝 Run example tasks', value: 'examples' },
          { name: '⚙️  Reconfigure', value: 'config' },
          { name: '❌ Exit', value: 'exit' }
        ]
      }
    ]);

    switch (action) {
      case 'new':
        await this.runNewTask();
        break;
      case 'examples':
        await this.runExamples();
        break;
      case 'config':
        await this.configure();
        await this.mainMenu();
        break;
      case 'exit':
        console.log(chalk.cyan('\nGoodbye! 👋\n'));
        process.exit(0);
    }
  }

  /**
   * Run a new task
   */
  async runNewTask() {
    const { task } = await inquirer.prompt([
      {
        type: 'input',
        name: 'task',
        message: 'Describe the task:',
        validate: (input) => input.trim().length > 0 || 'Task description cannot be empty'
      }
    ]);

    console.log('\n');
    const spinner = ora('Initializing agent...').start();

    try {
      this.agent = new AIAgent(this.config);
      spinner.succeed('Agent initialized');

      console.log(chalk.gray('───────────────────────────────────────\n'));

      await this.agent.run(task, (progress) => {
        // Progress callback
        if (progress.toolCall === 'execute_command') {
          console.log(chalk.blue(`\n⚡ Executing command...`));
        }
      });

      console.log(chalk.gray('\n───────────────────────────────────────'));
      console.log(chalk.green('\n✓ Task completed!\n'));

    } catch (error) {
      spinner.fail('Error occurred');
      console.log(chalk.red(`\nError: ${error.message}\n`));
    }

    await this.mainMenu();
  }

  /**
   * Run example tasks
   */
  async runExamples() {
    const examples = [
      {
        name: 'Create a Hello World web server',
        value: 'Create a simple Node.js Express web server that responds with "Hello World" on port 3000. Include a package.json and instructions.'
      },
      {
        name: 'Build a Todo CLI app',
        value: 'Create a command-line todo list application in Node.js that can add, list, complete, and delete tasks. Store tasks in a JSON file.'
      },
      {
        name: 'Generate project documentation',
        value: 'Analyze all JavaScript files in the current directory and create a comprehensive README.md with project structure, features, and usage instructions.'
      },
      {
        name: 'Create a REST API',
        value: 'Build a REST API for a blog with endpoints for creating, reading, updating, and deleting posts. Use Express and in-memory storage.'
      },
      { name: '← Back to main menu', value: 'back' }
    ];

    const { example } = await inquirer.prompt([
      {
        type: 'list',
        name: 'example',
        message: 'Select an example task:',
        choices: examples
      }
    ]);

    if (example === 'back') {
      await this.mainMenu();
      return;
    }

    console.log('\n');
    const spinner = ora('Initializing agent...').start();

    try {
      this.agent = new AIAgent(this.config);
      spinner.succeed('Agent initialized');

      console.log(chalk.gray('───────────────────────────────────────\n'));

      await this.agent.run(example);

      console.log(chalk.gray('\n───────────────────────────────────────'));
      console.log(chalk.green('\n✓ Task completed!\n'));

    } catch (error) {
      spinner.fail('Error occurred');
      console.log(chalk.red(`\nError: ${error.message}\n`));
    }

    await this.mainMenu();
  }
}

// Run the CLI
const cli = new DevinAICLI();
cli.start().catch(error => {
  console.error(chalk.red('\nFatal error:'), error.message);
  process.exit(1);
});
