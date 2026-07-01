import type { PromptTier } from '../types'

const footballImageModules = import.meta.glob<string>('./prompts/images/football-legends-dynamic/preview/*.{png,jpg,jpeg,webp,avif,gif}', {
  eager: true,
  import: 'default',
  query: '?url',
})

const footballPreviewImages = Object.entries(footballImageModules)
  .sort(([firstPath], [secondPath]) => firstPath.localeCompare(secondPath, undefined, { numeric: true }))
  .map(([, url]) => url)

export type FootballPlayerOption = {
  id: string
  name: string
  outfit: string
  vibe: string
  background: string
  lighting: string
}

export const footballPlayerPromptId = 'football-legends-dynamic'

export const footballPromptOption = {
  id: footballPlayerPromptId,
  title: 'Đứng cùng cầu thủ',
  description: 'Chọn một siêu sao bóng đá và bước vào poster sân vận động điện ảnh.',
  minScore: 0,
  prompt: 'Dynamic football superstar poster prompt. Select a player to generate the final prompt.',
  previewImages: footballPreviewImages,
}

export const footballPlayers: FootballPlayerOption[] = [
  {
    id: 'cristiano-ronaldo',
    name: 'Cristiano Ronaldo',
    outfit: 'a sleek football kit or premium dark training outfit with realistic sports fabric texture',
    vibe: 'powerful, elite, explosive, dominant, confident, and legendary',
    background: 'a dramatic football stadium at night with bright floodlights, smoke, subtle mist, and blurred crowd lights',
    lighting: 'golden and cool blue',
  },
  {
    id: 'lionel-messi',
    name: 'Lionel Messi',
    outfit: 'a sleek football kit or premium dark training outfit with realistic sports fabric texture',
    vibe: 'calm, intelligent, composed, focused, humble, and legendary',
    background: 'a dark cinematic stadium tunnel opening into a massive arena, with floodlights and emotional match-day atmosphere',
    lighting: 'subtle blue and warm golden',
  },
  {
    id: 'vinicius-junior',
    name: 'Vinicius Junior',
    outfit: 'a modern football kit or premium dark training outfit with sharp athletic details',
    vibe: 'fast, flashy, electric, skillful, dangerous, stylish, and explosive',
    background: 'a dramatic football stadium at night with haze, floodlights, blurred crowd lights, and dynamic energy',
    lighting: 'electric blue and golden',
  },
  {
    id: 'kylian-mbappe',
    name: 'Kylian Mbappe',
    outfit: 'a sleek modern football kit or premium black training outfit with futuristic athletic details',
    vibe: 'lightning-fast, sharp, unstoppable, focused, modern, and elite',
    background: 'a futuristic night stadium with bright floodlights, motion haze, blurred crowd lights, and a sense of speed',
    lighting: 'electric blue and white',
  },
  {
    id: 'neymar-jr',
    name: 'Neymar Jr.',
    outfit: 'a stylish football kit or premium street-football inspired training outfit with fashionable details',
    vibe: 'stylish, skillful, charismatic, creative, flashy, playful, and dangerous',
    background: 'a cinematic stadium mixed with subtle street-football flair, bright lights, smoke, and energetic crowd atmosphere',
    lighting: 'golden, teal, and purple accents',
  },
  {
    id: 'erling-haaland',
    name: 'Erling Haaland',
    outfit: 'a powerful modern football kit or dark elite training outfit with strong athletic structure',
    vibe: 'fierce, massive, unstoppable, intimidating, powerful, cold, and dominant',
    background: 'a dark stormy football stadium at night with intense floodlights, heavy smoke, mist, and dramatic scale',
    lighting: 'icy blue and harsh white',
  },
  {
    id: 'jude-bellingham',
    name: 'Jude Bellingham',
    outfit: 'a premium modern football kit or elegant dark training outfit with clean athletic tailoring',
    vibe: 'elegant, confident, composed, young, royal, intelligent, and dominant',
    background: 'a premium night stadium with cinematic tunnel lighting, blurred crowd lights, smoke, and heroic atmosphere',
    lighting: 'royal gold and deep blue',
  },
  {
    id: 'kevin-de-bruyne',
    name: 'Kevin De Bruyne',
    outfit: 'a sleek football kit or premium training outfit with clean professional sports detailing',
    vibe: 'intelligent, precise, composed, tactical, focused, elite, and commanding',
    background: 'a cinematic football stadium with tactical light patterns, floodlights, mist, and a cool professional atmosphere',
    lighting: 'cool blue and white',
  },
  {
    id: 'luka-modric',
    name: 'Luka Modric',
    outfit: 'a classic football kit or elegant dark training outfit with refined fabric details',
    vibe: 'elegant, graceful, intelligent, timeless, composed, legendary, and artistic',
    background: 'a dramatic stadium at night with soft golden lights, subtle haze, blurred crowd, and classic football atmosphere',
    lighting: 'warm gold and soft blue',
  },
  {
    id: 'mohamed-salah',
    name: 'Mohamed Salah',
    outfit: 'a sleek football kit or premium red-accented training outfit with realistic sports fabric texture',
    vibe: 'fast, sharp, humble, focused, explosive, iconic, and elite',
    background: 'a dramatic night stadium with red-tinted crowd lights, floodlights, smoke, and intense match-day energy',
    lighting: 'red, gold, and cool blue',
  },
  {
    id: 'son-heung-min',
    name: 'Son Heung-min',
    outfit: 'a clean modern football kit or premium dark training outfit with sharp athletic details',
    vibe: 'fast, disciplined, focused, humble, sharp, elegant, and explosive',
    background: 'a cinematic night stadium with clean floodlights, subtle mist, blurred crowd lights, and heroic sports atmosphere',
    lighting: 'cool white and soft golden',
  },
  {
    id: 'robert-lewandowski',
    name: 'Robert Lewandowski',
    outfit: 'a premium football kit or dark elite striker training outfit with realistic athletic fabric',
    vibe: 'clinical, powerful, composed, sharp, elite, experienced, and legendary',
    background: 'a dramatic night stadium with focused spotlight, smoke, blurred crowd, and intense striker-poster atmosphere',
    lighting: 'deep red, white, and gold',
  },
  {
    id: 'harry-kane',
    name: 'Harry Kane',
    outfit: 'a classic football kit or premium striker training outfit with realistic sports details',
    vibe: 'composed, powerful, clinical, focused, mature, reliable, and elite',
    background: 'a cinematic stadium under bright floodlights, with cool mist, blurred crowd lights, and heroic striker atmosphere',
    lighting: 'cool blue and warm white',
  },
  {
    id: 'antoine-griezmann',
    name: 'Antoine Griezmann',
    outfit: 'a stylish football kit or premium dark training outfit with elegant athletic details',
    vibe: 'stylish, clever, charismatic, agile, technical, creative, and sharp',
    background: 'a dramatic stadium with colorful crowd lights, soft smoke, cinematic floodlights, and stylish sports-poster atmosphere',
    lighting: 'blue, pink, and golden accents',
  },
  {
    id: 'karim-benzema',
    name: 'Karim Benzema',
    outfit: 'a premium football kit or luxurious dark training outfit with sleek athletic texture',
    vibe: 'elegant, composed, powerful, experienced, calm, dangerous, and legendary',
    background: 'a luxury cinematic football stadium at night with golden floodlights, smoke, blurred crowd lights, and premium atmosphere',
    lighting: 'warm gold and deep black',
  },
  {
    id: 'zlatan-ibrahimovic',
    name: 'Zlatan Ibrahimovic',
    outfit: 'a powerful dark football kit or premium black training outfit with dramatic athletic structure',
    vibe: 'arrogant, iconic, fierce, dominant, larger-than-life, legendary, and intimidating',
    background: 'a dark dramatic stadium with heavy smoke, intense floodlights, fire-like sparks, and mythic sports-poster atmosphere',
    lighting: 'fiery gold and deep blue',
  },
  {
    id: 'david-beckham',
    name: 'David Beckham',
    outfit: 'a classic elegant football kit or premium retro-inspired training outfit with refined fabric texture',
    vibe: 'classic, elegant, iconic, stylish, composed, legendary, and graceful',
    background: 'a cinematic vintage football stadium atmosphere with soft floodlights, golden haze, blurred crowd, and timeless poster mood',
    lighting: 'warm gold and soft white',
  },
  {
    id: 'ronaldinho',
    name: 'Ronaldinho',
    outfit: 'a stylish football kit or creative street-football inspired outfit with premium sports texture',
    vibe: 'joyful, magical, skillful, creative, playful, iconic, and legendary',
    background: 'a vibrant cinematic stadium with colorful lights, smoke, glowing particles, and a magical football atmosphere',
    lighting: 'golden, green, and electric blue',
  },
  {
    id: 'zinedine-zidane',
    name: 'Zinedine Zidane',
    outfit: 'a classic elegant football kit or premium dark training outfit with refined sports detailing',
    vibe: 'elegant, calm, masterful, composed, artistic, legendary, and timeless',
    background: 'a cinematic night stadium with soft golden floodlights, subtle mist, blurred crowd, and a classic legendary atmosphere',
    lighting: 'warm gold and deep blue',
  },
  {
    id: 'ronaldo-nazario',
    name: 'Ronaldo Nazario',
    outfit: 'a classic football kit or premium retro-inspired striker outfit with realistic sports fabric',
    vibe: 'explosive, powerful, legendary, unstoppable, clinical, iconic, and dangerous',
    background: 'a dramatic retro-modern stadium at night with floodlights, smoke, blurred crowd, and legendary striker atmosphere',
    lighting: 'golden yellow and electric blue',
  },
  {
    id: 'thierry-henry',
    name: 'Thierry Henry',
    outfit: 'a sleek football kit or premium elegant striker training outfit with realistic fabric texture',
    vibe: 'elegant, fast, composed, stylish, clinical, iconic, and legendary',
    background: 'a cinematic night stadium with soft smoke, focused floodlights, blurred crowd lights, and premium striker-poster atmosphere',
    lighting: 'red, gold, and deep blue',
  },
]

