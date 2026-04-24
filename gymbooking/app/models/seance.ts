import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import Coach from './coach.js'
import Reservation from './reservation.js'
export default class Seance extends BaseModel {
  @column({ isPrimary: true })
  declare id: number
  @column()
  declare name: string
  @column()
  declare date: DateTime
  @column()
  declare time: string
  @column()
  declare duration: number
  @column()
  declare coachId: number

  @belongsTo(() => Coach, {
    foreignKey: 'coachId',
    localKey: 'id',
  })
  declare coach: any

  @hasMany(() => Reservation, {
    foreignKey: 'seanceId',
  })
  declare reservations: HasMany<typeof Reservation>

  @column()
  declare capacity: number
  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
