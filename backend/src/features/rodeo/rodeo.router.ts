import { Router } from 'express';
import { getAnimal, listAnimalesResponse, vincularSensor } from './rodeo.service.js';

export const rodeoRouter = Router();

rodeoRouter.get('/animales', (req, res) => {
  res.json(
    listAnimalesResponse({
      lote: req.query.lote as string | undefined,
      categoria: req.query.categoria as string | undefined,
    })
  );
});

rodeoRouter.get('/animales/:id', (req, res) => {
  const animal = getAnimal(req.params.id);
  if (!animal) {
    res.status(404).json({ error: 'Animal no encontrado' });
    return;
  }
  res.json(animal);
});

rodeoRouter.patch('/animales/:id/sensor', (req, res) => {
  const { sensorLoRaId } = req.body as { sensorLoRaId?: string };
  if (!sensorLoRaId?.trim()) {
    res.status(400).json({ error: 'sensorLoRaId es requerido' });
    return;
  }
  const animal = vincularSensor(req.params.id, sensorLoRaId.trim());
  if (!animal) {
    res.status(404).json({ error: 'Animal no encontrado' });
    return;
  }
  res.json(animal);
});
