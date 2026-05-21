import { Router } from 'express';
import { dashboardRouter } from '../features/dashboard/dashboard.router.js';
import { rodeoRouter } from '../features/rodeo/rodeo.router.js';
import { mapaRouter } from '../features/mapa-geocerca/mapa.router.js';
import { alertasRouter } from '../features/alertas/alertas.router.js';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ ok: true, servicio: 'y-alerta-api', version: '1.0.0' });
});

apiRouter.use('/dashboard', dashboardRouter);
apiRouter.use('/rodeo', rodeoRouter);
apiRouter.use('/mapa', mapaRouter);
apiRouter.use('/alertas', alertasRouter);
