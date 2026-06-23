import { useState, useEffect } from 'react';
import { Alerta } from '../types/alerta.types';

const mockAlertas: Alerta[] = [
  {
    id: '1',
    tipo: 'perimetro',
    titulo: 'Toro 07 — Don Ángel',
    animalId: 'SF-323',
    descripcion: 'Animal fuera del perímetro asignado',
    timestamp: 'Hace 15 min',
    leida: false,
  },
  {
    id: '2',
    tipo: 'perimetro',
    titulo: 'Vaca Angus (H)',
    animalId: 'SF-022',
    descripcion: 'Cruzó el alambrado virtual — Lote Norte',
    timestamp: 'Hace 45 min',
    leida: false,
  },
  {
    id: '3',
    tipo: 'bateria',
    titulo: 'Toro Hereford (M)',
    animalId: 'SF-009',
    descripcion: 'Batería crítica: 12% restante',
    timestamp: 'Hace 2 horas',
    leida: false,
  },
  {
    id: '4',
    tipo: 'veterinaria',
    titulo: 'Vaquillona Brangus',
    animalId: 'SF-150',
    descripcion: 'Alerta de celo detectada',
    timestamp: 'Hace 3 horas',
    leida: true,
  },
];

export const useAlerts = () => {
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simula la obtención de datos
    setTimeout(() => {
      setAlertas(mockAlertas);
      setLoading(false);
    }, 500);
  }, []);

  const unreadCount = alertas.filter(a => !a.leida).length;

  return { alertas, loading, unreadCount };
};
