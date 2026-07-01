import type { PromptTier } from '../types'
import promptData from './prompts/prompts.json'

type PromptData = {
  id: unknown
  title: unknown
  description?: unknown
  prompt: unknown
  minScore: unknown
}

const imageModules = import.meta.glob<string>('./prompts/images/**/*.{png,jpg,jpeg,webp,avif,gif}', {
  eager: true,
  import: 'default',
  query: '?url',
})

function normalizeText(value: unknown, field: string, promptId: string) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`Prompt ${promptId}: ${field} phai la chuoi khong rong.`)
  }
  return value.trim()
}

function normalizeDescription(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function getPromptImages(promptId: string, kind: 'preview' | 'reference') {
  const marker = `/prompts/images/${promptId}/${kind}/`
  return Object.entries(imageModules)
    .filter(([path]) => path.includes(marker))
    .sort(([firstPath], [secondPath]) => firstPath.localeCompare(secondPath, undefined, { numeric: true }))
    .map(([, url]) => url)
}

function createPrompt(rawPrompt: PromptData): PromptTier {
  const id = normalizeText(rawPrompt.id, 'id', 'unknown')
  return {
    id,
    title: normalizeText(rawPrompt.title, 'title', id),
    description: normalizeDescription(rawPrompt.description),
    prompt: normalizeText(rawPrompt.prompt, 'prompt', id),
    minScore: Math.max(0, Math.min(5, Number(rawPrompt.minScore) || 0)),
    previewImages: getPromptImages(id, 'preview'),
    referenceImages: getPromptImages(id, 'reference'),
  }
}

export const promptContents = (promptData as PromptData[]).map(createPrompt)

const promptIds = new Set<string>()
for (const prompt of promptContents) {
  if (promptIds.has(prompt.id)) throw new Error(`Prompt ${prompt.id}: id bi trung.`)
  promptIds.add(prompt.id)
}
