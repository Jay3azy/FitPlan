import { DateTime } from 'luxon'
import WeightLog from '#models/weight_log'
import { createWeightLogValidator } from '#validators/weight_log'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * Historico de peso del cliente. Un registro por dia (ver unique en
 * la migracion): si el cliente ya registro peso hoy y lo vuelve a
 * enviar, se actualiza ese mismo registro en vez de duplicarlo - asi
 * se puede "actualizar periodicamente" sin ensuciar el historico.
 */
export default class WeightLogsController {
  async index({ auth, view }: HttpContext) {
    const logs = await WeightLog.query().where('userId', auth.user!.id).orderBy('recordedAt', 'desc')

    return view.render('pages/client/weight_logs/index', { logs })
  }

  async store({ auth, request, response, session }: HttpContext) {
    const data = await request.validateUsing(createWeightLogValidator)
    const recordedAt = data.recordedAt ?? DateTime.local()

    await WeightLog.updateOrCreate(
      { userId: auth.user!.id, recordedAt },
      { weightKg: data.weightKg }
    )

    session.flash('success', 'Peso registrado correctamente.')
    return response.redirect().toRoute('client.weight_logs.index')
  }
}
