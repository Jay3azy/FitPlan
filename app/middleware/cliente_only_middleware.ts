import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

/**
 * Restringe el Core del cliente (perfil, peso, diario de comidas) a
 * usuarios con rol CLIENTE. Se asume que `auth_middleware` ya corrio
 * antes (el grupo /cliente usa ambos), por lo que ctx.auth.user
 * siempre existe aqui.
 */
export default class ClienteOnlyMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const user = ctx.auth.user!
    await user.load('role')

    if (user.role.code !== 'CLIENTE') {
      ctx.session.flash('error', 'Esta sección es solo para clientes.')
      return ctx.response.redirect().toRoute('dashboard')
    }

    return next()
  }
}
