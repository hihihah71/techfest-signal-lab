import type { PromptTier } from '../types'

export function sortPromptsByMinScore(prompts: PromptTier[]) {
  return [...prompts].sort((first, second) => Number(first.minScore) - Number(second.minScore))
}
