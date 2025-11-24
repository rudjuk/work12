import { Task as TaskType, CreateTaskDto, UpdateTaskDto, TaskQueryParams } from '../types/task.types.js';
import { Task, User } from '../models/index.js';
import { Op } from 'sequelize';

class TaskService {
  private mapTaskToDto(task: Task): TaskType {
    return {
      id: task.id.toString(),
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      deadline: task.deadline,
      assigneeId: task.assigneeId,
      assignee: task.assignee
        ? {
            id: task.assignee.id,
            name: task.assignee.name,
            email: task.assignee.email,
          }
        : null,
      createdAt: task.createdAt.toISOString(),
    };
  }

  async getAllTasks(queryParams?: TaskQueryParams): Promise<TaskType[]> {
    const where: any = {};

    if (queryParams) {
      if (queryParams.status) {
        where.status = queryParams.status;
      }

      if (queryParams.priority) {
        where.priority = queryParams.priority;
      }

      if (queryParams.createdAt) {
        const date = new Date(queryParams.createdAt);
        const startOfDay = new Date(date.setHours(0, 0, 0, 0));
        const endOfDay = new Date(date.setHours(23, 59, 59, 999));
        where.createdAt = {
          [Op.between]: [startOfDay, endOfDay],
        };
      }
    }

    const tasks = await Task.findAll({
      where,
      include: [
        {
          model: User,
          as: 'assignee',
          required: false,
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    return tasks.map((task) => this.mapTaskToDto(task));
  }

  async getTaskById(id: string): Promise<TaskType | null> {
    const taskId = parseInt(id, 10);
    if (isNaN(taskId)) {
      return null;
    }

    const task = await Task.findByPk(taskId, {
      include: [
        {
          model: User,
          as: 'assignee',
          required: false,
        },
      ],
    });

    if (!task) {
      return null;
    }

    return this.mapTaskToDto(task);
  }

  async createTask(createTaskDto: CreateTaskDto): Promise<TaskType> {
    const task = await Task.create({
      title: createTaskDto.title,
      description: createTaskDto.description,
      status: createTaskDto.status,
      priority: createTaskDto.priority,
      deadline: createTaskDto.deadline,
      assigneeId: createTaskDto.assigneeId || null,
    });

    const taskWithAssignee = await Task.findByPk(task.id, {
      include: [
        {
          model: User,
          as: 'assignee',
          required: false,
        },
      ],
    });

    return this.mapTaskToDto(taskWithAssignee!);
  }

  async updateTask(id: string, updateTaskDto: UpdateTaskDto): Promise<TaskType | null> {
    const taskId = parseInt(id, 10);
    if (isNaN(taskId)) {
      return null;
    }

    const task = await Task.findByPk(taskId);
    if (!task) {
      return null;
    }

    await task.update({
      title: updateTaskDto.title,
      description: updateTaskDto.description,
      status: updateTaskDto.status,
      priority: updateTaskDto.priority,
      deadline: updateTaskDto.deadline,
      assigneeId: updateTaskDto.assigneeId !== undefined ? updateTaskDto.assigneeId : task.assigneeId,
    });

    const updatedTask = await Task.findByPk(taskId, {
      include: [
        {
          model: User,
          as: 'assignee',
          required: false,
        },
      ],
    });

    return this.mapTaskToDto(updatedTask!);
  }

  async deleteTask(id: string): Promise<boolean> {
    const taskId = parseInt(id, 10);
    if (isNaN(taskId)) {
      return false;
    }

    const task = await Task.findByPk(taskId);
    if (!task) {
      return false;
    }

    await task.destroy();
    return true;
  }
}

export const taskService = new TaskService();
