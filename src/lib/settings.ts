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
      prompts: sortPromptsByMinScore(defaultSettings.prompts),
    }
  } catch {
    return defaultSettings
  }
}

export async function saveSettings(settings: Settings) {
  const normalized = {
    ...settings,
    prompts: sortPromptsByMinScore(settings.prompts),
  }
  const response = await fetch('/api/save-settings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(normalized),
  })
  const data = (await response.json().catch(() => null)) as { error?: string } | null
  if (!response.ok) throw new Error(data?.error || 'Không thể ghi prompt xuống file.')

  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    ...normalized,
    prompts: undefined,
  }))
}
