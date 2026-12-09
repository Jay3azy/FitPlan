import { DateTime } from 'luxon'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { BaseModel, column, belongsTo, manyToMany, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, ManyToMany, HasMany } from '@adonisjs/lucid/types/relations'
import Role from '#models/role'
import Objective from '#models/objective'
import Condition from '#models/condition'
import Allergy from '#models/allergy'
import WeightLog from '#models/weight_log'
import MealLog from '#models/meal_log'
import ActivityLog from '#models/activity_log'

const AuthFinder = withAuthFinder(() => hash.use('scrypt'), {
  uids: ['email'],
  passwordColumnName: 'password',
})

export default class User extends compose(BaseModel, AuthFinder) {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare email: string

  @column({ serializeAs: null })
  declare password: string

  @column()
  declare firstName: string

  @column()
  declare lastName: string

  /**
   * Dato sensible: cedula ecuatoriana. Se valida con el algoritmo oficial
   * (provincia valida + tercer digito < 6 + digito verificador modulo 10)
   * en el backend, ver app/validators/user.ts + VineJS custom rule.
   */
  @column()
  declare cedula: string

  @column.date()
  declare birthDate: DateTime | null

  @column()
  declare roleId: number

  @belongsTo(() => Role)
  declare role: BelongsTo<typeof Role>

  /**
   * Perfil del cliente: objetivo elegido, altura, y sus condiciones
   * medicas / alergias (N a N). El peso no vive aqui: se registra en
   * weight_logs para mantener un historico y poder "actualizarlo
   * periodicamente" sin perder los valores anteriores.
   */
  @column()
  declare objectiveId: number | null

  @belongsTo(() => Objective)
  declare objective: BelongsTo<typeof Objective>

  @column()
  declare heightCm: number | null

  /**
   * Peso al que el cliente quiere llegar segun su objetivo. Junto al
   * historico de weight_logs permite proyectar en cuanto tiempo llegaria
   * si sigue con la tendencia actual (ver #services/nutrition_calculator).
   */
  @column()
  declare targetWeightKg: number | null

  @manyToMany(() => Condition, { pivotTable: 'user_conditions' })
  declare conditions: ManyToMany<typeof Condition>

  @manyToMany(() => Allergy, { pivotTable: 'user_allergies' })
  declare allergies: ManyToMany<typeof Allergy>

  @hasMany(() => WeightLog)
  declare weightLogs: HasMany<typeof WeightLog>

  @hasMany(() => MealLog)
  declare mealLogs: HasMany<typeof MealLog>

  @hasMany(() => ActivityLog)
  declare activityLogs: HasMany<typeof ActivityLog>

  get fullName() {
    return `${this.firstName} ${this.lastName}`
  }

  get initials() {
    return `${this.firstName.charAt(0)}${this.lastName.charAt(0)}`.toUpperCase()
  }

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
}
