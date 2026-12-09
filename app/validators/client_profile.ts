import vine from '@vinejs/vine'

/**
 * Perfil del cliente: objetivo (FK, select), condiciones medicas y
 * alergias (FKs, multiselect via checkboxes), altura. El peso NO va
 * aqui: se registra aparte en weight_logs (ver validators/weight_log.ts)
 * porque se actualiza periodicamente y necesita historico.
 */
export const updateClientProfileValidator = vine.create({
  objectiveId: vine.number().exists({ table: 'objectives', column: 'id' }),
  heightCm: vine.number().positive().max(300),
  // Peso meta: opcional (sin el no se puede calcular la proyeccion, pero
  // el resto del perfil si funciona sin el).
  targetWeightKg: vine.number().positive().max(500).optional(),
  conditionIds: vine.array(vine.number().exists({ table: 'conditions', column: 'id' })).optional(),
  allergyIds: vine.array(vine.number().exists({ table: 'allergies', column: 'id' })).optional(),
})
