import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'user_conditions'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table
        .integer('user_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')

      table
        .integer('condition_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('conditions')
        .onDelete('CASCADE')

      table.primary(['user_id', 'condition_id'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
