import { DateTime } from 'luxon'
import ActivityLog from '#models/activity_log'
import { createActivityLogValidator } from '#validators/activity_log'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * Historico de actividad fisica (pasos) del cliente. Un registro por dia
 * (ver unique en la migracion), igual que WeightLogsController: si ya
 * registro pasos hoy y los vuelve a enviar, se actualiza en vez de
 * duplicarse. Los pasos se usan en el Dashboard para estimar las
 * calorias quemadas (ver #services/nutrition_calculator) y sumarlas a la
 * meta diaria disponible.
 */
export default class ActivityLogsController {
  async index({ auth, view }: HttpContext) {
    const logs = await ActivityLog.query().where('userId', auth.user!.id).orderBy('loggedAt', 'desc')

    return view.render('pages/client/activity_logs/index', { logs })
  }

  async store({ auth, request, response, session }: HttpContext) {
    const data = await request.validateUsing(createActivityLogValidator)
    const loggedAt = data.loggedAt ?? DateTime.local()

    await ActivityLog.updateOrCreate({ userId: auth.user!.id, loggedAt }, { steps: data.steps })

    session.flash('success', 'Actividad registrada correctamente.')
    return response.redirect().toRoute('client.activity_logs.index')
  }
}
