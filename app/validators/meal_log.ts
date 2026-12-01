import vine from '@vinejs/vine'

/**
 * Entrada del diario de comidas. foodId debe ser un alimento real del
 * catalogo (dropdown dependiente categoria -> subcategoria -> alimento
 * en la vista, nunca texto libre). grams es la cantidad que se comio;
 * los macros se calculan en #services/nutrition_calculator a partir
 * de food.* (por 100g).
 */
export const createMealLogValidator = vine.create({
  foodId: vine.number().exists({ table: 'foods', column: 'id' }),
  grams: vine.number().positive().max(5000),
  consumedAt: vine.date().optional(),
})
