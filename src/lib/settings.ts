import { defaultSettings } from '../data'
import type { Settings } from '../types'
import { sortPromptsByMinScore } from './prompts'

const STORAGE_KEY = 'techfest-signal-lab-settings'

export function loadSettings(): Settings {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return defaultSettings
    const parsed = JSON.parse(saved) as Partial<Settings>
    return {
      ...defaultSettings,
      ...parsed,
      gameDurationSeconds: Math.max(10, Math.min(300, Number(parsed.gameDurationSeconds) || defaultSettings.gameDurationSeconds)),
      prompts: sortPromptsByMinScore((parsed.prompts || defaultSettings.prompts).map((prompt) => ({
          ...prompt,
          previewImages: Array.isArray(prompt.previewImages)
            ? prompt.previewImages
            : Array.isArray(prompt.referenceImages) ? prompt.referenceImages : [],
          referenceImages: Array.isArray(prompt.previewImages) && Array.isArray(prompt.referenceImages) ? prompt.referenceImages : [],
        }))),
    }
  } catch {
    return defaultSettings
  }
}

export function saveSettings(settings: Settings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    ...settings,
    prompts: sortPromptsByMinScore(settings.prompts),
  }))
}
