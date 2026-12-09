/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import { middleware } from '#start/kernel'
import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

router.on('/').render('pages/home').as('home')

router
  .group(() => {
    router.get('login', [controllers.Session, 'create'])
    router.post('login', [controllers.Session, 'store'])
  })
  .use(middleware.guest())

router
  .group(() => {
    router.get('/dashboard', [controllers.Dashboard, 'show']).as('dashboard')
    router.post('logout', [controllers.Session, 'destroy'])

    router
      .group(() => {
        router
          .resource('usuarios', () => import('#controllers/admin/users_controller'))
          .as('admin.users', false)
          .except(['show'])

        router
          .resource('categorias-alimentos', () => import('#controllers/admin/food_categories_controller'))
          .as('admin.food_categories', false)
          .except(['show'])

        router
          .resource('objetivos', () => import('#controllers/admin/objectives_controller'))
          .as('admin.objectives', false)
          .except(['show'])

        router
          .resource('condiciones', () => import('#controllers/admin/conditions_controller'))
          .as('admin.conditions', false)
          .except(['show'])

        router
          .resource('alergias', () => import('#controllers/admin/allergies_controller'))
          .as('admin.allergies', false)
          .except(['show'])

        router
          .resource('alimentos', () => import('#controllers/admin/foods_controller'))
          .as('admin.foods', false)
          .except(['show'])
      })
      .prefix('/admin')
      .use(middleware.adminOnly())

    /**
     * Core del cliente: perfil (objetivo/condiciones/alergias/altura),
     * registro de peso con historico, y diario de comidas con calculo
     * automatico de calorias/macros. Solo para rol CLIENTE.
     */
    router
      .group(() => {
        router.get('perfil', [controllers.client.Profile, 'edit']).as('client.profile.edit')
        router.put('perfil', [controllers.client.Profile, 'update']).as('client.profile.update')

        router.get('pesos', [controllers.client.WeightLogs, 'index']).as('client.weight_logs.index')
        router.post('pesos', [controllers.client.WeightLogs, 'store']).as('client.weight_logs.store')

        router.get('actividad', [controllers.client.ActivityLogs, 'index']).as('client.activity_logs.index')
        router.post('actividad', [controllers.client.ActivityLogs, 'store']).as('client.activity_logs.store')

        router.get('comidas', [controllers.client.MealLogs, 'index']).as('client.meal_logs.index')
        router.post('comidas', [controllers.client.MealLogs, 'store']).as('client.meal_logs.store')
        router
          .delete('comidas/:id', [controllers.client.MealLogs, 'destroy'])
          .as('client.meal_logs.destroy')
      })
      .prefix('/cliente')
      .use(middleware.clienteOnly())
  })
  .use(middleware.auth())
