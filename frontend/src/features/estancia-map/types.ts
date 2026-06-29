export type LatLngPoint = {
  latitude: number;
  longitude: number;
};

export type GeoJsonPolygon = {
  type: 'Polygon';
  coordinates: number[][][];
};

export type EstanciaPerimeter = {
  id: string;
  tenantId: string;
  estanciaId: string;
  coordinates: GeoJsonPolygon;
  createdBy?: string | null;
  updatedBy?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type Potrero = {
  id: string;
  tenantId: string;
  estanciaId: string;
  nombre: string;
  coordinates: GeoJsonPolygon;
  estado: 'activo' | 'inactivo';
  createdBy?: string | null;
  updatedBy?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type EstanciaMapData = {
  perimeter: EstanciaPerimeter | null;
  potreros: Potrero[];
};

export type Tenant = {
  id: string;
  nombre: string;
  estado: 'activo' | 'inactivo';
};

export type EditorMode = 'ver' | 'dibujar-perimetro' | 'editar-perimetro' | 'dibujar-potrero' | 'editar-potrero';

export type GeometryValidation = {
  valid: boolean;
  message?: string;
};
