import { DateTime } from 'luxon'
import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import Reservation from '#models/reservation'
import Seance from '#models/seance'
import { createReservationValidator } from '#validators/create_reservation_validator'

export default class ReservationsController {
  async index({ auth, response }: HttpContext) {
    const user = auth.getUserOrFail()

    const reservations = await Reservation.query()
      .where('user_id', user.id)
      .preload('seance', (seanceQuery) => seanceQuery.preload('coach'))
      .orderBy('created_at', 'desc')

    return response.ok({ data: reservations })
  }

  async store({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const payload = await request.validateUsing(createReservationValidator)

    const trx = await db.transaction()

    try {
      const seance = await Seance.query({ client: trx })
        .where('id', payload.seanceId)
        .forUpdate()
        .first()

      if (!seance) {
        await trx.rollback()
        return response.notFound({ message: 'Seance not found' })
      }

      if (seance.date <= DateTime.now()) {
        await trx.rollback()
        return response.conflict({ message: 'Cannot reserve a past seance' })
      }

      const duplicate = await Reservation.query({ client: trx })
        .where('user_id', user.id)
        .where('seance_id', seance.id)
        .first()

      if (duplicate) {
        await trx.rollback()
        return response.conflict({ message: 'You already reserved this seance' })
      }

      const reservationCount = await Reservation.query({ client: trx })
        .where('seance_id', seance.id)
        .count('* as total')
        .first()

      const bookedSeats = Number(reservationCount?.$extras.total ?? 0)

      if (bookedSeats >= seance.capacity) {
        await trx.rollback()
        return response.conflict({ message: 'Seance is full' })
      }

      const reservation = await Reservation.create(
        {
          userId: user.id,
          seanceId: seance.id,
        },
        { client: trx }
      )

      await trx.commit()

      await reservation.load('seance', (seanceQuery) => seanceQuery.preload('coach'))

      return response.created({ data: reservation })
    } catch (error: any) {
      await trx.rollback()

      if (error?.code === 'ER_DUP_ENTRY') {
        return response.conflict({ message: 'You already reserved this seance' })
      }

      throw error
    }
  }

  async destroy({ auth, params, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const reservationId = Number(params.id)

    if (!Number.isInteger(reservationId) || reservationId <= 0) {
      return response.unprocessableEntity({ message: 'Invalid reservation id' })
    }

    const reservation = await Reservation.find(reservationId)

    if (!reservation) {
      return response.notFound({ message: 'Reservation not found' })
    }

    if (reservation.userId !== user.id) {
      return response.forbidden({ message: 'You cannot cancel another member reservation' })
    }

    await reservation.delete()

    return response.noContent()
  }
}
