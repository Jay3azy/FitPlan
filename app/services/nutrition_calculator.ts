import { DateTime } from 'luxon'
import User from '#models/user'
import MealLog from '#models/meal_log'

/**
 * Factor de actividad fijo (sedentario) usado para estimar el gasto
 * calorico base a partir del peso. Se mantiene simple y documentable:
 * no pide sexo/edad, solo peso + el factor del objetivo elegido
 * (calorieAdjustmentFactor / proteinFactorPerKg, ya definidos en el
 * catalogo de Objetivos).
 */
const ACTIVITY_FACTOR = 1.2
const BASE_KCAL_PER_KG = 24

/**
 * Reparto de las calorias restantes (una vez cubierta la proteina)
 * entre carbohidratos y grasa, para darle al cliente una meta de los
 * 4 macros y no solo de calorias/proteina.
 */
const CARBS_SHARE_OF_REMAINING = 0.625 // ~50% del total calorico
const FAT_SHARE_OF_REMAINING = 0.375 // ~30% del total calorico

/**
 * Estimacion simple (sin IA) de kcal quemadas por paso caminado, en
 * funcion del peso: ~35 kcal cada 1000 pasos para una persona de 70kg,
 * que es el rango tipico citado para caminata a paso normal.
 */
const STEP_KCAL_FACTOR_PER_KG = 0.0005

/** Minimo de dias entre el primer y ultimo registro de peso para que la
 * proyeccion se considere confiable (muy pocos dias = mucho ruido). */
const MIN_DAYS_FOR_PROJECTION = 3

export type DailyGoals = {
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
}

export type DailyTotals = {
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
  sodiumMg: number
  purinesMg: number
}

/**
 * Calcula las metas diarias de calorias y macros para un cliente, a
 * partir de su peso mas reciente y el factor de su objetivo.
 * Devuelve null si al cliente le falta peso u objetivo para calcular.
 */
export function computeDailyGoals(weightKg: number | null, objective: User['objective']): DailyGoals | null {
  if (!weightKg || !objective) {
    return null
  }

  const calories = weightKg * BASE_KCAL_PER_KG * ACTIVITY_FACTOR * objective.calorieAdjustmentFactor
  const proteinG = weightKg * objective.proteinFactorPerKg
  const proteinKcal = proteinG * 4

  const remainingKcal = Math.max(calories - proteinKcal, 0)
  const carbsG = (remainingKcal * CARBS_SHARE_OF_REMAINING) / 4
  const fatG = (remainingKcal * FAT_SHARE_OF_REMAINING) / 9

  return {
    calories: Math.round(calories),
    proteinG: Math.round(proteinG),
    carbsG: Math.round(carbsG),
    fatG: Math.round(fatG),
  }
}

/**
 * Calorias quemadas por actividad fisica (pasos) en un dia, segun el
 * peso mas reciente del cliente. Se suman a la meta diaria disponible
 * (ver buildRecommendations): caminar mas da margen para comer mas.
 */
export function computeCaloriesBurnedFromSteps(steps: number, weightKg: number | null): number {
  if (!weightKg || steps <= 0) {
    return 0
  }
  return Math.round(steps * STEP_KCAL_FACTOR_PER_KG * weightKg)
}

/**
 * Suma lo que el cliente ya comio en una fecha dada, calculando cada
 * macro al vuelo (food.* por 100g x grams/100) a partir de sus
 * entradas del diario de comidas.
 */
export async function computeDailyTotals(userId: number, date: DateTime): Promise<DailyTotals> {
  const entries = await MealLog.query()
    .where('userId', userId)
    .where('consumedAt', date.toSQLDate()!)
    .preload('food')

  const totals: DailyTotals = { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, sodiumMg: 0, purinesMg: 0 }

  for (const entry of entries) {
    const scale = entry.grams / 100
    totals.calories += entry.food.calories * scale
    totals.proteinG += entry.food.protein * scale
    totals.carbsG += entry.food.carbs * scale
    totals.fatG += entry.food.fat * scale
    totals.sodiumMg += (entry.food.sodium ?? 0) * scale
    totals.purinesMg += (entry.food.purines ?? 0) * scale
  }

  return totals
}

/**
 * Genera mensajes de recomendacion por reglas simples (sin IA):
 * compara lo consumido contra la meta y contra los topes de las
 * condiciones medicas del cliente.
 */
