import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'weight_logs'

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

      table.decimal('weight_kg', 5, 2).notNullable()

      // Un registro por dia: si el cliente vuelve a pesarse el mismo dia,
      // se actualiza ese registro en vez de duplicarlo (asi se puede
      // "actualizar periodicamente" sin ensuciar el historico).
      table.date('recorded_at').notNullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['user_id', 'recorded_at'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
