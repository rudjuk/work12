import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { TasksListPage } from './TasksListPage';
import { TaskService } from '../api';
import { TaskInterface } from '../types';

const mockGetTasks = vi.fn();

// Mock the TaskService
vi.mock('../api', () => ({
  TaskService: class {
    getTasks = mockGetTasks;
  },
}));

const mockTasks: TaskInterface[] = [
  {
    id: '1',
    title: 'Test Task 1',
    description: 'Test Description 1',
    status: 'todo',
    priority: 'normal',
    deadline: null,
    typeTask: 'Task',
    createdAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: '2',
    title: 'Test Task 2',
    description: 'Test Description 2',
    status: 'in-progress',
    priority: 'high',
    deadline: '2024-12-31',
    typeTask: 'Task',
    createdAt: '2024-01-02T00:00:00.000Z',
  },
];

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('TasksListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should display loading state initially', () => {
    mockGetTasks.mockImplementation(() => new Promise(() => {})); // Never resolves

    renderWithRouter(<TasksListPage />);

    expect(screen.getByText('Завантаження...')).toBeInTheDocument();
  });

  it('should display tasks correctly with all required fields', async () => {
    mockGetTasks.mockResolvedValue(mockTasks);

    renderWithRouter(<TasksListPage />);

    await waitFor(() => {
      expect(screen.getByText('Test Task 1')).toBeInTheDocument();
      expect(screen.getByText('Test Task 2')).toBeInTheDocument();
    });

    // Check that all required fields are present
    expect(screen.getByText('Test Description 1')).toBeInTheDocument();
    expect(screen.getByText('Test Description 2')).toBeInTheDocument();
    
    // Check status labels
    expect(screen.getByText('To Do')).toBeInTheDocument();
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    
    // Check priority labels
    expect(screen.getByText('Нормальний')).toBeInTheDocument();
    expect(screen.getByText('Високий')).toBeInTheDocument();
  });

  it('should display empty state when tasks list is empty', async () => {
    mockGetTasks.mockResolvedValue([]);

    renderWithRouter(<TasksListPage />);

    await waitFor(() => {
      expect(screen.getByText('Немає завдань. Створіть перше завдання!')).toBeInTheDocument();
    });
  });

  it('should display error message when there is an error', async () => {
    const errorMessage = 'Помилка завантаження';
    mockGetTasks.mockRejectedValue(new Error(errorMessage));

    renderWithRouter(<TasksListPage />);

    await waitFor(() => {
      expect(screen.getByText(/Помилка завантаження завдань/)).toBeInTheDocument();
      const errorDiv = screen.getByText(/Помилка завантаження завдань/).closest('.error');
      expect(errorDiv).toHaveTextContent(errorMessage);
    });
  });

  it('should display create task button', async () => {
    mockGetTasks.mockResolvedValue(mockTasks);

    renderWithRouter(<TasksListPage />);

    await waitFor(() => {
      const createButton = screen.getByText('Створити завдання');
      expect(createButton).toBeInTheDocument();
      expect(createButton.closest('a')).toHaveAttribute('href', '/tasks/create');
    });
  });
});

