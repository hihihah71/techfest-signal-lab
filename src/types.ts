export type Screen = 'landing' | 'game' | 'score' | 'prompt' | 'camera' | 'generating' | 'result'

export type PromptTier = {
  id: string
  title: string
  description: string
  prompt: string
  minScore: number
  variant?: 'football-player' | 'football-card' | 'anime-crossover' | 'manga-awakening'
  playerName?: string
  optionName?: string
  previewImages?: string[]
  referenceImages?: string[]
}

export type Provider = 'replicate' | 'openai' | 'google' | 'stability' | 'custom'
export type ReplicateModelId = 'google/nano-banana-2' | 'google/nano-banana-pro'

export type Settings = {
  eventName: string
  gameDurationSeconds: number
  provider: Provider
  replicateModel: ReplicateModelId
  apiKey: string
  endpoint: string
  prompts: PromptTier[]
}
