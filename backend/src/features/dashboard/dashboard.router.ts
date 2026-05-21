import { Router } from 'express';
import { getDashboardStats } from './dashboard.service.js';

export const dashboardRouter = Router();

dashboardRouter.get('/stats', (_req, res) => {
  res.json(getDashboardStats());
});
