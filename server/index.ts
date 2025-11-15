import { forgeRouter } from '@functions/routes'

import entriesRoutes from './routes/entries'

export default forgeRouter({
  entries: entriesRoutes
})
