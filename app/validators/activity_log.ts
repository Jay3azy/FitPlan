import vine from '@vinejs/vine'

/**
 * Registro de pasos del cliente. loggedAt es opcional: si no llega, el
 * controlador usa la fecha de hoy. Un registro por dia (ver unique en la
 * migracion de activity_logs) - si ya existe uno para ese dia, se
 * actualiza en vez de duplicarse.
 */
export const createActivityLogValidator = vine.create({
  steps: vine.number().min(0).max(100000),
  loggedAt: vine.date().optional(),
})
