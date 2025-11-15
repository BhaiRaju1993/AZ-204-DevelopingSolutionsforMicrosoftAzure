import { Tool } from './base.js';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * Tool to execute shell commands
 */
export class ExecuteCommandTool extends Tool {
  constructor() {
    super(
      'execute_command',
      'Execute a shell command in the workspace directory',
      {
        type: 'object',
        properties: {
          command: {
            type: 'string',
            description: 'The shell command to execute'
          },
          workingDirectory: {
            type: 'string',
            description: 'Optional working directory for the command'
          }
        },
        required: ['command']
      }
    );
  }

  async execute({ command, workingDirectory }) {
    try {
      const options = {
        maxBuffer: 1024 * 1024 * 10, // 10MB buffer
        timeout: 60000 // 60 second timeout
      };

      if (workingDirectory) {
        options.cwd = workingDirectory;
      }

      const { stdout, stderr } = await execAsync(command, options);

      return {
        success: true,
        stdout: stdout.trim(),
        stderr: stderr.trim(),
        message: `Command executed successfully: ${command}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        stdout: error.stdout?.trim() || '',
        stderr: error.stderr?.trim() || '',
        exitCode: error.code,
        message: `Command failed: ${command}`
      };
    }
  }
}

/**
 * Tool to search for text in files (using grep)
 */
export class SearchInFilesTool extends Tool {
  constructor() {
    super(
      'search_in_files',
      'Search for a pattern in files using grep',
      {
        type: 'object',
        properties: {
          pattern: {
            type: 'string',
            description: 'The search pattern (regex supported)'
          },
          path: {
            type: 'string',
            description: 'The directory or file to search in'
          },
          filePattern: {
            type: 'string',
            description: 'Optional file pattern to filter (e.g., "*.js")'
          }
        },
        required: ['pattern', 'path']
      }
    );
  }

  async execute({ pattern, path, filePattern }) {
    try {
      let command = `grep -r -n "${pattern}" "${path}"`;

      if (filePattern) {
        command = `grep -r -n --include="${filePattern}" "${pattern}" "${path}"`;
      }

      const { stdout, stderr } = await execAsync(command, {
        maxBuffer: 1024 * 1024 * 10
      });

      return {
        success: true,
        results: stdout.trim(),
        message: `Found matches for "${pattern}"`
      };
    } catch (error) {
      // grep returns exit code 1 when no matches found
      if (error.code === 1) {
        return {
          success: true,
          results: '',
          message: `No matches found for "${pattern}"`
        };
      }

      return {
        success: false,
        error: error.message,
        message: `Search failed: ${error.message}`
      };
    }
  }
}
