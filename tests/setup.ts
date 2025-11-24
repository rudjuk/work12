import { sequelize, Task, User } from '../models/index.js';
import * as fs from 'fs';
import * as path from 'path';

const testDbPath = path.resolve(process.cwd(), 'test-database.sqlite');

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.TEST_DB_PATH = testDbPath;

  if (fs.existsSync(testDbPath)) {
    fs.unlinkSync(testDbPath);
  }

  await sequelize.authenticate();
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await Task.destroy({ where: {}, truncate: true, cascade: true });
  await User.destroy({ where: {}, truncate: true, cascade: true });
  await sequelize.close();

  if (fs.existsSync(testDbPath)) {
    fs.unlinkSync(testDbPath);
  }
});

beforeEach(async () => {
  await Task.destroy({ where: {}, truncate: true, cascade: true });
  await User.destroy({ where: {}, truncate: true, cascade: true });
});

