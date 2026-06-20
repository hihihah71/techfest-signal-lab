import type { PromptTier, Settings } from '../types'

export type GenerateInput = {
  portrait: string
  selectedPrompt: PromptTier
  settings: Settings
}

export async function generateImage(input: GenerateInput): Promise<string> {
  const { portrait, settings } = input

  if (!settings.apiKey) {
    await new Promise((resolve) => setTimeout(resolve, 3200))
    return portrait
  }

  // Provider calls belong in a server-side route so API keys never reach browsers.
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })

  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { error?: string } | null
    throw new Error(data?.error || 'Không thể tạo ảnh. Hãy kiểm tra provider và API key.')
  }
  const data = (await response.json()) as { imageUrl: string }
  return data.imageUrl
}
