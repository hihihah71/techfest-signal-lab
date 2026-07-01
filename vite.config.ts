import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

type PromptTierPayload = {
  id?: string
  title?: string
  description?: string
  minScore?: number
  prompt?: string
  variant?: string
  playerName?: string
  previewImages?: string[]
  referenceImages?: string[]
}

type GenerateRequest = {
  portrait?: string
  selectedPrompt?: PromptTierPayload
  settings?: {
    provider?: string
    replicateModel?: string
    apiKey?: string
    endpoint?: string
  }
}

type SaveSettingsRequest = {
  eventName?: string
  gameDurationSeconds?: number
  provider?: string
  replicateModel?: string
  apiKey?: string
  endpoint?: string
  prompts?: PromptTierPayload[]
}

type ReplicatePrediction = {
  status?: 'starting' | 'processing' | 'succeeded' | 'failed' | 'canceled'
  output?: unknown
  error?: unknown
  urls?: {
    get?: string
  }
}

type ReplicateModelSchemaResponse = {
  latest_version?: {
    openapi_schema?: {
      components?: {
        schemas?: {
          Input?: {
            properties?: Record<string, unknown>
          }
        }
      }
    }
  }
}

const REPLICATE_MODELS = {
  'google/nano-banana-2': {
    endpoint: 'https://api.replicate.com/v1/models/google/nano-banana-2/predictions',
    schemaEndpoint: 'https://api.replicate.com/v1/models/google/nano-banana-2',
    outputFormat: 'png',
    resolution: '1K',
  },
  'google/nano-banana-pro': {
    endpoint: 'https://api.replicate.com/v1/models/google/nano-banana-pro/predictions',
    schemaEndpoint: 'https://api.replicate.com/v1/models/google/nano-banana-pro',
    outputFormat: 'png',
    resolution: '1K',
  },
} as const
type ReplicateModelId = keyof typeof REPLICATE_MODELS
type ReplicateModelConfig = (typeof REPLICATE_MODELS)[ReplicateModelId]
const TERMINAL_REPLICATE_STATUSES = new Set(['succeeded', 'failed', 'canceled'])
const IMAGE_INPUT_PRIORITY = ['image_input', 'input_images', 'images', 'input_image', 'image']

type MiddlewareRequest = {
  url?: string
  method?: string
  destroy: () => void
  on: (event: 'data' | 'end' | 'error', listener: (chunk?: unknown) => void) => void
}

type MiddlewareResponse = {
  statusCode: number
  setHeader: (name: string, value: string) => void
  end: (body: string | Uint8Array) => void
}

function readJsonBody<T = GenerateRequest>(req: MiddlewareRequest) {
  return new Promise<T>((resolve, reject) => {
    let body = ''
    req.on('data', (chunk) => {
      body += String(chunk ?? '')
      if (body.length > 48_000_000) {
        reject(new Error('Request quá lớn.'))
        req.destroy()
      }
    })
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}') as T)
      } catch {
        reject(new Error('Request không phải JSON hợp lệ.'))
      }
    })
    req.on('error', reject)
  })
}

function sendJson(res: MiddlewareResponse, statusCode: number, payload: unknown) {
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(payload))
}

function getWorkspaceRoot() {
  return ((globalThis as { process?: { cwd: () => string } }).process?.cwd() || '').replace(/\\/g, '/')
}

async function getFs() {
  return new Function('return import("node:fs/promises")')() as Promise<{
    mkdir: (path: string, options?: { recursive?: boolean }) => Promise<void>
    rm: (path: string, options?: { recursive?: boolean, force?: boolean }) => Promise<void>
    readFile: (path: string) => Promise<Uint8Array>
    writeFile: (path: string, data: string | Uint8Array) => Promise<void>
  }>
}

