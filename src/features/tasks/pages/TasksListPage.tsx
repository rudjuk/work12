import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TaskService } from '../api';
import { TaskInterface } from '../types';
import { TaskCard } from '../components/TaskCard';
import './TasksListPage.css';

export function TasksListPage() {
  const [tasks, setTasks] = useState<TaskInterface[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const taskService = new TaskService();

  const loadTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const tasksData = await taskService.getTasks();
      setTasks(tasksData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Невідома помилка завантаження завдань'
      );
      console.error('Помилка завантаження завдань:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  if (loading) {
    return (
      <div className="tasks-section">
        <h2>Список завдань</h2>
        <div className="loading">Завантаження...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tasks-section">
        <h2>Список завдань</h2>
        <div className="error">
          Помилка завантаження завдань: {error}
          <br />
          <br />
          Переконайтеся, що json-server запущений на порту 3000.
          <br />
          Запустіть: <code>npm run server</code>
        </div>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="tasks-section">
        <div className="tasks-header">
          <h2>Список завдань</h2>
          <Link to="/tasks/create" className="create-button">
            Створити завдання
          </Link>
        </div>
        <div className="empty">Немає завдань. Створіть перше завдання!</div>
      </div>
    );
  }

  return (
    <div className="tasks-section">
      <div className="tasks-header">
        <h2>Список завдань</h2>
        <Link to="/tasks/create" className="create-button">
          Створити завдання
        </Link>
      </div>
      <div className="tasks-list">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </div>
    </div>
  );
}

