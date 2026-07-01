import type { Settings } from './types'
import { promptContents } from './content/promptContent'

export const defaultSettings: Settings = {
  eventName: 'TECH FEST 2026',
  gameDurationSeconds: 45,
  provider: 'replicate',
  replicateModel: 'google/nano-banana-2',
  apiKey: '',
  endpoint: '',
  prompts: promptContents,
}
