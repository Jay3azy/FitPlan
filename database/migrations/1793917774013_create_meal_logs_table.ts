import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'meal_logs'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()

      table
        .integer('user_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')

      // No se duplican los macros aqui: se calculan al vuelo (foods.*
      // x grams/100) para que siempre reflejen el dato mas reciente del
      // catalogo de Alimentos.
      table
        .integer('food_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('foods')
        .onDelete('RESTRICT')

      table.decimal('grams', 7, 2).notNullable()

      // Dia al que pertenece la comida (para sumar el total del dia).
      table.date('consumed_at').notNullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
