// 下载 1909 年公版 Rider-Waite-Smith 牌面（720px JPEG）。
// 素材来源：https://github.com/mixvlad/TarotCards（Public-domain tarot decks）。
// 已存在且大于 1KB 的文件会跳过，可安全重复运行。
import { mkdir, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT_DIR = path.join(ROOT, 'public', 'cards')
const BASE = 'https://raw.githubusercontent.com/mixvlad/TarotCards/HEAD/tarot/rider-waite/720px'
const MIN_BYTES = 1000

const MAJOR_FILES = [
  '00_Fool',
  '01_Magician',
  '02_High_Priestess',
  '03_Empress',
  '04_Emperor',
  '05_Hierophant',
  '06_Lovers',
  '07_Chariot',
  '08_Strength',
  '09_Hermit',
  '10_Wheel_of_Fortune',
  '11_Justice',
  '12_Hanged_Man',
  '13_Death',
  '14_Temperance',
  '15_Devil',
  '16_Tower',
  '17_Star',
  '18_Moon',
  '19_Sun',
  '20_Judgement',
  '21_World',
]

const SUIT_PREFIX = {
  wands: 'Wands',
  cups: 'Cups',
  swords: 'Swords',
  pentacles: 'Pents',
}

function cardFiles() {
  const files = new Map()
  MAJOR_FILES.forEach((name, index) => {
    files.set(`major-${String(index).padStart(2, '0')}`, `${name}.jpg`)
  })
  for (const [suit, prefix] of Object.entries(SUIT_PREFIX)) {
    for (let rank = 1; rank <= 14; rank += 1) {
      const padded = String(rank).padStart(2, '0')
      files.set(`${suit}-${padded}`, `${prefix}${padded}.jpg`)
    }
  }
  return files
}

async function download(url, dest) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'MyTraot-dev/0.1 (local asset fetch; public-domain RWS deck)',
    },
    signal: AbortSignal.timeout(30_000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const buffer = Buffer.from(await res.arrayBuffer())
  if (buffer.length < MIN_BYTES) throw new Error(`响应过小（${buffer.length} 字节）`)
  await writeFile(dest, buffer)
  return buffer.length
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true })
  const files = cardFiles()
  const failed = []
  let downloaded = 0
  let skipped = 0

  for (const [id, filename] of files) {
    const dest = path.join(OUT_DIR, `${id}.jpg`)
    try {
      const existing = await stat(dest).catch(() => null)
      if (existing && existing.size > MIN_BYTES) {
        skipped += 1
        continue
      }
      const size = await download(`${BASE}/${filename}`, dest)
      downloaded += 1
      console.log(`✓ ${id}.jpg  ${(size / 1024).toFixed(0)} KB`)
    } catch (error) {
      failed.push(`${id} (${filename}): ${error.message}`)
      console.error(`✗ ${id}  ${error.message}`)
    }
  }

  console.log(`\n完成：新下载 ${downloaded}，跳过 ${skipped}，失败 ${failed.length}`)
  if (failed.length > 0) process.exitCode = 1
}

await main()