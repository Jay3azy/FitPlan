import Objective from '#models/objective'
import Condition from '#models/condition'
import Allergy from '#models/allergy'
import { updateClientProfileValidator } from '#validators/client_profile'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * Perfil del cliente: objetivo, condiciones medicas, alergias y altura.
 * Estos datos, junto al peso mas reciente (ver WeightLogsController),
 * son lo que #services/nutrition_calculator usa para calcular la meta
 * diaria de calorias y macros.
 */
export default class ProfileController {
  async edit({ auth, view }: HttpContext) {
    const user = auth.user!
    await user.load('conditions')
    await user.load('allergies')

    const objectives = await Objective.query().orderBy('name', 'asc')
    const conditions = await Condition.query().orderBy('name', 'asc')
    const allergies = await Allergy.query().orderBy('name', 'asc')

    return view.render('pages/client/profile/edit', { user, objectives, conditions, allergies })
  }

  async update({ auth, request, response, session }: HttpContext) {
    const user = auth.user!
    const data = await request.validateUsing(updateClientProfileValidator)

    user.merge({ objectiveId: data.objectiveId, heightCm: data.heightCm, targetWeightKg: data.targetWeightKg ?? null })
    await user.save()

    await user.related('conditions').sync(data.conditionIds ?? [])
    await user.related('allergies').sync(data.allergyIds ?? [])

    session.flash('success', 'Perfil actualizado correctamente.')
    return response.redirect().toRoute('client.profile.edit')
  }
}
