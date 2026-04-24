import { DateTime } from 'luxon'
import type { HttpContext } from '@adonisjs/core/http'
import Seance from '#models/seance'

export default class SeancesController {
  async index({ response }: HttpContext) {
    const now = DateTime.now().toSQL()

    const seances = await Seance.query()
      .where('date', '>', now)
      .preload('coach')
      .withCount('reservations')
      .orderBy('date', 'asc')

    return response.ok({
      data: seances.map((seance) => ({
        id: seance.id,
        name: seance.name,
        date: seance.date,
        time: seance.time,
        duration: seance.duration,
        capacity: seance.capacity,
        remainingSeats: seance.capacity - Number(seance.$extras.reservations_count ?? 0),
        coach: seance.coach,
      })),
    })
  }
}
