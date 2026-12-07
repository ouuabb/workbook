import { promises as fs } from 'node:fs'
import path from 'node:path'
import { deflateRawSync } from 'node:zlib'

/* ZIP 打包：只用 Node 内置模块，保证 Windows 与 GitHub Actions 一致。 */
/* ------------------------------------------------------------------ */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let i = 0; i < 256; i += 1) {
    let value = i
    for (let j = 0; j < 8; j += 1) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
    }
    table[i] = value >>> 0
  }
  return table
})()

function crc32(buffer) {
  let value = 0xffffffff
  for (const byte of buffer) {
    value = CRC_TABLE[(value ^ byte) & 0xff] ^ (value >>> 8)
  }
  return (value ^ 0xffffffff) >>> 0
}

function dosDateTime(date) {
  const value = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date()
  const year = Math.max(1980, value.getFullYear())
  return {
    time:
      (value.getHours() << 11) |
      (value.getMinutes() << 5) |
      Math.floor(value.getSeconds() / 2),
    date: ((year - 1980) << 9) | ((value.getMonth() + 1) << 5) | value.getDate()
  }
}

/**
 * 生成单层 ZIP：压缩包里只有一个项目根目录。
 * 条目用 deflate；压缩后反而变大时退回 store，避免无效压缩。
 */
async function writeZip(sourceDir, targetFile) {
  const files = []

  async function walk(dir, relative = '') {
    const entries = await fs.readdir(dir, { withFileTypes: true })
    entries.sort((left, right) => left.name.localeCompare(right.name))

    for (const entry of entries) {
      if (
        entry.name === 'node_modules' ||
        entry.name === 'dist' ||
        entry.name === '.npm-cache' ||
        entry.name === '.git' ||
        entry.name === '.DS_Store' ||
        entry.name.endsWith('.log')
      ) {
        continue
      }

      const full = path.join(dir, entry.name)
      const next = relative ? `${relative}/${entry.name}` : entry.name

      if (entry.isDirectory()) {
        await walk(full, next)
      } else if (entry.isFile()) {
        files.push({ full, name: next })
      }
    }
  }

  await walk(sourceDir)

  const localChunks = []
  const centralChunks = []
  let offset = 0

  for (const file of files) {
    const data = await fs.readFile(file.full)
    const stat = await fs.stat(file.full)
    const compressed = deflateRawSync(data, { level: 9 })
    const useDeflate = compressed.length < data.length
    const body = useDeflate ? compressed : data
    const method = useDeflate ? 8 : 0
    const checksum = crc32(data)
    const { time, date } = dosDateTime(stat.mtime)
    const name = Buffer.from(file.name, 'utf8')

    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0x0800, 6)
    local.writeUInt16LE(method, 8)
    local.writeUInt16LE(time, 10)
    local.writeUInt16LE(date, 12)
    local.writeUInt32LE(checksum, 14)
    local.writeUInt32LE(body.length, 18)
    local.writeUInt32LE(data.length, 22)
    local.writeUInt16LE(name.length, 26)
    local.writeUInt16LE(0, 28)
    localChunks.push(local, name, body)

    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(0x0314, 4)
    central.writeUInt16LE(20, 6)
    central.writeUInt16LE(0x0800, 8)
    central.writeUInt16LE(method, 10)
    central.writeUInt16LE(time, 12)
    central.writeUInt16LE(date, 14)
    central.writeUInt32LE(checksum, 16)
    central.writeUInt32LE(body.length, 20)
    central.writeUInt32LE(data.length, 24)
    central.writeUInt16LE(name.length, 28)
    central.writeUInt16LE(0, 30)
    central.writeUInt16LE(0, 32)
    central.writeUInt16LE(0, 34)
    central.writeUInt16LE(0, 36)
    central.writeUInt32LE((0o100644 << 16) >>> 0, 38)
    central.writeUInt32LE(offset, 42)
    centralChunks.push(central, name)

    offset += local.length + name.length + body.length
  }

  const centralSize = centralChunks.reduce((total, chunk) => total + chunk.length, 0)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(0, 4)
  end.writeUInt16LE(0, 6)
  end.writeUInt16LE(files.length, 8)
  end.writeUInt16LE(files.length, 10)
  end.writeUInt32LE(centralSize, 12)
  end.writeUInt32LE(offset, 16)
  end.writeUInt16LE(0, 20)

  await fs.writeFile(targetFile, Buffer.concat([...localChunks, ...centralChunks, end]))
}

/** 只做行内代码与粗体的轻量标记，避免把示例文本当 HTML 注入。 */

export { writeZip }