function joinPath(...parts: string[]) {
  return parts.join('/').replace(/\/+/g, '/').replace(/^([A-Za-z]):\//, '$1:/')
}

function sanitizeFilePart(value: unknown, fallback: string) {
  const normalized = typeof value === 'string' ? value.trim() : ''
  return (normalized || fallback)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    || fallback
}

function imageExtensionFromMime(mime: string) {
  if (mime.includes('png')) return 'png'
  if (mime.includes('webp')) return 'webp'
  if (mime.includes('gif')) return 'gif'
  if (mime.includes('avif')) return 'avif'
  return 'jpg'
}

function imageMimeFromExtension(extension: string) {
  const normalized = extension.toLowerCase()
  if (normalized === 'png') return 'image/png'
  if (normalized === 'webp') return 'image/webp'
  if (normalized === 'gif') return 'image/gif'
  if (normalized === 'avif') return 'image/avif'
  return 'image/jpeg'
}

function decodeDataUrl(image: string) {
  const match = image.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/)
  if (!match) return null
  const BufferCtor = new Function('return Buffer')() as { from: (value: string, encoding: string) => Uint8Array }
  return {
    data: BufferCtor.from(match[2], 'base64'),
    extension: imageExtensionFromMime(match[1]),
  }
}

async function readImageForFile(image: string, workspaceRoot: string) {
  const dataImage = decodeDataUrl(image)
  if (dataImage) return dataImage

  if (image.startsWith('/src/')) {
    const fs = await getFs()
    const extension = image.match(/\.([a-zA-Z0-9]+)(?:\?|$)/)?.[1] || 'jpg'
    return {
      data: await fs.readFile(joinPath(workspaceRoot, image.replace(/^\/+/, ''))),
      extension,
    }
  }

  if (/^https?:\/\//.test(image)) {
    const response = await fetch(image)
    if (!response.ok) throw new Error(`Không thể tải lại ảnh ${image}.`)
    const contentType = response.headers.get('content-type') || 'image/jpeg'
    return {
      data: new Uint8Array(await response.arrayBuffer()),
      extension: imageExtensionFromMime(contentType),
    }
  }

  return null
}

async function normalizeImageForReplicate(image: string, workspaceRoot: string) {
  const imageFile = await readImageForFile(image, workspaceRoot)
  if (!imageFile) return null

  const BufferCtor = new Function('return Buffer')() as {
    from: (value: Uint8Array) => { toString: (encoding: string) => string }
  }
  return `data:${imageMimeFromExtension(imageFile.extension)};base64,${BufferCtor.from(imageFile.data).toString('base64')}`
}

async function writePromptImages(promptId: string, kind: 'preview' | 'reference', images: string[], workspaceRoot: string) {
  const fs = await getFs()
  const folder = joinPath(workspaceRoot, 'src/content/prompts/images', promptId, kind)
  await fs.mkdir(folder, { recursive: true })

  for (const [index, image] of images.entries()) {
    const imageFile = await readImageForFile(image, workspaceRoot)
    if (!imageFile) continue
    await fs.writeFile(joinPath(folder, `${index + 1}.${imageFile.extension}`), imageFile.data)
  }
}

async function savePromptContent(payload: SaveSettingsRequest) {
  if (!Array.isArray(payload.prompts)) throw new Error('Thiếu danh sách prompt để lưu.')

  const workspaceRoot = getWorkspaceRoot()
  if (!workspaceRoot) throw new Error('Không xác định được workspace để ghi file.')

  const fs = await getFs()
  const promptFolder = joinPath(workspaceRoot, 'src/content/prompts')
  const imageRoot = joinPath(promptFolder, 'images')
  await fs.mkdir(promptFolder, { recursive: true })
  await fs.rm(imageRoot, { recursive: true, force: true })
  await fs.mkdir(imageRoot, { recursive: true })

  const prompts = payload.prompts.map((prompt, index) => {
    const id = sanitizeFilePart(prompt.id, `prompt-${index + 1}`)
    return {
      id,
      title: typeof prompt.title === 'string' && prompt.title.trim() ? prompt.title.trim() : `Prompt ${index + 1}`,
      description: typeof prompt.description === 'string' ? prompt.description.trim() : '',
      minScore: Math.max(0, Math.min(5, Number(prompt.minScore) || 0)),
      prompt: typeof prompt.prompt === 'string' ? prompt.prompt.trim() : '',
      previewImages: Array.isArray(prompt.previewImages) ? prompt.previewImages : [],
      referenceImages: Array.isArray(prompt.referenceImages) ? prompt.referenceImages : [],
    }
  }).sort((first, second) => first.minScore - second.minScore)

  const ids = new Set<string>()
  for (const prompt of prompts) {
    if (!prompt.prompt) throw new Error(`Prompt ${prompt.id}: nội dung prompt không được rỗng.`)
    if (ids.has(prompt.id)) throw new Error(`Prompt ${prompt.id}: id bị trùng sau khi chuẩn hóa.`)
    ids.add(prompt.id)
    await writePromptImages(prompt.id, 'preview', prompt.previewImages, workspaceRoot)
    await writePromptImages(prompt.id, 'reference', prompt.referenceImages.slice(0, 13), workspaceRoot)
  }

  const jsonPrompts = prompts.map((prompt) => ({
    id: prompt.id,
    title: prompt.title,
    description: prompt.description,
    minScore: prompt.minScore,
    prompt: prompt.prompt,
  }))
  await fs.writeFile(joinPath(promptFolder, 'prompts.json'), `${JSON.stringify(jsonPrompts, null, 2)}\n`)
}

