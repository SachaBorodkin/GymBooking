/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

const AuthController = () => import('#controllers/auth_controller')
const SeancesController = () => import('#controllers/seances_controller')
const ReservationsController = () => import('#controllers/reservations_controller')

router
  .group(() => {
    router.post('/register', [AuthController, 'register'])
    router.post('/login', [AuthController, 'login'])
    router.post('/logout', [AuthController, 'logout']).use(middleware.auth())
    router.get('/me', [AuthController, 'me']).use(middleware.auth())
  })
  .prefix('/auth')

router.get('/seances', [SeancesController, 'index'])

router
  .group(() => {
    router.get('/', [ReservationsController, 'index'])
    router.post('/', [ReservationsController, 'store'])
    router.delete('/:id', [ReservationsController, 'destroy'])
  })
  .prefix('/reservations')
  .use(middleware.auth())
