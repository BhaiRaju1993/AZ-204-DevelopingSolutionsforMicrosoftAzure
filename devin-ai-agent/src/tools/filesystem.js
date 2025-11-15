import { Tool } from './base.js';
import fs from 'fs/promises';
import path from 'path';

/**
 * Tool to read file contents
 */
export class ReadFileTool extends Tool {
  constructor() {
    super(
      'read_file',
      'Read the contents of a file',
      {
        type: 'object',
        properties: {
          path: {
            type: 'string',
            description: 'The path to the file to read'
          }
        },
        required: ['path']
      }
    );
  }

  async execute({ path: filePath }) {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return {
        success: true,
        content,
        message: `Successfully read ${filePath}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: `Failed to read ${filePath}: ${error.message}`
      };
    }
  }
}

/**
 * Tool to write file contents
 */
export class WriteFileTool extends Tool {
  constructor() {
    super(
      'write_file',
      'Write content to a file (creates directories if needed)',
      {
        type: 'object',
        properties: {
          path: {
            type: 'string',
            description: 'The path to the file to write'
          },
          content: {
            type: 'string',
            description: 'The content to write to the file'
          }
        },
        required: ['path', 'content']
      }
    );
  }

  async execute({ path: filePath, content }) {
    try {
      const dir = path.dirname(filePath);
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(filePath, content, 'utf-8');
      return {
        success: true,
        message: `Successfully wrote to ${filePath}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: `Failed to write ${filePath}: ${error.message}`
      };
    }
  }
}

/**
 * Tool to list directory contents
 */
export class ListDirectoryTool extends Tool {
  constructor() {
    super(
      'list_directory',
      'List contents of a directory',
      {
        type: 'object',
        properties: {
          path: {
            type: 'string',
            description: 'The path to the directory to list'
          }
        },
        required: ['path']
      }
    );
  }

  async execute({ path: dirPath }) {
    try {
      const entries = await fs.readdir(dirPath, { withFileTypes: true });
      const items = entries.map(entry => ({
        name: entry.name,
        type: entry.isDirectory() ? 'directory' : 'file',
        path: path.join(dirPath, entry.name)
      }));
      return {
        success: true,
        items,
        message: `Successfully listed ${dirPath}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: `Failed to list ${dirPath}: ${error.message}`
      };
    }
  }
}

/**
 * Tool to create a directory
 */
export class CreateDirectoryTool extends Tool {
  constructor() {
    super(
      'create_directory',
      'Create a new directory (creates parent directories if needed)',
      {
        type: 'object',
        properties: {
          path: {
            type: 'string',
            description: 'The path to the directory to create'
          }
        },
        required: ['path']
      }
    );
  }

  async execute({ path: dirPath }) {
    try {
      await fs.mkdir(dirPath, { recursive: true });
      return {
        success: true,
        message: `Successfully created directory ${dirPath}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: `Failed to create directory ${dirPath}: ${error.message}`
      };
    }
  }
}

/**
 * Tool to delete a file
 */
export class DeleteFileTool extends Tool {
  constructor() {
    super(
      'delete_file',
      'Delete a file',
      {
        type: 'object',
        properties: {
          path: {
            type: 'string',
            description: 'The path to the file to delete'
          }
        },
        required: ['path']
      }
    );
  }

  async execute({ path: filePath }) {
    try {
      await fs.unlink(filePath);
      return {
        success: true,
        message: `Successfully deleted ${filePath}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: `Failed to delete ${filePath}: ${error.message}`
      };
    }
  }
}
