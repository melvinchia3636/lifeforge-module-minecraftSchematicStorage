import forgeAPI from '@/utils/forgeAPI'
import { Icon } from '@iconify/react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import {
  ConfirmationModal,
  ContextMenu,
  ContextMenuItem,
  ItemWrapper,
  useModalStore
} from 'lifeforge-ui'
import { toast } from 'react-toastify'
import type { InferOutput } from 'shared'

import EntryDetailModal from './EntryDetailModal'
import ModifyEntryModal from './ModifyEntryModal'

export type Entry = InferOutput<
  typeof forgeAPI.minecraftSchematicStorage.entries.list
>[number]

function EntryItem({ entry }: { entry: Entry }) {
  const open = useModalStore(state => state.open)

  const queryClient = useQueryClient()

  const deleteMutation = useMutation(
    forgeAPI.minecraftSchematicStorage.entries.remove
      .input({
        id: entry.id
      })
      .mutationOptions({
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: ['minecraftSchematicStorage', 'entries']
          })
        },
        onError: error => {
          toast.error(`Failed to delete entry: ${error.message}`)
        }
      })
  )

  const handleDeleteContainer = () => {
    open(ConfirmationModal, {
      title: 'Delete Schematic',
      description: `Are you sure you want to delete the schematic "${entry.name}"? This action cannot be undone.`,
      confirmButton: 'Delete',
      onConfirm: async () => {
        deleteMutation.mutateAsync({})
      }
    })
  }

  const handleUpdateContainer = () => {
    open(ModifyEntryModal, {
      openType: 'update',
      initialData: entry
    })
  }

  return (
    <ItemWrapper
      key={entry.id}
      isInteractive
      className="group"
      onClick={() => {
        open(EntryDetailModal, {
          id: entry.id
        })
      }}
    >
      <div className="bg-bg-200/70 shadow-custom dark:bg-bg-800 relative isolate mb-4 aspect-square h-auto w-full rounded-lg">
        <Icon
          className="text-bg-300 dark:text-bg-700 absolute left-1/2 top-1/2 z-[-1] size-1/2 -translate-x-1/2 -translate-y-1/2"
          icon="tabler:cube"
        />
        {entry.thumbnail ? (
          <img
            alt=""
            className="h-full w-full rounded-lg object-cover"
            src={
              forgeAPI.media.input({
                collectionId: entry.collectionId!,
                recordId: entry.id!,
                fieldId: entry.thumbnail,
                thumb: '1024x0'
              }).endpoint
            }
          />
        ) : null}
      </div>
      <div className="space-y-3">
        <p className="text-xl font-semibold">{entry.name}</p>
        <div className="text-bg-500 space-y-1">
          <div className="flex items-center gap-1.5">
            <Icon className="size-4" icon="tabler:dimensions" />
            <span>
              {entry.width} x {entry.height} x {entry.length}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Icon className="size-4" icon="tabler:cube" />
            <span>{entry.block_count.toLocaleString()} blocks</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Icon className="size-4" icon="tabler:clock" />
            <span>{dayjs(entry.created).format('MMM D, YYYY')}</span>
          </div>
        </div>
      </div>
      <ContextMenu
        classNames={{
          wrapper:
            'absolute z-[100] right-2 top-2 group-focus:opacity-100 group-hover:opacity-100 data-[state=open]:opacity-100 opacity-0 transition-opacity',
          button:
            'bg-white shadow-custom hover:bg-bg-50! text-bg-500 dark:bg-bg-700 dark:hover:bg-bg-600! dark:text-bg-400'
        }}
      >
        <ContextMenuItem
          icon="tabler:pencil"
          label="Edit"
          onClick={handleUpdateContainer}
        />
        <ContextMenuItem
          dangerous
          icon="tabler:trash"
          label="Delete"
          onClick={handleDeleteContainer}
        />
      </ContextMenu>
    </ItemWrapper>
  )
}

export default EntryItem
