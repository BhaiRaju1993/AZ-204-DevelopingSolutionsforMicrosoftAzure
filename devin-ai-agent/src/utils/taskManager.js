/**
 * Task Manager for tracking agent tasks and progress
 */
export class TaskManager {
  constructor() {
    this.tasks = [];
    this.currentTaskId = null;
  }

  /**
   * Add a new task
   */
  addTask(description, metadata = {}) {
    const task = {
      id: this.tasks.length + 1,
      description,
      status: 'pending',
      metadata,
      createdAt: new Date(),
      startedAt: null,
      completedAt: null,
      result: null,
      subtasks: []
    };

    this.tasks.push(task);
    return task;
  }

  /**
   * Start working on a task
   */
  startTask(taskId) {
    const task = this.getTask(taskId);
    if (task) {
      task.status = 'in_progress';
      task.startedAt = new Date();
      this.currentTaskId = taskId;
    }
    return task;
  }

  /**
   * Complete a task
   */
  completeTask(taskId, result = null) {
    const task = this.getTask(taskId);
    if (task) {
      task.status = 'completed';
      task.completedAt = new Date();
      task.result = result;

      if (this.currentTaskId === taskId) {
        this.currentTaskId = null;
      }
    }
    return task;
  }

  /**
   * Fail a task
   */
  failTask(taskId, error) {
    const task = this.getTask(taskId);
    if (task) {
      task.status = 'failed';
      task.completedAt = new Date();
      task.error = error;

      if (this.currentTaskId === taskId) {
        this.currentTaskId = null;
      }
    }
    return task;
  }

  /**
   * Add a subtask to an existing task
   */
  addSubtask(parentTaskId, description) {
    const parentTask = this.getTask(parentTaskId);
    if (parentTask) {
      const subtask = {
        id: `${parentTaskId}.${parentTask.subtasks.length + 1}`,
        description,
        status: 'pending',
        createdAt: new Date()
      };
      parentTask.subtasks.push(subtask);
      return subtask;
    }
    return null;
  }

  /**
   * Get a task by ID
   */
  getTask(taskId) {
    return this.tasks.find(t => t.id === taskId);
  }

  /**
   * Get current task
   */
  getCurrentTask() {
    return this.currentTaskId ? this.getTask(this.currentTaskId) : null;
  }

  /**
   * Get all tasks
   */
  getAllTasks() {
    return this.tasks;
  }

  /**
   * Get pending tasks
   */
  getPendingTasks() {
    return this.tasks.filter(t => t.status === 'pending');
  }

  /**
   * Get task summary
   */
  getSummary() {
    const total = this.tasks.length;
    const pending = this.tasks.filter(t => t.status === 'pending').length;
    const inProgress = this.tasks.filter(t => t.status === 'in_progress').length;
    const completed = this.tasks.filter(t => t.status === 'completed').length;
    const failed = this.tasks.filter(t => t.status === 'failed').length;

    return {
      total,
      pending,
      inProgress,
      completed,
      failed,
      completionRate: total > 0 ? (completed / total * 100).toFixed(1) : 0
    };
  }

  /**
   * Format tasks for display
   */
  formatTasks() {
    return this.tasks.map(task => {
      const duration = task.completedAt && task.startedAt
        ? ((task.completedAt - task.startedAt) / 1000).toFixed(2) + 's'
        : 'N/A';

      return {
        id: task.id,
        status: task.status,
        description: task.description,
        duration,
        subtasks: task.subtasks.length
      };
    });
  }
}