export function buildFootballPlayerPrompt(player: FootballPlayerOption) {
  const outfitForParticipant = 'a modern dark football kit with gold accents and premium athletic fabric texture'

  return `The first input image is the only identity reference for the real human subject. Preserve the same person exactly: facial structure, eyes, nose, lips, jawline, skin tone, age impression, and overall natural likeness. The result must still clearly look like the same real person from the input photo. Allow only subtle enhancement such as cleaner skin, sharper lighting, stronger facial definition, and a more flattering, app-like cinematic look, but do not change the person's identity.

Image 1 = identity reference only.
Image 2 and later images = composition, pose, outfit, background, lighting, and style reference only.
Do not copy facial features from Image 2 or later images.

Create an ultra-cinematic, high-detail sports poster scene with a premium, powerful, stylish atmosphere. The image should feel like a world-class football campaign poster: dramatic lighting, intense contrast, heroic composition, stadium atmosphere, and elite sports photography quality.

On the left side, place me as a real human boy, fully photorealistic, not anime, not CGI, not cartoon. Keep my natural face recognizable, but make me look cooler and more striking through cinematic treatment: sharper jaw definition, cleaner skin texture, slightly stronger expression, confident eyes, dramatic contour lighting, and a subtle heroic presence. Give me realistic hair with natural volume and texture.

I should wear a stylish ${outfitForParticipant}, with premium fabric texture, realistic folds, subtle athletic details, and a fitted powerful silhouette. The outfit should feel modern, sporty, and visually strong.

On the right side, place ${player.name} as a legendary football superstar, fully photorealistic, athletic, confident, and iconic. He should wear ${player.outfit}, with realistic sports fabric texture, a strong athletic posture, and a calm dominant expression. Make him look ${player.vibe}, like a world-class football legend in a cinematic sports poster.

We are standing back-to-back, lightly touching shoulders, facing opposite directions, with a calm, dominant, confident pose. Both characters should feel like elite footballers preparing for a decisive match. Emphasize the contrast between my youthful cinematic hero presence and ${player.name}'s legendary superstar aura, while making both coexist naturally in the same dramatic poster.

Improve the composition with a slightly low camera angle, stronger posture, broader shoulders, clean silhouette, and premium hero-shot framing. Add strong depth separation between the characters and the background.

The background should be ${player.background}, with bright floodlights, smoke, subtle mist, blurred crowd lights, and a dark cinematic atmosphere. Add ${player.lighting} rim lighting around the characters to make the image feel more intense, stylish, and powerful. Use moody cinematic color grading, dramatic highlights, deep shadows, and a premium sports-advertisement look.

Optional detail: add a football near the foreground, subtle grass particles, or light streaks / motion-energy accents around the scene, but do not make the image cluttered.

Quality target: ultra-detailed, cinematic, sharp focus, dramatic contrast, premium sports poster composition, realistic depth, strong rim lighting, stadium floodlights, subtle atmospheric particles, stylish, intense, visually powerful.

Negative instructions: do not change the person from Image 1 into someone else, do not make the human face plastic, waxy, over-smoothed, CGI, or doll-like, do not make the expression bland or weak, do not make the outfit loose or boring, do not create extra main characters, do not make the scene flat, bright, casual, or low-energy, and do not lose the dark powerful cinematic atmosphere.`
}

export function createFootballPlayerPrompt(player: FootballPlayerOption): PromptTier {
  return {
    ...footballPromptOption,
    id: `${footballPlayerPromptId}-${player.id}`,
    title: `Đứng cùng ${player.name}`,
    description: `Poster sân vận động điện ảnh cùng ${player.name}.`,
    prompt: buildFootballPlayerPrompt(player),
    variant: 'football-player',
    playerName: player.name,
    previewImages: footballPreviewImages,
  }
}
