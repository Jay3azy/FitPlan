import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      // Objetivo elegido por el cliente (bajar de peso / ganar masa /
      // mantenimiento). Nullable: un usuario recien creado (o un admin/
      // nutricionista) no necesita tener uno.
      table
        .integer('objective_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('objectives')
        .onDelete('SET NULL')

      // Altura en cm, usada junto al peso mas reciente (weight_logs) para
      // calcular las metas diarias de calorias/macros.
      table.decimal('height_cm', 5, 2).nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('height_cm')
      table.dropColumn('objective_id')
    })
  }
}
