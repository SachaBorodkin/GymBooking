import vine from '@vinejs/vine'

export const createReservationValidator = vine.compile(
  vine.object({
    seanceId: vine.number().positive(),
  })
)
