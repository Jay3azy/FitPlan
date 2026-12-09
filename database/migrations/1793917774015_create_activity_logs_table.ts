import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'activity_logs'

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

      table.integer('steps').unsigned().notNullable()

      // Un registro por dia, igual que weight_logs: si el cliente vuelve a
      // registrar pasos el mismo dia, se actualiza en vez de duplicarse.
      table.date('logged_at').notNullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['user_id', 'logged_at'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
