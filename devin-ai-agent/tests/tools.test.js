/**
 * Basic tests for tool system
 * Run with: node --test tests/tools.test.js
 */

import { test } from 'node:test';
import assert from 'node:assert';
import { ReadFileTool, WriteFileTool, CreateDirectoryTool } from '../src/tools/filesystem.js';
import { ExecuteCommandTool } from '../src/tools/shell.js';
import { getAllTools, getToolDefinitions, executeTool } from '../src/tools/index.js';
import fs from 'fs/promises';
import path from 'path';

const TEST_DIR = './test-workspace';

// Setup
test('setup test directory', async () => {
  await fs.mkdir(TEST_DIR, { recursive: true });
});

// Tool Registry Tests
test('getAllTools returns array of tools', () => {
  const tools = getAllTools();
  assert.ok(Array.isArray(tools));
  assert.ok(tools.length > 0);
  assert.ok(tools.every(t => typeof t.execute === 'function'));
});

test('getToolDefinitions returns function definitions', () => {
  const definitions = getToolDefinitions();
  assert.ok(Array.isArray(definitions));
  assert.ok(definitions.every(d => d.type === 'function'));
  assert.ok(definitions.every(d => d.function.name));
});

// File System Tool Tests
test('WriteFileTool creates a file', async () => {
  const tool = new WriteFileTool();
  const testFile = path.join(TEST_DIR, 'test.txt');
  const result = await tool.execute({
    path: testFile,
    content: 'Hello, World!'
  });

  assert.strictEqual(result.success, true);
  const content = await fs.readFile(testFile, 'utf-8');
  assert.strictEqual(content, 'Hello, World!');
});

test('ReadFileTool reads a file', async () => {
  const tool = new ReadFileTool();
  const testFile = path.join(TEST_DIR, 'test.txt');

  const result = await tool.execute({ path: testFile });

  assert.strictEqual(result.success, true);
  assert.strictEqual(result.content, 'Hello, World!');
});

test('ReadFileTool handles missing file', async () => {
  const tool = new ReadFileTool();
  const result = await tool.execute({
    path: path.join(TEST_DIR, 'nonexistent.txt')
  });

  assert.strictEqual(result.success, false);
  assert.ok(result.error);
});

test('CreateDirectoryTool creates directory', async () => {
  const tool = new CreateDirectoryTool();
  const testDir = path.join(TEST_DIR, 'subdir');

  const result = await tool.execute({ path: testDir });

  assert.strictEqual(result.success, true);
  const stats = await fs.stat(testDir);
  assert.ok(stats.isDirectory());
});

// Shell Tool Tests
test('ExecuteCommandTool runs simple command', async () => {
  const tool = new ExecuteCommandTool();
  const result = await tool.execute({
    command: 'echo "test"'
  });

  assert.strictEqual(result.success, true);
  assert.ok(result.stdout.includes('test'));
});

test('ExecuteCommandTool handles command failure', async () => {
  const tool = new ExecuteCommandTool();
  const result = await tool.execute({
    command: 'nonexistentcommand123'
  });

  assert.strictEqual(result.success, false);
  assert.ok(result.error);
});

// Tool Execution via Registry
test('executeTool executes tool by name', async () => {
  const testFile = path.join(TEST_DIR, 'registry-test.txt');
  const result = await executeTool('write_file', {
    path: testFile,
    content: 'Registry test'
  });

  assert.strictEqual(result.success, true);

  const readResult = await executeTool('read_file', {
    path: testFile
  });

  assert.strictEqual(readResult.success, true);
  assert.strictEqual(readResult.content, 'Registry test');
});

test('executeTool throws for unknown tool', async () => {
  await assert.rejects(
    async () => {
      await executeTool('nonexistent_tool', {});
    },
    /Tool not found/
  );
});

// Cleanup
test('cleanup test directory', async () => {
  await fs.rm(TEST_DIR, { recursive: true, force: true });
});