function extractImageUrl(output: unknown): string | null {
  if (typeof output === 'string') return output
  if (Array.isArray(output)) {
    for (const item of output) {
      const url = extractImageUrl(item)
      if (url) return url
    }
  }
  if (output && typeof output === 'object') {
    const record = output as Record<string, unknown>
    for (const key of ['url', 'image', 'image_url', 'output']) {
      const url = extractImageUrl(record[key])
      if (url) return url
    }
  }
  return null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object')
}

function resolveReplicateModel(model?: string) {
  return Object.prototype.hasOwnProperty.call(REPLICATE_MODELS, model || '')
    ? REPLICATE_MODELS[model as ReplicateModelId]
    : REPLICATE_MODELS['google/nano-banana-2']
}

function resolveReplicateModelId(model?: string): ReplicateModelId {
  return Object.prototype.hasOwnProperty.call(REPLICATE_MODELS, model || '')
    ? model as ReplicateModelId
    : 'google/nano-banana-2'
}

async function getReplicateInputProperties(apiKey: string, model: ReplicateModelConfig = REPLICATE_MODELS['google/nano-banana-2']) {
  try {
    const response = await fetch(model.schemaEndpoint, {
      headers: { Authorization: `Bearer ${apiKey}` },
    })
    if (!response.ok) return null
    const schema = (await response.json()) as ReplicateModelSchemaResponse
    return schema.latest_version?.openapi_schema?.components?.schemas?.Input?.properties || null
  } catch {
    return null
  }
}

function buildImageInputCandidates(
  properties: Record<string, unknown> | null,
  prompt: string,
  inputImages: string[],
  portrait: string,
) {
  const baseInput = { prompt, aspect_ratio: 'match_input_image', output_format: 'png' }
  const schemaKeys = properties
    ? IMAGE_INPUT_PRIORITY.filter((key) => Object.prototype.hasOwnProperty.call(properties, key))
    : []
  const keys = [...schemaKeys, ...IMAGE_INPUT_PRIORITY.filter((key) => !schemaKeys.includes(key))]

  return keys.map((key) => {
    const property = properties?.[key]
    const expectsArray = key === 'image_input' || key === 'input_images' || key === 'images'
      || (isRecord(property) && property.type === 'array')
    return {
      label: key,
      input: {
        ...baseInput,
        [key]: expectsArray ? inputImages : portrait,
      },
    }
  })
}

async function callReplicate(apiKey: string, endpoint: string, input: Record<string, unknown>) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Cancel-After': '120s',
      'Content-Type': 'application/json',
      Prefer: 'wait=60',
    },
    body: JSON.stringify({ input }),
  })
  const data = (await response.json().catch(() => ({}))) as ReplicatePrediction
  if (!response.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : `Replicate trả về lỗi HTTP ${response.status}.`)
  }
  return data
}

async function pollReplicate(apiKey: string, prediction: ReplicatePrediction) {
  let current = prediction
  for (let attempt = 0; attempt < 45; attempt += 1) {
    if (current.status && TERMINAL_REPLICATE_STATUSES.has(current.status)) return current
    if (!current.urls?.get) return current
    await new Promise((resolve) => setTimeout(resolve, 2000))
    const response = await fetch(current.urls.get, {
      headers: { Authorization: `Bearer ${apiKey}` },
    })
    current = (await response.json()) as ReplicatePrediction
  }
  return current
}

