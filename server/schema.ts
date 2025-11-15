import z from 'zod'

const minecraftSchematicStorageSchemas = {
  entries: {
    schema: z.object({
      name: z.string(),
      width: z.number(),
      height: z.number(),
      length: z.number(),
      block_count: z.number(),
      file: z.string(),
      created: z.string(),
      thumbnail: z.string()
    }),
    raw: {
      id: 'pbc_97610878',
      listRule: '@request.auth.id != ""',
      viewRule: '@request.auth.id != ""',
      createRule: '@request.auth.id != ""',
      updateRule: '@request.auth.id != ""',
      deleteRule: '@request.auth.id != ""',
      name: 'minecraft_schematic_storage__entries',
      type: 'base',
      fields: [
        {
          autogeneratePattern: '[a-z0-9]{15}',
          hidden: false,
          id: 'text3208210256',
          max: 15,
          min: 15,
          name: 'id',
          pattern: '^[a-z0-9]+$',
          presentable: false,
          primaryKey: true,
          required: true,
          system: true,
          type: 'text'
        },
        {
          autogeneratePattern: '',
          hidden: false,
          id: 'text1579384326',
          max: 0,
          min: 0,
          name: 'name',
          pattern: '',
          presentable: false,
          primaryKey: false,
          required: false,
          system: false,
          type: 'text'
        },
        {
          hidden: false,
          id: 'number2350531887',
          max: null,
          min: null,
          name: 'width',
          onlyInt: false,
          presentable: false,
          required: false,
          system: false,
          type: 'number'
        },
        {
          hidden: false,
          id: 'number4115522831',
          max: null,
          min: null,
          name: 'height',
          onlyInt: false,
          presentable: false,
          required: false,
          system: false,
          type: 'number'
        },
        {
          hidden: false,
          id: 'number25009842',
          max: null,
          min: null,
          name: 'length',
          onlyInt: false,
          presentable: false,
          required: false,
          system: false,
          type: 'number'
        },
        {
          hidden: false,
          id: 'number1120436868',
          max: null,
          min: null,
          name: 'block_count',
          onlyInt: false,
          presentable: false,
          required: false,
          system: false,
          type: 'number'
        },
        {
          hidden: false,
          id: 'file2359244304',
          maxSelect: 1,
          maxSize: 9999999999,
          mimeTypes: [],
          name: 'file',
          presentable: false,
          protected: false,
          required: false,
          system: false,
          thumbs: [],
          type: 'file'
        },
        {
          hidden: false,
          id: 'date2990389176',
          max: '',
          min: '',
          name: 'created',
          presentable: false,
          required: false,
          system: false,
          type: 'date'
        },
        {
          hidden: false,
          id: 'file3277268710',
          maxSelect: 1,
          maxSize: 9999999999,
          mimeTypes: [
            'image/jpeg',
            'image/png',
            'image/svg+xml',
            'image/gif',
            'image/webp'
          ],
          name: 'thumbnail',
          presentable: false,
          protected: false,
          required: false,
          system: false,
          thumbs: ['1024x0'],
          type: 'file'
        }
      ],
      indexes: [],
      system: false
    }
  }
}

export default minecraftSchematicStorageSchemas
