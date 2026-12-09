import { DateTime } from 'luxon'
import WeightLog from '#models/weight_log'
import ActivityLog from '#models/activity_log'
import {
  computeDailyGoals,
  computeDailyTotals,
  buildRecommendations,
  computeCaloriesBurnedFromSteps,
  computeWeightProjection,
} from '#services/nutrition_calculator'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * Dashboard principal. Para un CLIENTE muestra el resumen del Core: meta
 * de hoy vs. consumido y la recomendacion. Para ADMIN/NUTRI muestra una
 * bienvenida simple (ellos trabajan desde /admin).
 */
export default class DashboardController {
  async show({ auth, view }: HttpContext) {
    const user = auth.user!
    await user.load('role')

    if (user.role.code !== 'CLIENTE') {
      return view.render('pages/dashboard', { isClient: false })
    }

    await user.load('objective')
    await user.load('conditions')

    const today = DateTime.local()
    const latestWeight = await WeightLog.query()
      .where('userId', user.id)
      .orderBy('recordedAt', 'desc')
      .first()

    const todayActivity = await ActivityLog.query()
      .where('userId', user.id)
      .where('loggedAt', today.toSQLDate()!)
      .first()
    const allWeightLogs = await WeightLog.query().where('userId', user.id).orderBy('recordedAt', 'asc')

    const totals = await computeDailyTotals(user.id, today)
    const goals = computeDailyGoals(latestWeight?.weightKg ?? null, user.objective)
    const caloriesBurned = computeCaloriesBurnedFromSteps(todayActivity?.steps ?? 0, latestWeight?.weightKg ?? null)
    const recommendations = buildRecommendations(totals, goals, user.conditions, caloriesBurned)
    const projection = computeWeightProjection(allWeightLogs, user.targetWeightKg)

    return view.render('pages/dashboard', {
      isClient: true,
      user,
      totals,
      goals,
      recommendations,
      latestWeight,
      todaySteps: todayActivity?.steps ?? 0,
      caloriesBurned,
      projection,
    })
  }
}
