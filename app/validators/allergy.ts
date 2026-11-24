import vine from '@vinejs/vine'
import type { DatabaseQueryBuilderContract } from '@adonisjs/lucid/types/querybuilder'

export const createAllergyValidator = vine.create({
  code: vine.string().trim().maxLength(20).unique({ table: 'allergies', column: 'code' }),
  name: vine.string().trim().maxLength(50),
  description: vine.string().trim().maxLength(200).optional(),
})

export const updateAllergyValidator = (allergyId: number) =>
  vine.create({
    code: vine
      .string()
      .trim()
      .maxLength(20)
      .unique({
        table: 'allergies',
        column: 'code',
        filter: (db: DatabaseQueryBuilderContract) => { db.whereNot('id', allergyId) },
      }),
    name: vine.string().trim().maxLength(50),
    description: vine.string().trim().maxLength(200).optional(),
  })
