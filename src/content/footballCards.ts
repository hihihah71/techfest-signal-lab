import type { PromptTier } from '../types'

const cardImageModules = import.meta.glob<string>('./prompts/images/football-trading-card-dynamic/preview/*.{png,jpg,jpeg,webp,avif,gif}', {
  eager: true,
  import: 'default',
  query: '?url',
})

const cardPreviewImages = Object.entries(cardImageModules)
  .sort(([firstPath], [secondPath]) => firstPath.localeCompare(secondPath, undefined, { numeric: true }))
  .map(([, url]) => url)

export const footballCardPromptId = 'football-trading-card-dynamic'

export const footballCardPromptOption: PromptTier = {
  id: footballCardPromptId,
  title: 'Trading Card chỉ số',
  description: 'Tạo thẻ cầu thủ hiếm với rating, vị trí, CLB và bộ chỉ số riêng.',
  minScore: 1,
  prompt: 'Dynamic football trading card prompt. Fill player card details to generate the final prompt.',
  previewImages: cardPreviewImages,
}

export const cardPositions = ['ST', 'LW', 'RW', 'CAM', 'CM', 'CDM', 'CB', 'LB', 'RB', 'GK']
export const cardNations = ['Vietnam', 'Portugal', 'Argentina', 'Brazil', 'France', 'England', 'Spain', 'Germany', 'Netherlands', 'Japan', 'Korea Republic']
export const cardClubs = ['FPT AI Club', 'Tech Fest FC', 'Future United', 'Signal Lab FC', 'Neon City FC', 'Cyber Arena FC', 'Dream XI']

const cardThemes = [
  'TOTY blue-gold legendary card',
  'black-gold icon card',
  'neon purple future stars card',
  'fire-red ultimate striker card',
  'royal blue champion card',
  'emerald elite playmaker card',
]

const colorThemes = [
  'electric blue, deep black, and warm gold',
  'royal purple, neon blue, and chrome silver',
  'black, gold, and icy blue',
  'deep red, black, and golden sparks',
  'emerald green, black, and soft gold',
]

function pickRandom<T>(values: T[]) {
  return values[Math.floor(Math.random() * values.length)]
}

function randomStat(min: number, max: number) {
  return Math.floor(min + Math.random() * (max - min + 1))
}

