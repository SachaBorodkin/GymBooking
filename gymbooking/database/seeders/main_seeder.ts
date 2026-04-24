import { DateTime } from 'luxon'
import { BaseSeeder } from '@adonisjs/lucid/seeders'
import db from '@adonisjs/lucid/services/db'
import Coach from '#models/coach'
import Seance from '#models/seance'
import User from '#models/user'
import Reservation from '#models/reservation'

export default class extends BaseSeeder {
  async run() {
    await db.from('auth_access_tokens').del()
    await db.from('reservations').del()
    await db.from('seances').del()
    await db.from('coaches').del()
    await db.from('users').del()

    const [coach1, coach2, coach3] = await Promise.all([
      Coach.create({ name: 'Camille Martin', specialty: 'Cardio' }),
      Coach.create({ name: 'Nora Petit', specialty: 'Yoga' }),
      Coach.create({ name: 'Liam Bernard', specialty: 'Crossfit' }),
    ])

    const [user1, user2, user3] = await Promise.all([
      User.create({
        name: 'Alice Dupont',
        email: 'alice@gymbooking.test',
        password: 'Password123!',
      }),
      User.create({
        name: 'Bruno Leroy',
        email: 'bruno@gymbooking.test',
        password: 'Password123!',
      }),
      User.create({
        name: 'Chloe Moreau',
        email: 'chloe@gymbooking.test',
        password: 'Password123!',
      }),
    ])

    const coaches = [coach1, coach2, coach3]
    const seances: Seance[] = []

    for (let index = 0; index < 10; index++) {
      const coach = coaches[index % coaches.length]
      const date = DateTime.now()
        .plus({ days: index + 1 })
        .set({ hour: 18, minute: 0, second: 0, millisecond: 0 })

      const seance = await Seance.create({
        name: `Seance ${index + 1}`,
        coachId: coach.id,
        date,
        time: '18:00',
        duration: 60,
        capacity: index === 0 ? 2 : 8,
      })

      seances.push(seance)
    }

    await Reservation.createMany([
      { userId: user1.id, seanceId: seances[0].id },
      { userId: user2.id, seanceId: seances[0].id },
      { userId: user3.id, seanceId: seances[1].id },
    ])
  }
}
