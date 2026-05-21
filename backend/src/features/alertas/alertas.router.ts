import { Router } from 'express';
import { listAlertas } from './alertas.service.js';

export const alertasRouter = Router();

alertasRouter.get('/', (req, res) => {
  res.json(
    listAlertas(req.query.severidad as string | undefined)
  );
});
