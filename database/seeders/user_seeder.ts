import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Role from '#models/role'
import User from '#models/user'

export default class extends BaseSeeder {
  async run() {
    const adminRole = await Role.findByOrFail('code', 'ADMIN')
    const clienteRole = await Role.findByOrFail('code', 'CLIENTE')

    await User.updateOrCreateMany('email', [
      {
        email: 'admin@nutriplan.test',
        password: 'Admin1234',
        firstName: 'José',
        lastName: 'Ortiz',
        // Cedula valida (algoritmo modulo 10) usada solo para pruebas/demo.
        cedula: '1712345675',
        roleId: adminRole.id,
      },
      {
        // Usuario de demo para probar el Core del cliente (perfil, peso,
        // diario de comidas, dashboard) sin tener que crear uno a mano.
        email: 'cliente@nutriplan.test',
        password: 'Cliente1234',
        firstName: 'Carla',
        lastName: 'Cliente',
        cedula: '1710034065',
        roleId: clienteRole.id,
      },
    ])
  }
}
