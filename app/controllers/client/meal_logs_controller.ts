import { DateTime } from 'luxon'
import MealLog from '#models/meal_log'
import WeightLog from '#models/weight_log'
import ActivityLog from '#models/activity_log'
import FoodCategory from '#models/food_category'
import { createMealLogValidator } from '#validators/meal_log'
import {
  computeDailyGoals,
  computeDailyTotals,
  buildRecommendations,
  computeCaloriesBurnedFromSteps,
} from '#services/nutrition_calculator'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * Diario de comidas del cliente: elige un alimento del catalogo (nunca
 * su id a mano, se arma con 3 selects dependientes: categoria padre ->
 * subcategoria -> alimento) + cuantos gramos comio. Las calorias y
 * macros de esa entrada, el total del dia y la meta/recomendacion se
 * calculan con #services/nutrition_calculator.
 */
export default class MealLogsController {
  async index({ auth, request, view }: HttpContext) {
    const user = auth.user!
    const date = request.input('date')
      ? DateTime.fromISO(request.input('date'))
      : DateTime.local()

    await user.load('objective')
    await user.load('conditions')

    const entries = await MealLog.query()
      .where('userId', user.id)
      .where('consumedAt', date.toSQLDate()!)
      .preload('food')
      .orderBy('createdAt', 'asc')

    const latestWeight = await WeightLog.query()
      .where('userId', user.id)
      .orderBy('recordedAt', 'desc')
      .first()

    const activity = await ActivityLog.query()
      .where('userId', user.id)
      .where('loggedAt', date.toSQLDate()!)
      .first()

    const totals = await computeDailyTotals(user.id, date)
    const goals = computeDailyGoals(latestWeight?.weightKg ?? null, user.objective)
    const caloriesBurned = computeCaloriesBurnedFromSteps(activity?.steps ?? 0, latestWeight?.weightKg ?? null)
    const recommendations = buildRecommendations(totals, goals, user.conditions, caloriesBurned)

    const categoryTree = await FoodCategory.query()
      .whereNull('parent_category_id')
      .preload('subcategories', (q) =>
        q.orderBy('name', 'asc').preload('foods', (fq) => fq.orderBy('name', 'asc'))
      )
      .orderBy('name', 'asc')

    return view.render('pages/client/meal_logs/index', {
      date,
      isToday: date.toSQLDate() === DateTime.local().toSQLDate(),
      entries,
      totals,
      goals,
      recommendations,
      hasWeight: !!latestWeight,
      categoryTree,
    })
  }

  async store({ auth, request, response, session }: HttpContext) {
    const data = await request.validateUsing(createMealLogValidator)
    const consumedAt = data.consumedAt ?? DateTime.local()

    await MealLog.create({
      userId: auth.user!.id,
      foodId: data.foodId,
      grams: data.grams,
      consumedAt,
    })

    session.flash('success', 'Comida registrada correctamente.')
    return response.redirect().toRoute('client.meal_logs.index', {}, { qs: { date: consumedAt.toSQLDate() } })
  }

  async destroy({ auth, params, request, response, session }: HttpContext) {
    const entry = await MealLog.query().where('id', params.id).where('userId', auth.user!.id).first()
    if (!entry) {
      session.flash('error', 'Ese registro no existe.')
      return response.redirect().toRoute('client.meal_logs.index')
    }

    const date = entry.consumedAt.toSQLDate()
    await entry.delete()

    session.flash('success', 'Registro eliminado.')
    return response.redirect().toRoute('client.meal_logs.index', {}, { qs: { date: request.input('date', date) } })
  }
}