export function createFootballCardPrompt(options: {
  playerName: string
  position: string
  nation: string
  club: string
}): PromptTier {
  const rating = randomStat(90, 99)
  const theme = pickRandom(cardThemes)
  const colorTheme = pickRandom(colorThemes)
  const stats = {
    pac: randomStat(88, 99),
    sho: randomStat(86, 99),
    pas: randomStat(84, 98),
    dri: randomStat(88, 99),
    def: randomStat(70, 93),
    phy: randomStat(82, 99),
  }
  const playerName = options.playerName.trim() || 'TECH FEST STAR'

  return {
    ...footballCardPromptOption,
    id: `${footballCardPromptId}-${Date.now()}`,
    title: `Trading Card: ${playerName}`,
    description: `${rating} ${options.position} card cho ${playerName}.`,
    variant: 'football-card',
    playerName,
    previewImages: cardPreviewImages,
    prompt: `CRITICAL IDENTITY LOCK:
The first input image is the only identity reference for the real human subject. Preserve the same person from the input image: facial structure, facial proportions, eyes, nose, lips, jawline, skin tone family, age impression, hairstyle identity, and overall recognizable likeness. The final result must still clearly look like the same real person from the input photo.

PREMIUM FACE BEAUTY UPGRADE:
Apply a high-end natural beauty retouch while preserving the subject’s identity. The final face should look like the same person, but in their best possible version: cleaner, brighter, more attractive, more confident, more premium, and more photogenic.

Keep the subject’s core facial identity: face shape, eye shape, nose shape, lips, jawline, facial proportions, skin tone family, age impression, and recognizable personal vibe. However, improve all temporary or unflattering details from the input photo.

Reduce dark under-eye circles, tired-looking eyes, eye bags, dull skin, uneven skin tone, acne marks, blemishes, redness, rough texture, harsh shadows, bad lighting, and facial fatigue. Brighten the eyes naturally, make the gaze sharper and more confident, improve the under-eye area, even out the skin tone, smooth the skin in a realistic way, enhance the jawline through lighting, and add a subtle healthy cinematic glow.

Make the face look like a professional sports campaign photoshoot or a premium portrait retouching app result: handsome, fresh, clean, sharp, confident, and high-status, while still clearly being the same person. Do not preserve unflattering flaws from the original photo. Do not change the subject into a generic model, celebrity, anime character, CGI face, or different person.

MAIN CONCEPT:
Create an ultra-premium, high-detail football trading card poster featuring the real person from the input portrait as the main football player. The image should look like a rare collectible football player card, stylish, powerful, legendary, and visually iconic.

SUBJECT:
Show the person as the main player portrait, chest-up or half-body, fully photorealistic, athletic, confident, and poster-ready. The subject should wear a premium football kit or elite training outfit with realistic sports fabric texture, detailed folds, subtle athletic details, and a fitted powerful silhouette. Make the subject look like an elite football superstar on a rare legendary card: sharper facial presence, confident eyes, heroic posture, premium styling, and high-status sports campaign energy.

PREMIUM CARD ART DIRECTION:
Make the entire card look like a top-tier limited edition football card reveal, not a simple graphic template. The design should feel expensive, rare, polished, and collectible, with luxury sports branding quality.

Use a strong premium frame with layered metallic borders, glossy highlights, embossed details, reflective surfaces, elegant gradients, glowing edges, and dynamic depth. The card should have a clear central hero portrait, strong visual hierarchy, readable rating and stats, and a powerful legendary-card presence.

Make the subject look integrated into the card design with cinematic lighting, rim light, stadium glow, and depth separation. The player portrait should feel heroic and high-status, like a superstar card from an elite football game campaign.

Include these card elements clearly and elegantly:
- Rating: ${rating}
- Position: ${options.position}
- Player name: ${playerName}
- Nation: ${options.nation}
- Club: ${options.club}
- Theme: ${theme}

Include six football stats in classic football-card style:
- PAC ${stats.pac}
- SHO ${stats.sho}
- PAS ${stats.pas}
- DRI ${stats.dri}
- DEF ${stats.def}
- PHY ${stats.phy}

CARD THEME STYLE:
Use a ${theme} visual style. The card frame should look premium and powerful, with elegant metallic details, glowing borders, dynamic sports graphics, and a legendary card-game feeling. Make the rating large and impressive, the position easy to see, the player name bold and readable, and the stats clean and balanced.

BACKGROUND:
The background inside and behind the card should show a dramatic football stadium at night, with bright floodlights, blurred crowd lights, smoke, subtle mist, glowing particles, and cinematic atmosphere. Add strong depth separation between the player and the card background.

VISUAL EFFECTS:
Add premium sports-card effects: glowing rim light around the player, subtle energy aura, light streaks, sparks, stadium flares, floating particles, and soft smoke. Make the card feel powerful, rare, and legendary. The effects should be stylish and expensive-looking, not messy or cartoonish.

LIGHTING AND COLOR:
Use dramatic high-contrast sports lighting, strong rim lighting, deep shadows, and cinematic color grading. Use ${colorTheme} as the main color palette. The final image should feel like a top-tier football card reveal: shiny, intense, premium, and share-worthy.

QUALITY TARGET:
Ultra-detailed, photorealistic, premium football trading card, sharp focus, realistic face, clean typography, cinematic lighting, luxury card frame, strong contrast, realistic depth, collectible design, polished sports branding, legendary card aesthetic, high-end visual finish.

NEGATIVE INSTRUCTIONS:
Do not keep the subject looking tired, dull, sleepy, unpolished, or low-status.
Do not preserve dark circles, eye bags, facial fatigue, bad skin texture, or unflattering lighting from the input photo.
Do not make the card look like a basic template, cheap mobile edit, flat poster, or low-budget game card.
Do not make the subject look ordinary; make them look premium, confident, athletic, and card-worthy.
Do not make the face too realistic in a raw unedited way; apply professional portrait retouching while keeping identity.
Do not change the subject's identity.
Do not create a different face.
Do not make the face plastic, waxy, over-smoothed, CGI, doll-like, or anime.
Do not preserve dark under-eye circles, tired eyes, dull skin, harsh facial shadows, or bad lighting from the input portrait.
Do not make the card look cheap, messy, or low-quality.
Do not make the text unreadable.
Do not clutter the design with too many effects.
Do not cover the player's face with graphics or light.
Do not make the stats random or scattered.
Do not make the subject look awkward, flat, or low-energy.`,
  }
}
