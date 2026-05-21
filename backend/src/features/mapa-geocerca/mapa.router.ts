import { Router } from 'express';
import { getTracking, listPotreros } from './mapa.service.js';

export const mapaRouter = Router();

mapaRouter.get('/potreros', (_req, res) => {
  res.json(listPotreros());
});

mapaRouter.get('/tracking', (req, res) => {
  const potreroId = req.query.potreroId as string | undefined;
  res.json(getTracking(potreroId));
});
