export type Screen = 'landing' | 'game' | 'score' | 'prompt' | 'camera' | 'generating' | 'result'

export type PromptTier = {
  id: string
  title: string
  description: string
  prompt: string
  minScore: number
}

export type Provider = 'openai' | 'google' | 'stability' | 'custom'

export type Settings = {
  eventName: string
  gameDurationSeconds: number
  provider: Provider
  apiKey: string
  endpoint: string
  prompts: PromptTier[]
}
