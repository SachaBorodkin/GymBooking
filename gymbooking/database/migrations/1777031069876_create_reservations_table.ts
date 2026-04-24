import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'reservations'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.integer('user_id').notNullable().unsigned()
      table.integer('seance_id').notNullable().unsigned()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.foreign('user_id').references('users.id').onDelete('CASCADE')
      table.foreign('seance_id').references('seances.id').onDelete('CASCADE')
      table.unique(['user_id', 'seance_id'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
