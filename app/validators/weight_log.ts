import vine from '@vinejs/vine'

/**
 * Registro de peso del cliente. recordedAt es opcional: si no llega,
 * el controlador usa la fecha de hoy. Un registro por dia (ver unique
 * en la migracion de weight_logs) - si ya existe uno para ese dia, se
 * actualiza en vez de duplicarse.
 */
export const createWeightLogValidator = vine.create({
  weightKg: vine.number().positive().max(500),
  recordedAt: vine.date().optional(),
})
