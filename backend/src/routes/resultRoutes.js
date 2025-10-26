import express from 'express';
import { receiveResult } from '../controllers/resultController.js';
const router = express.Router();

router.post('/', receiveResult);

export default router;
