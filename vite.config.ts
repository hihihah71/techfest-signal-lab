import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

type PromptTierPayload = {
  title?: string
  prompt?: string
  previewImages?: string[]
  referenceImages?: string[]
}

type GenerateRequest = {
  portrait?: string
  selectedPrompt?: PromptTierPayload
  settings?: {
    provider?: string
    apiKey?: string
    endpoint?: string
  }
}

type ReplicatePrediction = {
  status?: 'starting' | 'processing' | 'succeeded' | 'failed' | 'canceled'
  output?: unknown
  error?: unknown
  urls?: {
    get?: string
  }
}

type ReplicateModel = {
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

const REPLICATE_MODEL_ENDPOINT = 'https://api.replicate.com/v1/models/google/nano-banana-2/predictions'
const REPLICATE_MODEL_SCHEMA_ENDPOINT = 'https://api.replicate.com/v1/models/google/nano-banana-2'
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

function readJsonBody(req: MiddlewareRequest) {
  return new Promise<GenerateRequest>((resolve, reject) => {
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
        resolve(JSON.parse(body || '{}') as GenerateRequest)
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

async function getReplicateInputProperties(apiKey: string) {
  try {
    const response = await fetch(REPLICATE_MODEL_SCHEMA_ENDPOINT, {
      headers: { Authorization: `Bearer ${apiKey}` },
    })
    if (!response.ok) return null
    const model = (await response.json()) as ReplicateModel
    return model.latest_version?.openapi_schema?.components?.schemas?.Input?.properties || null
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
  const baseInput = { prompt, aspect_ratio: 'match_input_image', output_format: 'jpg' }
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

async function callReplicate(apiKey: string, input: Record<string, unknown>) {
  const response = await fetch(REPLICATE_MODEL_ENDPOINT, {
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
      const prediction = await pollReplicate(apiKey, await callReplicate(apiKey, candidate.input))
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
