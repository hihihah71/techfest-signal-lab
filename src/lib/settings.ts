import { defaultSettings } from '../data'
import type { Settings } from '../types'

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
    }
  } catch {
    return defaultSettings
  }
}

export function saveSettings(settings: Settings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
}