export function buildRecommendations(
  totals: DailyTotals,
  goals: DailyGoals | null,
  conditions: Array<{ name: string; maxSodiumMg: number | null; maxPurinesMg: number | null }>,
  caloriesBurned: number = 0
): string[] {
  const messages: string[] = []

  if (!goals) {
    messages.push('Completa tu peso y objetivo en tu perfil para ver tu meta diaria de calorias y macros.')
    return messages
  }

  const effectiveGoalCalories = goals.calories + caloriesBurned
  if (caloriesBurned > 0) {
    messages.push(
      `Quemaste aproximadamente ${caloriesBurned} kcal caminando hoy, asi que tu meta efectiva de hoy es ${effectiveGoalCalories} kcal.`
    )
  }

  const remainingKcal = effectiveGoalCalories - totals.calories
  if (remainingKcal > 0) {
    messages.push(`Te quedan ${Math.round(remainingKcal)} kcal disponibles hoy para llegar a tu meta.`)
  } else {
    messages.push(`Ya superaste tu meta calorica de hoy por ${Math.round(-remainingKcal)} kcal.`)
  }

  const remainingProtein = goals.proteinG - totals.proteinG
  if (remainingProtein > 5) {
    messages.push(`Te faltan ${Math.round(remainingProtein)} g de proteina para tu meta de hoy.`)
  }

  for (const condition of conditions) {
    if (condition.maxSodiumMg != null && totals.sodiumMg > condition.maxSodiumMg) {
      messages.push(
        `Superaste el limite de sodio de tu condicion (${condition.name}): ${Math.round(totals.sodiumMg)} / ${condition.maxSodiumMg} mg. Evita alimentos altos en sodio el resto del dia.`
      )
    }
    if (condition.maxPurinesMg != null && totals.purinesMg > condition.maxPurinesMg) {
      messages.push(
        `Superaste el limite de purinas de tu condicion (${condition.name}): ${Math.round(totals.purinesMg)} / ${condition.maxPurinesMg} mg. Evita carnes rojas y mariscos el resto del dia.`
      )
    }
  }

  return messages
}

export type WeightProjection = {
  weeksEstimate: number | null
  message: string
}

/**
 * Proyecta en cuantas semanas el cliente llegaria a su peso meta, segun
 * la tendencia de sus ultimos registros de peso (regla simple: pendiente
 * entre el primer y el ultimo registro, sin IA). Devuelve null si no hay
 * peso meta configurado (el cliente aun no lo puso en su perfil).
 */
export function computeWeightProjection(
  weightLogs: Array<{ weightKg: number; recordedAt: DateTime }>,
  targetWeightKg: number | null
): WeightProjection | null {
  if (!targetWeightKg) {
    return null
  }

  if (weightLogs.length < 2) {
    return {
      weeksEstimate: null,
      message: 'Registra tu peso en al menos 2 días distintos (en "Mi peso") para calcular tu proyección hacia tu meta.',
    }
  }

  const sorted = [...weightLogs].sort((a, b) => a.recordedAt.toMillis() - b.recordedAt.toMillis())
  const first = sorted[0]
  const last = sorted[sorted.length - 1]
  const daysSpan = last.recordedAt.diff(first.recordedAt, 'days').days

  if (daysSpan < MIN_DAYS_FOR_PROJECTION) {
    return {
      weeksEstimate: null,
      message: `Tus registros de peso abarcan solo ${Math.round(daysSpan)} día(s). Sigue registrando unos días más para una proyección confiable.`,
    }
  }

  const remainingKg = targetWeightKg - last.weightKg
  if (Math.abs(remainingKg) < 0.3) {
    return { weeksEstimate: 0, message: '¡Ya estás en tu peso meta (o muy cerca)!' }
  }

  const kgPerDay = (last.weightKg - first.weightKg) / daysSpan
  const movingTowardGoal = (remainingKg > 0 && kgPerDay > 0.01) || (remainingKg < 0 && kgPerDay < -0.01)

  if (!movingTowardGoal) {
    return {
      weeksEstimate: null,
      message: `Tu peso no muestra una tendencia clara hacia tu meta de ${targetWeightKg} kg en los últimos ${Math.round(daysSpan)} días. Ajusta tu consumo o actividad para encaminarte.`,
    }
  }

  const daysEstimate = remainingKg / kgPerDay
  const weeksEstimate = Math.round((daysEstimate / 7) * 10) / 10
  const kgPerWeek = Math.round(Math.abs(kgPerDay) * 700) / 100
  const weekWord = weeksEstimate === 1 ? 'semana' : 'semanas'

  let message = `Si sigues a este ritmo (${kgPerWeek} kg/semana), llegarías de ${last.weightKg} kg a tu meta de ${targetWeightKg} kg en aproximadamente ${weeksEstimate} ${weekWord}.`

  // Aviso simple (sin IA): un ritmo mayor a 1 kg/semana suele considerarse
  // poco saludable para la mayoria de personas, independiente del objetivo.
  if (kgPerWeek > 1) {
    message += ' Ese ritmo es más rápido de lo generalmente recomendado (máximo ~1 kg/semana); considera ajustarlo con un profesional de la salud.'
  }

  return {
    weeksEstimate,
    message,
  }
}
