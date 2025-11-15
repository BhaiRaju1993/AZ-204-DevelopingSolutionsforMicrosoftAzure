import { ReadFileTool, WriteFileTool, ListDirectoryTool, CreateDirectoryTool, DeleteFileTool } from './filesystem.js';
import { ExecuteCommandTool, SearchInFilesTool } from './shell.js';

/**
 * Get all available tools
 */
export function getAllTools() {
  return [
    new ReadFileTool(),
    new WriteFileTool(),
    new ListDirectoryTool(),
    new CreateDirectoryTool(),
    new DeleteFileTool(),
    new ExecuteCommandTool(),
    new SearchInFilesTool()
  ];
}

/**
 * Get tool definitions for LLM function calling
 */
export function getToolDefinitions() {
  const tools = getAllTools();
  return tools.map(tool => tool.getDefinition());
}

/**
 * Execute a tool by name
 */
export async function executeTool(toolName, args) {
  const tools = getAllTools();
  const tool = tools.find(t => t.name === toolName);

  if (!tool) {
    throw new Error(`Tool not found: ${toolName}`);
  }

  tool.validateArgs(args);
  return await tool.execute(args);
}
