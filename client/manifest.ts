import { lazy } from 'react'
import type { ModuleConfig } from 'shared'

export default {
  name: 'Minecraft Schematic Storage',
  icon: 'mdi:minecraft',
  routes: {
    '/': lazy(() => import('@'))
  },
  category: 'Storage'
} satisfies ModuleConfig
