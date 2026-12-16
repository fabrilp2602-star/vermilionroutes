import type { ZonaId } from './zonas';

/**
 * Una foto por zona, mostrada solo en el primer bloque de esa zona.
 * Son miniaturas extraidas de los PDF originales (imagenes/estudios-originales); derechos pendientes de revision.
 */
export const FOTO_ZONA: Partial<Record<ZonaId, string>> = {
  quito:    '/images/destinations/ecuador-continental/basilica-voto-nacional-centro-quito-ecuador-768x512.jpg',
  otavalo:  '/images/destinations/ecuador-continental/ecu1.jpg',
  amazonia: '/images/destinations/amazonia/16as-14-1.jpg',
  galapagos: '/images/destinations/galapagos/bloggala1.jpg',
};
