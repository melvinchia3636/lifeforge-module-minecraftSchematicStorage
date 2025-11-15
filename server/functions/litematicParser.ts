import { Buffer } from 'buffer'
import moment from 'moment'
import pako from 'pako'
import { parse } from 'prismarine-nbt'

/** 区域尺寸 */
interface RegionSize {
  x: { value: number }
  y: { value: number }
  z: { value: number }
}

/** 方块定义（palette） */
interface BlockStateEntry {
  Name: { value: string }
  Properties?: {
    value: Record<string, { value: string }>
  }
}

/** 区域内容结构 */
interface LitematicRegionValue {
  BlockStates?: { value: bigint[] }
  BlockStatePalette?: {
    value: { value: BlockStateEntry[] }
  }
  Size?: { value: RegionSize }
  Position?: {
    value: { x: { value: number }; y: { value: number }; z: { value: number } }
  }
}

/** 区域外层结构 */
interface LitematicRegion {
  value: LitematicRegionValue
}

/** 单个方块在 3D 空间中的信息 */
export interface BlockData {
  x: number
  y: number
  z: number
  name: string
  properties: Record<string, string>
}

/** 解码 blockStates -> palette index */
function decodeBlockStates(
  blockStates: bigint[],
  paletteSize: number,
  size: [number, number, number]
): number[] {
  const bitsPerEntry = Math.max(2, Math.ceil(Math.log2(paletteSize)))

  const mask = (1n << BigInt(bitsPerEntry)) - 1n

  const totalBlocks = BigInt(size[0] * size[1] * size[2])

  const blocks: number[] = []

  let bitIndex = 0n

  for (let i = 0n; i < totalBlocks; i++) {
    const longIndex = bitIndex / 64n

    const bitOffset = bitIndex % 64n

    let value = (blockStates[Number(longIndex)] >> bitOffset) & mask

    const spill = bitOffset + BigInt(bitsPerEntry) - 64n

    if (spill > 0n && longIndex + 1n < BigInt(blockStates.length)) {
      const next = blockStates[Number(longIndex + 1n)] & ((1n << spill) - 1n)

      value |= next << (BigInt(bitsPerEntry) - spill)
    }

    blocks.push(Number(value))
    bitIndex += BigInt(bitsPerEntry)
  }

  return blocks
}

/** 读取 Litematic 文件并返回所有方块数据 */
export async function parseLitematic(bfr: ArrayBuffer | Uint8Array): Promise<{
  blocks: BlockData[]
  created: string
}> {
  const uint8 = pako.ungzip(new Uint8Array(bfr))

  const parsed = await new Promise<{ value: unknown }>((resolve, reject) => {
    parse(
      Buffer.from(uint8),
      (error: Error | null, value: { value: unknown }) => {
        if (error) reject(error)
        else resolve(value)
      }
    )
  })

  const schematic = parsed.value as {
    Regions?: { value: Record<string, LitematicRegion> }
    Metadata?: {
      value: {
        TimeCreated?: { value: number }
        Author?: { value: string }
      }
    }
  }

  console.log(schematic['Metadata'])

  if (!schematic.Regions) {
    throw new Error('Invalid Litematic file: Missing Regions')
  }

  const regions = schematic.Regions.value

  const allBlocks: BlockData[] = []

  for (const regionName in regions) {
    const region = regions[regionName].value

    const palette = region.BlockStatePalette?.value?.value

    const blockStates = region.BlockStates?.value

    const sizeObj = region.Size?.value

    if (!palette || !blockStates?.length || !sizeObj) continue

    const size: [number, number, number] = [
      Math.abs(sizeObj.x.value),
      Math.abs(sizeObj.y.value),
      Math.abs(sizeObj.z.value)
    ]

    const decoded = decodeBlockStates(blockStates, palette.length, size)

    const regionBlocks: BlockData[] = []

    const position = region.Position?.value

    const offset = {
      x: position?.x?.value ?? 0,
      y: position?.y?.value ?? 0,
      z: position?.z?.value ?? 0
    }

    const sizeX = sizeObj.x.value

    const sizeY = sizeObj.y.value

    const sizeZ = sizeObj.z.value

    const stepX = sizeX >= 0 ? 1 : -1

    const stepY = sizeY >= 0 ? 1 : -1

    const stepZ = sizeZ >= 0 ? 1 : -1

    for (let y = 0; y < Math.abs(sizeY); y++) {
      for (let z = 0; z < Math.abs(sizeZ); z++) {
        for (let x = 0; x < Math.abs(sizeX); x++) {
          const index = (y * size[2] + z) * size[0] + x

          const entry = palette[decoded[index]]

          if (!entry) continue

          const name = entry.Name.value ?? 'minecraft:air'

          if (name === 'minecraft:air') continue

          const props: Record<string, string> = {}

          const rawProps = entry.Properties?.value

          if (rawProps) {
            for (const key in rawProps) {
              props[key] = rawProps[key].value
            }
          }

          regionBlocks.push({
            x: offset.x + x * stepX,
            y: offset.y + y * stepY,
            z: offset.z + z * stepZ,
            name,
            properties: props
          })
        }
      }
    }

    allBlocks.push(...regionBlocks)
  }

  return {
    blocks: allBlocks,
    created:
      moment
        .unix(
          Number(schematic.Metadata?.value.TimeCreated?.value || Date.now()) /
            1000
        )
        .toISOString() || new Date().toISOString()
  }
}
