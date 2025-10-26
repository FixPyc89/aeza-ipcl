// routes/taskRoutes.js
import { Router } from 'express';
import { createTask } from '../controllers/taskController.js';
const router = Router();

router.post('/', createTask);
// router.get('/:id', getTaskById)  // ← твой существующий GET

export default router;
