import { useQuery } from '@tanstack/react-query'
import {
  Button,
  EmptyStateScreen,
  ModuleHeader,
  WithQuery,
  useModalStore
} from 'lifeforge-ui'
import { useTranslation } from 'react-i18next'

import EntryItem from './components/EntryItem'
import ModifyEntryModal from './components/ModifyEntryModal'
import forgeAPI from './utils/forgeAPI'

function MinecraftSchematicStorage() {
  const open = useModalStore(state => state.open)

  const { t } = useTranslation('apps.minecraftSchematicStorage')

  const entriesQuery = useQuery(
    forgeAPI.minecraftSchematicStorage.entries.list.queryOptions()
  )

  return (
    <>
      <ModuleHeader
        actionButton={
          <Button
            icon="tabler:plus"
            tProps={{
              item: t('items.schematic')
            }}
            onClick={() =>
              open(ModifyEntryModal, {
                openType: 'create'
              })
            }
          >
            new
          </Button>
        }
        totalItems={entriesQuery.data?.length}
      />
      <WithQuery query={entriesQuery}>
        {entries => (
          <>
            {entries.length === 0 ? (
              <EmptyStateScreen
                icon="tabler:file-off"
                name="entry"
                namespace="apps.minecraftSchematicStorage"
              />
            ) : (
              <div className="mb-8 grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(300px,1fr))]">
                {entries.map(entry => (
                  <EntryItem key={entry.id} entry={entry} />
                ))}
              </div>
            )}
          </>
        )}
      </WithQuery>
    </>
  )
}

export default MinecraftSchematicStorage
