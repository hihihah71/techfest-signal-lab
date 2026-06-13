type KeywordData = {
  real_keywords: unknown
  noise_keywords: unknown
}

export type GameContent = {
  id: string
  image: string
  realKeywords: string[]
  noiseKeywords: string[]
  allKeywords: string[]
  targetCount: number
}

const keywordModules = import.meta.glob<KeywordData>('./games/keywords/*.json', {
  eager: true,
  import: 'default',
})

const imageModules = import.meta.glob<string>('./games/images/*.{png,jpg,jpeg,webp,avif,gif}', {
  eager: true,
  import: 'default',
  query: '?url',
})

function normalizeKeywords(values: unknown, field: string, gameId: string): string[] {
  if (!Array.isArray(values)) throw new Error(`Game ${gameId}: ${field} phải là một mảng.`)

  const normalized = values
    .filter((value): value is string => typeof value === 'string')
    .map((value) => value.trim())
    .filter(Boolean)

  if (normalized.length !== values.length) {
    throw new Error(`Game ${gameId}: ${field} chỉ được chứa chuỗi không rỗng.`)
  }

  return normalized
}

function getFileId(path: string) {
  return path.match(/\/([^/]+)\.[^.]+$/)?.[1] ?? ''
}

function createGameContent(path: string, keywordData: KeywordData): GameContent {
  const id = getFileId(path)
  const matchingImages = Object.entries(imageModules).filter(([imagePath]) => getFileId(imagePath) === id)
  if (matchingImages.length === 0) {
    throw new Error(`Game ${id}: thiếu ảnh tương ứng trong games/images/.`)
  }
  if (matchingImages.length > 1) {
    throw new Error(`Game ${id}: chỉ được có một ảnh mang ID ${id}.`)
  }

  const realKeywords = normalizeKeywords(keywordData.real_keywords, 'real_keywords', id)
  const noiseKeywords = normalizeKeywords(keywordData.noise_keywords, 'noise_keywords', id)
  const allKeywords = [...realKeywords, ...noiseKeywords]
  const uniqueKeywords = new Set(allKeywords.map((word) => word.toLocaleLowerCase('vi')))

  if (realKeywords.length === 0) throw new Error(`Game ${id}: real_keywords cần ít nhất một từ.`)
  if (noiseKeywords.length === 0) throw new Error(`Game ${id}: noise_keywords cần ít nhất một từ.`)
  if (uniqueKeywords.size !== allKeywords.length) throw new Error(`Game ${id}: keywords không được trùng nhau.`)

  return {
    id,
    image: matchingImages[0][1],
    realKeywords,
    noiseKeywords,
    allKeywords,
    targetCount: realKeywords.length,
  }
}

export const gameContents = Object.entries(keywordModules)
  .map(([path, data]) => createGameContent(path, data))
  .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }))

if (gameContents.length === 0) {
  throw new Error('Chưa có file keyword nào trong src/content/games/keywords/.')
}

const keywordIds = new Set(gameContents.map((game) => game.id))
const orphanImageIds = [...new Set(Object.keys(imageModules).map(getFileId))]
  .filter((id) => !keywordIds.has(id))

if (orphanImageIds.length > 0) {
  throw new Error(`Thiếu file keyword tương ứng cho ảnh: ${orphanImageIds.join(', ')}.`)
}

let gameBag: GameContent[] = []

function refillGameBag(previousId?: string) {
  gameBag = [...gameContents]
  for (let index = gameBag.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[gameBag[index], gameBag[swapIndex]] = [gameBag[swapIndex], gameBag[index]]
  }

  const nextIndex = gameBag.length - 1
  if (gameBag.length > 1 && gameBag[nextIndex].id === previousId) {
    ;[gameBag[nextIndex], gameBag[0]] = [gameBag[0], gameBag[nextIndex]]
  }
}

export function pickRandomGame(previousId?: string) {
  if (gameBag.length === 0) refillGameBag(previousId)
  return gameBag.pop() ?? gameContents[0]
}

export function shuffleKeywords(keywords: string[]) {
  const shuffled = [...keywords]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
  }
  return shuffled
}