async function generateWithReplicate(payload: GenerateRequest) {
  const apiKey = payload.settings?.apiKey?.trim()
  const modelId = resolveReplicateModelId(payload.settings?.replicateModel)
  const model = resolveReplicateModel(modelId)
  const rawPortrait = payload.portrait
  const basePrompt = payload.selectedPrompt?.prompt?.trim()
  const rawReferenceImages = (payload.selectedPrompt?.referenceImages || [])
    .filter((image): image is string => typeof image === 'string' && image.trim().length > 0)
    .slice(0, 13)

  if (!apiKey) throw new Error('Missing Replicate API token.')
  if (!rawPortrait) throw new Error('Missing participant portrait input.')
  if (!basePrompt) throw new Error('Missing prompt text.')

  const workspaceRoot = getWorkspaceRoot()
  const portrait = await normalizeImageForReplicate(rawPortrait, workspaceRoot)
  if (!portrait) throw new Error('Cannot prepare participant portrait for Replicate.')

  const referenceImages = (await Promise.all(
    rawReferenceImages.map((image) => normalizeImageForReplicate(image, workspaceRoot)),
  )).filter((image): image is string => Boolean(image))

  const inputImages = [portrait, ...referenceImages]
  const referenceRole = referenceImages.length > 0
    ? 'Image 2 and any later images = composition, pose, background layout, style, lighting, material, and visual reference only. Do not borrow facial features from Image 2 or later images.'
    : 'No extra visual reference image is attached. Use the selected prompt text for style and composition only, while Image 1 remains the identity reference.'
  const prompt = payload.selectedPrompt?.variant ? basePrompt : `CRITICAL IDENTITY LOCK:
  Image 1 is the only authoritative identity reference for the real human participant. Preserve the same person from Image 1: face shape, facial proportions, eyes, nose, mouth, jawline, skin tone family, age impression, gender presentation, and natural likeness. The final face must still be clearly recognizable as the person in Image 1.
  
  PREMIUM FACE ENHANCEMENT:
  Apply premium natural portrait enhancement while preserving identity. Keep the same facial structure, facial proportions, eyes, nose, mouth, jawline, skin tone family, age impression, and overall recognizable likeness, but improve the face to look cleaner, healthier, sharper, more photogenic, and more cinematic.
  
  Remove or reduce temporary imperfections from the input portrait such as dark under-eye circles, tired-looking eyes, uneven skin tone, harsh shadows, dull lighting, acne marks, blemishes, redness, and rough skin texture. Brighten the eyes naturally, improve facial lighting, smooth the skin moderately, and add subtle healthy skin glow.
  
  The result should look like the same person on their best day, enhanced by a high-end portrait retouching app or professional photoshoot. Do not change the core identity, do not alter the facial proportions, and do not turn the person into a generic model, celebrity, anime, CGI, or doll-like face.
  
  IMAGE ROLE INSTRUCTIONS:
  Image 1 = identity and face reference only.
  ${referenceRole}
  
  STYLE BRIEF FROM SELECTED PROMPT:
  ${basePrompt}
  
  SCENE EXECUTION:
  Create a high-end cinematic poster result following the selected prompt's composition, background layout, lighting direction, pose, character styling, and atmosphere. If the selected prompt describes replacing a character with the participant, use the real human participant from Image 1.
  
  Make the participant look cooler, sharper, and more visually striking while preserving identity: confident eyes, calm intense expression, stronger jaw definition through lighting, cleaner skin, brighter eyes, improved under-eye area, messy windswept hair with more volume, and a subtle heroic presence. The participant must remain photorealistic, not anime, not CGI, not plastic, not waxy, and not celebrity-like.
  
  Upgrade the outfit and silhouette: make the clothing more premium, stylish, fitted, textured, and battle-ready, with stronger fabric folds, richer material detail, and a cleaner heroic silhouette. Do not make the outfit look plain, loose, flat, or casual unless the selected prompt explicitly requires it.
  
  CINEMATIC IMPACT:
  Increase the dramatic impact with strong rim lighting, deep shadows, high contrast, moody blue-black color grading, subtle blue energy glow, atmospheric particles, and better separation between foreground characters and background. Make the image feel dark, powerful, stylish, and iconic, like a premium anime/live-action crossover poster.
  
  COMPOSITION:
  Follow the selected prompt composition closely, but improve the attitude and camera language: use a slightly lower camera angle, stronger posture, broader shoulders, cleaner silhouette, and more dominant hero-shot framing when appropriate. Maintain a calm, confident, powerful pose. Keep strong visual contrast between photorealistic human photography and any stylized/anime/reference elements. The lighting should connect all elements naturally, but do not stylize the human face into anime.
  
  QUALITY TARGET:
  Ultra-detailed, cinematic, sharp focus, dramatic high-contrast lighting, deep shadows, strong blue rim light, moody blue-black grading, realistic depth, premium poster composition, stylish, intense, powerful, iconic, high-end visual finish.
  
  NEGATIVE INSTRUCTIONS:
  Do not change the participant's identity.
  Do not create a new face.
  Do not over-beautify into a different person.
  Do not preserve temporary facial flaws such as dark under-eye circles, tired eyes, dull skin, acne marks, harsh shadows, or uneven lighting.
  Do not make the human participant look like an anime character.
  Do not make the face too smooth, plastic, waxy, doll-like, or CGI.
  Do not add goggles unless explicitly required by the selected prompt.
  Do not copy facial features from any reference character or style image.
  Do not distort the eyes, nose, mouth, jawline, facial proportions, or age impression.
  Do not make the scene flat, bright, casual, bland, or low-energy.
  Do not make the pose weak or awkward.
  Do not make the outfit look like cheap cosplay.
  Do not make the lighting soft, plain, or evenly lit.
  Do not lose the dark powerful cinematic atmosphere.
  Do not make the background visually noisy without depth separation.`
  const properties = await getReplicateInputProperties(apiKey, model)
  const supportsImageInput = properties
    ? Object.prototype.hasOwnProperty.call(properties, 'image_input')
    : modelId === 'google/nano-banana-2'
  const input = {
    prompt,
    aspect_ratio: supportsImageInput ? 'match_input_image' : '4:3',
    resolution: model.resolution,
    output_format: model.outputFormat,
    ...(supportsImageInput ? { image_input: inputImages.slice(0, 14) } : {}),
  }

  console.info(`[techfest-generate-api] Replicate model: ${modelId}; image_input: ${supportsImageInput ? inputImages.length : 0} image(s) (portrait: ${supportsImageInput ? 1 : 0}, references: ${supportsImageInput ? referenceImages.length : 0})`)
  const prediction = await pollReplicate(apiKey, await callReplicate(apiKey, model.endpoint, input))
  if (prediction.status === 'failed' || prediction.status === 'canceled') {
    throw new Error(typeof prediction.error === 'string' ? prediction.error : 'Replicate could not generate an image.')
  }
  const imageUrl = extractImageUrl(prediction.output)
  if (!imageUrl) throw new Error('Replicate finished but did not return an image URL.')
  return imageUrl
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function generateWithReplicateLegacy(payload: GenerateRequest) {
  const apiKey = payload.settings?.apiKey?.trim()
  const portrait = payload.portrait
  const basePrompt = payload.selectedPrompt?.prompt?.trim()
  const referenceImages = (payload.selectedPrompt?.referenceImages || [])
    .filter((image): image is string => typeof image === 'string' && image.startsWith('data:image/'))
    .slice(0, 13)
  if (!apiKey) throw new Error('Thiếu Replicate API token.')
  if (!portrait) throw new Error('Thiếu ảnh chân dung đầu vào.')
  if (!basePrompt) throw new Error('Thiếu prompt để tạo ảnh.')

  const inputImages = [portrait, ...referenceImages]
  const referenceInstruction = referenceImages.length > 0
    ? ` The first image is the participant portrait. The following ${referenceImages.length} image${referenceImages.length > 1 ? 's are' : ' is'} reference output/style material. Use them for composition, color, lighting, material language, and final look while keeping the participant identity from the first image.`
    : ' Use the provided portrait as the main subject.'
  const prompt = `${basePrompt}${referenceInstruction} Preserve the person's identity, face structure, and natural likeness.`
  const properties = await getReplicateInputProperties(apiKey)
  const candidates = buildImageInputCandidates(properties, prompt, inputImages, portrait)

  let lastError: unknown
  for (const candidate of candidates) {
    try {
      console.info(`[techfest-generate-api] Replicate input field: ${candidate.label}; images: ${inputImages.length}`)
      const prediction = await pollReplicate(apiKey, await callReplicate(apiKey, REPLICATE_MODELS['google/nano-banana-2'].endpoint, candidate.input))
      if (prediction.status === 'failed' || prediction.status === 'canceled') {
        throw new Error(typeof prediction.error === 'string' ? prediction.error : 'Replicate không tạo được ảnh.')
      }
      const imageUrl = extractImageUrl(prediction.output)
      if (!imageUrl) throw new Error('Replicate đã chạy xong nhưng không trả về URL ảnh.')
      return imageUrl
    } catch (error) {
      lastError = error
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Không thể gọi Replicate.')
}

async function proxyDownload(url: string, res: MiddlewareResponse) {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Không thể tải ảnh kết quả để tạo link download.')
  const contentType = response.headers.get('content-type') || 'image/jpeg'
  const extension = contentType.includes('png') ? 'png' : contentType.includes('webp') ? 'webp' : 'jpg'
  const buffer = await response.arrayBuffer()
  res.statusCode = 200
  res.setHeader('Content-Type', contentType)
  res.setHeader('Content-Disposition', `attachment; filename="techfest-result.${extension}"`)
  res.end(new Uint8Array(buffer))
}

function generateApiMiddleware() {
  return async (req, res, next) => {
    if (req.url === '/api/save-settings' && req.method === 'POST') {
      try {
        const payload = await readJsonBody<SaveSettingsRequest>(req)
        await savePromptContent(payload)
        sendJson(res, 200, { ok: true })
      } catch (error) {
        sendJson(res, 500, { error: error instanceof Error ? error.message : 'Không thể lưu prompt xuống file.' })
      }
      return
    }

    if (req.url?.startsWith('/api/download-result') && req.method === 'GET') {
      try {
        const requestUrl = new URL(req.url, 'http://localhost')
        const imageUrl = requestUrl.searchParams.get('url')
        if (!imageUrl || !/^https?:\/\//.test(imageUrl)) throw new Error('Link ảnh không hợp lệ.')
        await proxyDownload(imageUrl, res)
      } catch (error) {
        sendJson(res, 500, { error: error instanceof Error ? error.message : 'Không thể tải ảnh.' })
      }
      return
    }

    if (req.url !== '/api/generate' || req.method !== 'POST') {
      next()
      return
    }

    try {
      const payload = await readJsonBody(req)
      if (payload.settings?.provider === 'replicate') {
        const imageUrl = await generateWithReplicate(payload)
        sendJson(res, 200, { imageUrl })
        return
      }

      if (payload.settings?.provider === 'custom' && payload.settings.endpoint) {
        const response = await fetch(payload.settings.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(payload.settings.apiKey ? { Authorization: `Bearer ${payload.settings.apiKey}` } : {}),
          },
          body: JSON.stringify(payload),
        })
        const data = (await response.json().catch(() => ({}))) as { imageUrl?: string, error?: string }
        if (!response.ok || !data.imageUrl) throw new Error(data.error || 'Custom endpoint không trả về imageUrl.')
        sendJson(res, 200, { imageUrl: data.imageUrl })
        return
      }

      throw new Error('Provider này chưa được triển khai. Hãy chọn Replicate trong phần cài đặt.')
    } catch (error) {
      sendJson(res, 500, { error: error instanceof Error ? error.message : 'Không thể tạo ảnh.' })
    }
  }
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'techfest-generate-api',
      configureServer(server) {
        server.middlewares.use(generateApiMiddleware())
      },
      configurePreviewServer(server) {
        server.middlewares.use(generateApiMiddleware())
      },
    },
  ],
})
