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
  conditionIds: vine.array(vine.number().exists({ table: 'conditions', column: 'id' })).optional(),
  allergyIds: vine.array(vine.number().exists({ table: 'allergies', column: 'id' })).optional(),
})
