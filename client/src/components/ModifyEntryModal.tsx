import forgeAPI from '@/utils/forgeAPI'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { FormModal, defineForm } from 'lifeforge-ui'
import { toast } from 'react-toastify'
import { type InferInput, getFormFileFieldInitialData } from 'shared'

import type { Entry } from './EntryItem'

function ModifyEntryModal({
  onClose,
  data: { openType, initialData }
}: {
  onClose: () => void
  data: {
    openType: 'create' | 'update'
    initialData?: Entry
  }
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation(
    (openType === 'create'
      ? forgeAPI.minecraftSchematicStorage.entries.create
      : forgeAPI.minecraftSchematicStorage.entries.update.input({
          id: initialData!.id
        })
    ).mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ['minecraftSchematicStorage', 'entries']
        })
      },
      onError: error => {
        toast.error(`Failed to create entry: ${error.message}`)
      }
    })
  )

  const { formProps } = defineForm<
    InferInput<
      (typeof forgeAPI.minecraftSchematicStorage.entries)['create' | 'update']
    >['body']
  >({
    title: 'entries.create',
    submitButton: 'create',
    icon: 'tabler:plus',
    onClose,
    namespace: 'apps.minecraftSchematicStorage'
  })
    .typesMap({
      name: 'text',
      file: 'file',
      thumbnail: 'file'
    })
    .setupFields({
      name: {
        label: 'Name',
        placeholder: 'My Awesome Schematic',
        icon: 'tabler:building-castle',
        required: true
      },
      file: {
        icon: 'tabler:file-upload',
        label: 'Litematic File',
        optional: false,
        required: true,
        validator: (value: string | File | null) => {
          if (openType === 'update' && value === 'keep') {
            return true
          }

          if (typeof value === 'string') {
            throw new Error('Please upload a valid schematic file.')
          }

          if (
            value &&
            value.name.split('.').pop()?.toLowerCase() !== 'litematic'
          ) {
            throw new Error('Only .litematic files are allowed.')
          }

          return true
        }
      },
      thumbnail: {
        icon: 'tabler:photo',
        label: 'Thumbnail Image',
        optional: true,
        required: false,
        acceptedMimeTypes: {
          image: ['png', 'jpeg', 'jpg', 'webp']
        }
      }
    })
    .initialData({
      name: initialData?.name || '',
      file: getFormFileFieldInitialData(
        forgeAPI,
        initialData,
        initialData?.file
      ),
      thumbnail: getFormFileFieldInitialData(
        forgeAPI,
        initialData,
        initialData?.thumbnail
      )
    })
    .onSubmit(async values => {
      await mutation.mutateAsync(values)
    })
    .build()

  return <FormModal {...formProps} />
}

export default ModifyEntryModal
