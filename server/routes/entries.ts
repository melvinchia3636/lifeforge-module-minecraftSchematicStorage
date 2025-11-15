import getMedia from '@functions/external/media'
import { forgeController, forgeRouter } from '@functions/routes'
import { ClientError } from '@functions/routes/utils/response'
import fs from 'fs'
import z from 'zod'

import { parseLitematic } from '../functions/litematicParser'

const list = forgeController
  .query()
  .description('List all schematic storage entries')
  .input({})
  .callback(({ pb }) =>
    pb.getFullList.collection('minecraft_schematic_storage__entries').execute()
  )

const create = forgeController
  .mutation()
  .description('Create a new schematic storage entry')
  .input({
    body: z.object({
      name: z.string()
    })
  })
  .media({
    file: {
      optional: false,
      multiple: false
    },
    thumbnail: {
      optional: true,
      multiple: false
    }
  })
  .callback(async ({ pb, body: { name }, media: { file, thumbnail } }) => {
    if (
      typeof file === 'string' ||
      file.filename.split('.').pop()?.toLowerCase() !== 'litematic' ||
      file.mimetype !== 'application/octet-stream'
    ) {
      throw new ClientError('Please upload a valid litematic file.')
    }

    try {
      const buffer = fs.readFileSync(file.path)

      const { blocks: parsedData, created } = await parseLitematic(buffer)

      const width =
        Math.max(...parsedData.map(block => block.x)) +
        1 /* +1 because positions are 0-indexed */

      const height = Math.max(...parsedData.map(block => block.y)) + 1

      const length = Math.max(...parsedData.map(block => block.z)) + 1

      const block_count = parsedData.length

      const record = await pb.create
        .collection('minecraft_schematic_storage__entries')
        .data({
          name,
          width,
          height,
          length,
          block_count,
          created,
          ...(await getMedia('thumbnail', thumbnail)),
          ...(await getMedia('file', file))
        })
        .execute()

      return record
    } catch (error) {
      throw new Error(
        'Failed to parse litematic file: ' + (error as Error).message
      )
    }
  })

const update = forgeController
  .mutation()
  .description('Update a schematic storage entry')
  .input({
    query: z.object({
      id: z.string()
    }),
    body: z.object({
      name: z.string()
    })
  })
  .existenceCheck('query', {
    id: 'minecraft_schematic_storage__entries'
  })
  .media({
    file: {
      optional: false,
      multiple: false
    },
    thumbnail: {
      optional: true,
      multiple: false
    }
  })
  .callback(
    async ({
      pb,
      query: { id },
      body: { name },
      media: { file, thumbnail }
    }) => {
      if (
        (typeof file === 'string' && file !== 'keep') ||
        (file &&
          file !== 'keep' &&
          (file.filename.split('.').pop()?.toLowerCase() !== 'litematic' ||
            file.mimetype !== 'application/octet-stream'))
      ) {
        throw new ClientError('Please upload a valid litematic file.')
      }

      if (file === 'keep') {
        return pb.update
          .collection('minecraft_schematic_storage__entries')
          .id(id)
          .data({
            name,
            ...(await getMedia('file', file)),
            ...(await getMedia('thumbnail', thumbnail))
          })
          .execute()
      }

      try {
        const buffer = fs.readFileSync(file.path)

        const { blocks: parsedData, created } = await parseLitematic(buffer)

        const width =
          Math.max(...parsedData.map(block => block.x)) +
          1 /* +1 because positions are 0-indexed */

        const height = Math.max(...parsedData.map(block => block.y)) + 1

        const length = Math.max(...parsedData.map(block => block.z)) + 1

        const block_count = parsedData.length

        const record = await pb.update
          .collection('minecraft_schematic_storage__entries')
          .id(id)
          .data({
            name,
            width,
            height,
            length,
            block_count,
            created,
            ...(await getMedia('thumbnail', thumbnail)),
            ...(await getMedia('file', file))
          })
          .execute()

        return record
      } catch (error) {
        throw new Error(
          'Failed to parse litematic file: ' + (error as Error).message
        )
      }
    }
  )

const remove = forgeController
  .mutation()
  .description('Remove a schematic storage entry')
  .input({
    query: z.object({
      id: z.string()
    })
  })
  .existenceCheck('query', {
    id: 'minecraft_schematic_storage__entries'
  })
  .callback(({ pb, query }) =>
    pb.delete
      .collection('minecraft_schematic_storage__entries')
      .id(query.id)
      .execute()
  )

export default forgeRouter({
  list,
  create,
  update,
  remove
})
