import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      // Peso meta del cliente (a donde quiere llegar segun su objetivo).
      // Junto al historico de weight_logs permite calcular una proyeccion
      // de en cuanto tiempo llegaria si sigue con la tendencia actual.
      table.decimal('target_weight_kg', 5, 2).nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('target_weight_kg')
    })
  }
}
