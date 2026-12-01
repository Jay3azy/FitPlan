import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Food from '#models/food'
import FoodCategory from '#models/food_category'
import Allergy from '#models/allergy'

/**
 * Base de alimentos de demo para que el Diario de comidas del cliente
 * funcione sin que un admin tenga que crear alimentos manualmente
 * primero. Los valores (por 100g) son de referencia nutricional
 * aproximada (no sustituyen una tabla nutricional oficial), suficientes
 * para que la calculadora del Core (app/services/nutrition_calculator.ts)
 * tenga datos reales con los que trabajar.
 *
 * Esto no reemplaza el requisito de demostrar el dropdown dependiente
 * (categoría → subcategoría) creando un alimento desde Administración
 * en el video: simplemente deja la app usable desde el primer arranque.
 */
export default class extends BaseSeeder {
  async run() {
    const subcategories = await FoodCategory.query().whereNotNull('parentCategoryId')
    const byCode = Object.fromEntries(subcategories.map((c) => [c.code, c]))

    const foods = await Food.updateOrCreateMany('code', [
      // Carnes rojas
      {
        code: 'RES_MOLIDA',
        name: 'Carne molida de res',
        categoryId: byCode.CARNES_ROJAS.id,
        calories: 254,
        protein: 17,
        carbs: 0,
        fat: 20,
        sodium: 66,
        purines: 110,
      },
      {
        code: 'CERDO_LOMO',
        name: 'Lomo de cerdo',
        categoryId: byCode.CARNES_ROJAS.id,
        calories: 242,
        protein: 27,
        carbs: 0,
        fat: 14,
        sodium: 62,
        purines: 150,
      },
      // Carnes blancas
      {
        code: 'POLLO_PECHUGA',
        name: 'Pechuga de pollo',
        categoryId: byCode.CARNES_BLANCAS.id,
        calories: 165,
        protein: 31,
        carbs: 0,
        fat: 3.6,
        sodium: 74,
        purines: 175,
      },
      {
        code: 'PAVO_PECHUGA',
        name: 'Pechuga de pavo',
        categoryId: byCode.CARNES_BLANCAS.id,
        calories: 135,
        protein: 30,
        carbs: 0,
        fat: 1,
        sodium: 70,
        purines: 150,
      },
      // Pescados y mariscos
      {
        code: 'ATUN_AGUA',
        name: 'Atún en agua',
        categoryId: byCode.PESCADOS_MARISCOS.id,
        calories: 116,
        protein: 26,
        carbs: 0,
        fat: 1,
        sodium: 247,
        purines: 257,
      },
      {
        code: 'SALMON',
        name: 'Salmón',
        categoryId: byCode.PESCADOS_MARISCOS.id,
        calories: 208,
        protein: 20,
        carbs: 0,
        fat: 13,
        sodium: 59,
        purines: 170,
      },
      {
        code: 'CAMARON',
        name: 'Camarón',
        categoryId: byCode.PESCADOS_MARISCOS.id,
        calories: 99,
        protein: 24,
        carbs: 0.2,
        fat: 0.3,
        sodium: 111,
        purines: 147,
      },
      // Legumbres
      {
        code: 'LENTEJAS',
        name: 'Lentejas cocidas',
        categoryId: byCode.LEGUMBRES.id,
        calories: 116,
        protein: 9,
        carbs: 20,
        fat: 0.4,
        sodium: 2,
        purines: 60,
      },
      {
        code: 'GARBANZOS',
        name: 'Garbanzos cocidos',
        categoryId: byCode.LEGUMBRES.id,
        calories: 164,
        protein: 8.9,
        carbs: 27,
        fat: 2.6,
        sodium: 7,
        purines: 70,
      },
      {
        code: 'FREJOL_NEGRO',
        name: 'Fréjol negro cocido',
        categoryId: byCode.LEGUMBRES.id,
        calories: 132,
        protein: 8.9,
        carbs: 24,
        fat: 0.5,
        sodium: 1,
        purines: 60,
      },
      // Cereales
      {
        code: 'ARROZ_BLANCO',
        name: 'Arroz blanco cocido',
        categoryId: byCode.CEREALES.id,
        calories: 130,
        protein: 2.7,
        carbs: 28,
        fat: 0.3,
        sodium: 1,
        purines: 16,
      },
      {
        code: 'AVENA',
        name: 'Avena cocida',
        categoryId: byCode.CEREALES.id,
        calories: 71,
        protein: 2.5,
        carbs: 12,
        fat: 1.5,
        sodium: 49,
        purines: 30,
      },
      {
        code: 'QUINOA',
        name: 'Quinoa cocida',
        categoryId: byCode.CEREALES.id,
        calories: 120,
        protein: 4.4,
        carbs: 21,
        fat: 1.9,
        sodium: 7,
        purines: 30,
      },
      // Tubérculos
      {
        code: 'PAPA',
        name: 'Papa cocida',
        categoryId: byCode.TUBERCULOS.id,
        calories: 87,
        protein: 1.9,
        carbs: 20,
        fat: 0.1,
        sodium: 6,
        purines: 16,
      },
      {
        code: 'YUCA',
        name: 'Yuca cocida',
        categoryId: byCode.TUBERCULOS.id,
        calories: 160,
        protein: 1.4,
        carbs: 38,
        fat: 0.3,
        sodium: 14,
        purines: 15,
      },
      {
        code: 'CAMOTE',
        name: 'Camote cocido',
        categoryId: byCode.TUBERCULOS.id,
        calories: 90,
        protein: 2,
        carbs: 21,
        fat: 0.1,
        sodium: 36,
        purines: 10,
      },
      // Grasas saludables
      {
        code: 'AGUACATE',
        name: 'Aguacate',
        categoryId: byCode.GRASAS_SALUDABLES.id,
        calories: 160,
        protein: 2,
        carbs: 8.5,
        fat: 14.7,
        sodium: 7,
        purines: 20,
      },
      {
        code: 'ACEITE_OLIVA',
        name: 'Aceite de oliva',
        categoryId: byCode.GRASAS_SALUDABLES.id,
        calories: 884,
        protein: 0,
        carbs: 0,
        fat: 100,
        sodium: 2,
        purines: 0,
      },
      {
        code: 'NUECES',
        name: 'Nueces',
        categoryId: byCode.GRASAS_SALUDABLES.id,
        calories: 654,
        protein: 15,
        carbs: 14,
        fat: 65,
        sodium: 2,
        purines: 25,
      },
      // Frutas
      {
        code: 'BANANO',
        name: 'Banano',
        categoryId: byCode.FRUTAS.id,
        calories: 89,
        protein: 1.1,
        carbs: 23,
        fat: 0.3,
        sodium: 1,
        purines: 20,
      },
      {
        code: 'MANZANA',
        name: 'Manzana',
        categoryId: byCode.FRUTAS.id,
        calories: 52,
        protein: 0.3,
        carbs: 14,
        fat: 0.2,
        sodium: 1,
        purines: 15,
      },
      {
        code: 'NARANJA',
        name: 'Naranja',
        categoryId: byCode.FRUTAS.id,
        calories: 47,
        protein: 0.9,
        carbs: 12,
        fat: 0.1,
        sodium: 0,
        purines: 20,
      },
      // Verduras
      {
        code: 'BROCOLI',
        name: 'Brócoli cocido',
        categoryId: byCode.VERDURAS.id,
        calories: 35,
        protein: 2.4,
        carbs: 7,
        fat: 0.4,
        sodium: 41,
        purines: 70,
      },
      {
        code: 'ESPINACA',
        name: 'Espinaca cocida',
        categoryId: byCode.VERDURAS.id,
        calories: 23,
        protein: 2.9,
        carbs: 3.8,
        fat: 0.4,
        sodium: 70,
        purines: 57,
      },
    ])

    const byFoodCode = Object.fromEntries(foods.map((f) => [f.code, f]))
    const mariscos = await Allergy.findByOrFail('code', 'MARISCOS')
    const frutosSecos = await Allergy.findByOrFail('code', 'FRUTOS_SECOS')

    await byFoodCode.CAMARON.related('allergens').sync([mariscos.id])
    await byFoodCode.NUECES.related('allergens').sync([frutosSecos.id])
  }
}
