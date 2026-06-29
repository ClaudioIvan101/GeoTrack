# Plan de Refactorización: De "Registrar Perímetro" a "Registrar Potrero"

Este plan detalla los pasos para cambiar la terminología de "perímetro" a "potrero" en la interfaz del socio (dueño) y asegurar que el trazado de potreros se realice obligatoriamente dentro del perímetro principal configurado previamente por el administrador.

---

## 1. Modificaciones de Terminología en las Pantallas de Socio

### `app/(tabs)/settings.tsx`
- Cambiar la opción de menú "Potreros y Lotes" de:
  `Ver y administrar perímetros` a `Ver y administrar potreros`

### `app/geofences/index.tsx` (Lista de Potreros)
- Cambiar el título del encabezado de `"Lista de Lotes"` a `"Lista de Potreros"`.
- Cambiar el texto `"Tus Potreros y Lotes"` a `"Tus Potreros"`.
- Cambiar el botón `"Crear Perímetro"` a `"Registrar Potrero"`.
- Cambiar el texto del estado vacío `"No hay lotes creados"` a `"No hay potreros creados"`.
- Cambiar `"Crea tu primer potrero para monitorear el ganado."` a `"Registra tu primer potrero para monitorear el ganado."`.

### `app/geofences/new.tsx` (Trazado de Nuevo Potrero)
- Cambiar el título de pantalla de `"Nueva geocerca"` a `"Registrar Potrero"`.
- Cambiar el texto del hero de `"Nueva geocerca"` a `"Registrar Potrero"`.
- Cambiar `"Dibuja el contorno y completa la ficha del potrero."` a `"Dibuja el contorno dentro del perímetro de tu estancia."`.
- Cambiar el estado del pill `"Perímetro listo"` a `"Potrero listo"`.
- Cambiar el botón `"Guardar geocerca"` a `"Guardar Potrero"`.
- Cambiar los títulos y descripciones de los modales de confirmación:
  - `"Cancelar registro. Se perderá el dibujo actual de la geocerca."` a `"Cancelar registro. Se perderá el dibujo actual del potrero."`.
  - `"Guardar geocerca. Se registrará el perímetro con los vértices marcados."` a `"Guardar Potrero. Se registrará el potrero con los límites marcados."`.
  - `"El nuevo lote ya quedó registrado..."` a `"El nuevo potrero ya quedó registrado..."`.

### `app/geofences/[id].tsx` (Detalle de Potrero)
- Cambiar el título de `"Detalle de Lote"` a `"Detalle de Potrero"`.
- Cambiar `"Perímetro Local"` a `"Potrero Local"`.
- Cambiar `"Detalles del Perímetro"` a `"Detalles del Potrero"`.
- Cambiar `"ID de Geocerca"` a `"ID de Potrero"`.

---

## 2. Integración y Validación del Perímetro de la Estancia en `app/geofences/new.tsx`

Para que el socio dibuje potreros dentro de su perímetro asignado, la pantalla de dibujo debe:
1. **Cargar la geometría real de la estancia**:
   - Obtener el ID de la estancia seleccionada desde `getJsonStorage('geotrack/selectedEstablishment')`.
   - Llamar a `loadEstanciaMap(estanciaId, tenantId)` para recuperar el perímetro (`data.perimeter`) y los potreros existentes (`data.potreros`).
2. **Centrar el mapa en la estancia**:
   - Si existe un perímetro principal guardado por el administrador, inicializar la región del mapa centrada en el centroide de dicho perímetro usando `getInitialRegion(perimeterPoints)`.
3. **Dibujar el perímetro principal como guía**:
   - Renderizar el perímetro principal en el `MapView` como un `<Polygon>` con borde blanco o amarillo punteado (`strokeColor="#7D491C"`, `strokeWidth={2}`, `fillColor="rgba(125,73,28,0.03)"`) para servir de guía física al usuario.
4. **Validación espacial al guardar**:
   - Al presionar "Guardar Potrero", invocar la función `validatePotrero` desde `@/features/estancia-map/geo.ts`.
   - Si los vértices marcados no están completamente contenidos dentro del perímetro principal, mostrar un mensaje de error claro en pantalla: *"El potrero debe quedar completamente dentro del perímetro de la estancia."* y detener el guardado.
   - Si se superpone con un potrero existente, mostrar *"Este potrero se superpone con otro potrero existente."*.

---

## 3. Persistencia Real en la Base de Datos (Supabase)

- En lugar de guardar únicamente en el almacenamiento local (`addPerimeter`), llamar a la función de servicio `savePotrero` importada de `@/features/estancia-map/estanciaMap.service.ts` para persistir el nuevo potrero directamente en Supabase.
- De esta manera, el potrero será visible tanto en el mapa satelital del dueño como en el panel de control del administrador de forma inmediata.
