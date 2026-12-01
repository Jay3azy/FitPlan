import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import Food from '#models/food'

/**
 * Una entrada del diario de comidas: "comi X gramos de este alimento,
 * este dia". Las calorias/macros no se guardan aqui, se calculan al
 * vuelo a partir de food.* (por 100g) x grams/100, para reflejar
 * siempre el dato mas reciente del catalogo de Alimentos.
 */
export default class MealLog extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @column()
  declare foodId: number

  @belongsTo(() => Food)
  declare food: BelongsTo<typeof Food>

  @column()
  declare grams: number

  @column.date()
  declare consumedAt: DateTime

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  /**
   * Factor de escala respecto a la porcion base de 100g del alimento.
   */
  get scale() {
    return this.grams / 100
  }
}
