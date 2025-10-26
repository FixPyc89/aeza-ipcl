import { Router } from 'express';
import { createTask, getTask, submitResult, listTasks } from '../controllers/taskController.js';

const r = Router();

r.get('/tasks', listTasks);
r.post('/tasks', createTask);
r.get('/tasks/:id', getTask);
r.post('/results', submitResult);

export default r;
