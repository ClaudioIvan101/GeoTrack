export interface Coordenada {
  lat: number;
  lng: number;
}

export interface Potrero {
  id: string;
  nombre: string;
  vertices: Coordenada[];
}

export interface PinLoRa {
  animalId: string;
  lat: number;
  lng: number;
  bateriaPct: number;
  ultimaLectura: string;
}
