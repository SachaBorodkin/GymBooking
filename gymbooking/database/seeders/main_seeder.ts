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

    const seanceNames = [
      { name: 'Cardio Intensif', coach: coach1, capacity: 2, time: '09:00' },
      { name: 'Yoga Débutant', coach: coach2, capacity: 15, time: '10:00' },
      { name: 'Crossfit WOD', coach: coach3, capacity: 10, time: '11:00' },
      { name: 'Cardio Box', coach: coach1, capacity: 20, time: '14:00' },
      { name: 'Yoga Avancé', coach: coach2, capacity: 12, time: '15:00' },
      { name: 'Crossfit Débutant', coach: coach3, capacity: 8, time: '16:00' },
      { name: 'Cardio HIIT', coach: coach1, capacity: 15, time: '17:00' },
      { name: 'Yoga Relaxation', coach: coach2, capacity: 20, time: '18:00' },
      { name: 'Crossfit EMOM', coach: coach3, capacity: 10, time: '19:00' },
      { name: 'Cardio Endurance', coach: coach1, capacity: 18, time: '20:00' },
    ]

    const seances: Seance[] = []

    for (const [index, config] of seanceNames.entries()) {
      const date = DateTime.now()
        .plus({ days: index + 1 })
        .set({
          hour: Number(config.time.split(':')[0]),
          minute: Number(config.time.split(':')[1]),
          second: 0,
          millisecond: 0,
        })

      const seance = await Seance.create({
        name: config.name,
        coachId: config.coach.id,
        date,
        time: config.time,
        duration: 60,
        capacity: config.capacity,
      })

      seances.push(seance)
    }

    // Fill the first seance to capacity (it has capacity 2)
    await Reservation.createMany([
      { userId: user1.id, seanceId: seances[0].id },
      { userId: user2.id, seanceId: seances[0].id },
      { userId: user3.id, seanceId: seances[1].id },
    ])
  }
}
