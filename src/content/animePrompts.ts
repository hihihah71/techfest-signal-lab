import type { PromptTier } from '../types'

const animeCrossoverImageModules = import.meta.glob<string>('./prompts/images/anime-crossover-poster/preview/*.{png,jpg,jpeg,webp,avif,gif}', {
  eager: true,
  import: 'default',
  query: '?url',
})

const mangaAwakeningImageModules = import.meta.glob<string>('./prompts/images/manga-awakening-poster/preview/*.{png,jpg,jpeg,webp,avif,gif}', {
  eager: true,
  import: 'default',
  query: '?url',
})

const animeCrossoverPreviewImages = Object.entries(animeCrossoverImageModules)
  .sort(([firstPath], [secondPath]) => firstPath.localeCompare(secondPath, undefined, { numeric: true }))
  .map(([, url]) => url)

const mangaAwakeningPreviewImages = Object.entries(mangaAwakeningImageModules)
  .sort(([firstPath], [secondPath]) => firstPath.localeCompare(secondPath, undefined, { numeric: true }))
  .map(([, url]) => url)

export type AnimeCharacterOption = {
  id: string
  name: string
  styleDescription: string
  humanOutfit: string
  colorTheme: string
  vibe: string
}

export type MangaAwakeningOption = {
  id: string
  awakeningTheme: string
  outfitDescription: string
  colorTheme: string
  powerEffects: string
  mood: string
}

export const animeCrossoverPromptId = 'anime-crossover-poster'
export const mangaAwakeningPromptId = 'manga-awakening-poster'

export const animeCrossoverPromptOption: PromptTier = {
  id: animeCrossoverPromptId,
  title: 'Anime Crossover Poster',
  description: 'Chon nhan vat anime de tao poster live-action x anime back-to-back.',
  minScore: 2,
  prompt: 'Dynamic anime crossover prompt. Select an anime character to generate the final prompt.',
  previewImages: animeCrossoverPreviewImages,
}

export const mangaAwakeningPromptOption: PromptTier = {
  id: mangaAwakeningPromptId,
  title: 'Manga Awakening Poster',
  description: 'Chon he suc manh de tao poster thuc tinh manga cinematic.',
  minScore: 3,
  prompt: 'Dynamic manga awakening prompt. Select a power style to generate the final prompt.',
  previewImages: mangaAwakeningPreviewImages,
}

export const animeCharacters: AnimeCharacterOption[] = [
  {
    id: 'satoru-gojo',
    name: 'Satoru Gojo',
    styleDescription: 'his original anime style, wearing his iconic dark high-collar outfit and blindfold, with white hair and elegant powerful presence',
    humanOutfit: 'a premium dark blue heroic outfit inspired by anime battlewear, with realistic fabric folds, clean tailoring, and a fitted cinematic silhouette',
    colorTheme: 'electric blue, black, and white glow',
    vibe: 'cold, confident, elegant, overpowered, and stylish',
  },
  {
    id: 'itachi-uchiha',
    name: 'Itachi Uchiha',
    styleDescription: 'his original anime style, wearing a dark Akatsuki-style cloak with red cloud patterns, calm eyes, and mysterious tragic presence',
    humanOutfit: 'a premium black cloak-inspired outfit with subtle crimson accents, layered fabric, and a dark cinematic silhouette',
    colorTheme: 'crimson red, black, and dark purple glow',
    vibe: 'mysterious, calm, tragic, intelligent, and dangerous',
  },
  {
    id: 'sasuke-uchiha',
    name: 'Sasuke Uchiha',
    styleDescription: 'his original anime style, wearing a dark shinobi-inspired outfit, sharp eyes, and intense lightning-shadow energy',
    humanOutfit: 'a dark battle-inspired outfit with indigo accents, layered tactical fabric, and a sleek heroic silhouette',
    colorTheme: 'indigo, electric blue, black, and white lightning',
    vibe: 'cold, sharp, intense, rebellious, and powerful',
  },
  {
    id: 'naruto-uzumaki',
    name: 'Naruto Uzumaki',
    styleDescription: 'his original anime style, wearing an orange-black ninja outfit, energetic heroic presence, and glowing chakra aura',
    humanOutfit: 'a premium orange-black battlewear outfit with sporty heroic details, realistic folds, and a dynamic silhouette',
    colorTheme: 'orange, gold, black, and white chakra glow',
    vibe: 'energetic, heroic, determined, bright, and powerful',
  },
  {
    id: 'monkey-d-luffy',
    name: 'Monkey D. Luffy',
    styleDescription: 'his original anime style, wearing his iconic open red vest and straw hat, with adventurous heroic energy',
    humanOutfit: 'a premium red street-adventure outfit inspired by pirate battlewear, with realistic fabric texture and relaxed heroic styling',
    colorTheme: 'red, warm gold, black, and sunlight glow',
    vibe: 'fearless, free, adventurous, chaotic, and legendary',
  },
  {
    id: 'roronoa-zoro',
    name: 'Roronoa Zoro',
    styleDescription: 'his original anime style, wearing a dark swordsman outfit, green hair, and intense samurai-like presence',
    humanOutfit: 'a premium dark swordsman-inspired outfit with green accents, layered fabric, and a battle-ready silhouette',
    colorTheme: 'emerald green, black, silver, and smoky glow',
    vibe: 'fierce, silent, loyal, dangerous, and warrior-like',
  },
  {
    id: 'levi-ackerman',
    name: 'Levi Ackerman',
    styleDescription: 'his original anime style, wearing a military scout-inspired uniform, sharp eyes, and cold elite soldier presence',
    humanOutfit: 'a premium dark military-inspired outfit with tactical straps, clean tailoring, and a sharp disciplined silhouette',
    colorTheme: 'steel blue, dark gray, white, and subtle silver glow',
    vibe: 'cold, precise, elite, disciplined, and deadly',
  },
  {
    id: 'eren-yeager',
    name: 'Eren Yeager',
    styleDescription: 'his original anime style, wearing a dark military-inspired outfit, intense eyes, and dramatic transformation energy',
    humanOutfit: 'a dark military-battle outfit with layered straps, premium fabric, and a dramatic heroic silhouette',
    colorTheme: 'emerald green, dark brown, black, and golden storm light',
    vibe: 'intense, tragic, powerful, rebellious, and dramatic',
  },
  {
    id: 'tanjiro-kamado',
    name: 'Tanjiro Kamado',
    styleDescription: 'his original anime style, wearing a green-black checkered haori and swordsman outfit, with kind but determined presence',
    humanOutfit: 'a premium dark swordsman outfit with green-black patterned accents, realistic fabric folds, and a heroic silhouette',
    colorTheme: 'water blue, emerald green, black, and soft white glow',
    vibe: 'kind, determined, focused, heroic, and graceful',
  },
  {
    id: 'elite-anime-swordsman',
    name: 'Elite Anime Swordsman',
    styleDescription: 'an original anime-style elite swordsman inspired by high-end shonen fantasy, wearing a refined dark haori and carrying a katana, with clean line art and powerful cel-shading',
    humanOutfit: 'a premium dark swordsman outfit with layered fabric, subtle embroidered details, and a sharp cinematic silhouette',
    colorTheme: 'blue flame, black, silver, and white glow',
    vibe: 'elegant, focused, disciplined, and powerful',
  },
  {
    id: 'sukuna',
    name: 'Sukuna',
    styleDescription: 'his original anime style, with a sinister cursed presence, sharp facial markings, and dark red-black cursed energy',
    humanOutfit: 'a premium dark curse-inspired outfit with crimson accents, layered fabric, and a dangerous villain-hero silhouette',
    colorTheme: 'crimson red, black, dark purple, and cursed glow',
    vibe: 'sinister, dominant, terrifying, arrogant, and powerful',
  },
  {
    id: 'ichigo-kurosaki',
    name: 'Ichigo Kurosaki',
    styleDescription: 'his original anime style, wearing a black soul reaper outfit, orange hair, and intense spiritual energy',
    humanOutfit: 'a premium black reaper-inspired outfit with layered fabric, long coat silhouette, and sharp battle-ready styling',
    colorTheme: 'orange, black, white, and spiritual blue glow',
    vibe: 'intense, heroic, serious, spiritual, and powerful',
  },
]

export const mangaAwakeningStyles: MangaAwakeningOption[] = [
  {
    id: 'blue-lightning',
    awakeningTheme: 'blue lightning power awakening',
    outfitDescription: 'a premium dark battle-inspired outfit with layered fabric, subtle futuristic details, and a fitted heroic silhouette',
    colorTheme: 'electric blue, black, and white',
    powerEffects: 'electric aura, lightning arcs, glowing energy streaks, blue smoke, floating light particles, and subtle eye glow',
    mood: 'sharp, cold, fast, overpowered, and heroic',
  },
  {
    id: 'crimson-curse',
    awakeningTheme: 'crimson cursed energy awakening',
    outfitDescription: 'a premium black curse-inspired outfit with crimson details, layered fabric, and a dangerous cinematic silhouette',
    colorTheme: 'crimson red, black, and dark purple',
    powerEffects: 'cursed aura, red-black smoke, dark energy cracks, floating embers, crimson glow, and subtle distortion around the body',
    mood: 'dark, dangerous, intense, villainous, and dominant',
  },
  {
    id: 'shadow-monarch',
    awakeningTheme: 'shadow monarch awakening',
    outfitDescription: 'a premium black long-coat battle outfit with layered armor-like fabric, dark metallic accents, and a royal shadow silhouette',
    colorTheme: 'deep black, violet, blue-black, and silver highlights',
    powerEffects: 'shadow aura, smoky tendrils, dark flames, floating black particles, violet glow, and shadow soldiers hinted in the background',
    mood: 'royal, mysterious, cold, dominant, and legendary',
  },
  {
    id: 'fire-core',
    awakeningTheme: 'blazing fire core awakening',
    outfitDescription: 'a premium dark combat outfit with ember accents, sharp tailoring, and heat-resistant battlewear details',
    colorTheme: 'fiery orange, deep red, black, and gold',
    powerEffects: 'blazing aura, sparks, fire embers, heat distortion, flame streaks, glowing cracks, and smoke rising from the ground',
    mood: 'explosive, passionate, fierce, intense, and heroic',
  },
  {
    id: 'void-cosmic',
    awakeningTheme: 'void cosmic awakening',
    outfitDescription: 'a premium black futuristic outfit with cosmic details, subtle metallic trims, and a sleek mysterious silhouette',
    colorTheme: 'cosmic purple, deep black, electric blue, and star-white highlights',
    powerEffects: 'cosmic aura, floating stars, gravity distortion, purple energy rings, void particles, galaxy-like glow, and subtle eye light',
    mood: 'mysterious, godlike, surreal, calm, and powerful',
  },
  {
    id: 'ice-king',
    awakeningTheme: 'ice king awakening',
    outfitDescription: 'a premium dark winter battle outfit with silver-blue accents, layered fabric, and elegant royal silhouette',
    colorTheme: 'icy blue, white, silver, and deep black',
    powerEffects: 'frozen aura, ice crystals, cold mist, snow particles, sharp blue light streaks, and frost spreading around the feet',
    mood: 'cold, elegant, royal, silent, and powerful',
  },
  {
    id: 'golden-divine',
    awakeningTheme: 'golden divine power awakening',
    outfitDescription: 'a premium white-black heroic outfit with gold accents, elegant layered fabric, and divine warrior silhouette',
    colorTheme: 'warm gold, white, black, and soft blue highlights',
    powerEffects: 'golden aura, radiant light burst, floating divine particles, halo-like glow, soft energy wings, and cinematic god rays',
    mood: 'noble, heroic, clean, divine, and legendary',
  },
  {
    id: 'blood-moon',
    awakeningTheme: 'blood moon awakening',
    outfitDescription: 'a premium dark red-black outfit with long coat elements, gothic details, and a dangerous elegant silhouette',
    colorTheme: 'blood red, black, dark gray, and moon-white highlights',
    powerEffects: 'red moon glow, smoky aura, floating crimson particles, shadow mist, blood-red light streaks, and dramatic backlight',
    mood: 'gothic, dangerous, stylish, dark, and cinematic',
  },
  {
    id: 'dragon-flame',
    awakeningTheme: 'dragon flame awakening',
    outfitDescription: 'a premium dark battle outfit with dragon-scale texture accents, red-gold trims, and a powerful warrior silhouette',
    colorTheme: 'red, gold, black, and molten orange',
    powerEffects: 'dragon-shaped flame aura, fire trails, sparks, heat distortion, glowing embers, and a faint dragon silhouette behind the subject',
    mood: 'fierce, mythical, explosive, warrior-like, and legendary',
  },
  {
    id: 'cyber-manga',
    awakeningTheme: 'cyber manga power awakening',
    outfitDescription: 'a premium black futuristic battle outfit with neon trims, techwear layers, and a sleek cyber-hero silhouette',
    colorTheme: 'neon cyan, magenta, black, and chrome silver',
    powerEffects: 'digital aura, holographic glitch lines, neon energy rings, floating code particles, cyber smoke, and electric light streaks',
    mood: 'futuristic, stylish, sharp, modern, and high-tech',
  },
]

export function buildAnimeCrossoverPrompt(character: AnimeCharacterOption) {
  return `CRITICAL IDENTITY LOCK:
The first input image is the only identity reference for the real human subject. Preserve the same person from the input image: face shape, facial proportions, eyes, nose, lips, jawline, skin tone family, age impression, hairstyle identity, and overall recognizable likeness. The final result must still clearly look like the same real person from the input photo.

PREMIUM FACE SCULPT AND BEAUTY UPGRADE:
Apply a high-end natural beauty retouch while preserving identity. The final face should look like the same person, but in a more elite, attractive, cinematic, and poster-worthy version.

Keep the subject's core identity recognizable, but refine the face in a flattering way: reduce dark under-eye circles, tired-looking eyes, eye bags, blemishes, redness, dull skin, rough texture, harsh shadows, and uneven lighting. Brighten the eyes naturally, clean up the skin, improve the under-eye area, and add a subtle healthy glow.

Make the face slightly slimmer and more refined in a natural way: subtly slim the facial contour, slightly tighten the cheek and jaw area, improve cheekbone definition, and make the jawline appear sharper through lighting and gentle facial refinement. The result should look more handsome, cleaner, and more premium, while still clearly being the same person. Do not over-edit into a different person, and do not create an unrealistic plastic face.

MAIN CONCEPT:
Create an ultra-cinematic, high-detail live-action x anime crossover poster with a dark, premium, high-status, heroic atmosphere. The final image should look like a luxury anime crossover key visual or a high-end action movie poster, not just a portrait.

COMPOSITION:
Create a dramatic back-to-back composition between the real human subject and ${character.name}. The human subject stands as a live-action hero, while ${character.name} appears in ${character.styleDescription}. Both characters should feel iconic, dominant, and powerful. They should lightly touch shoulders, face opposite directions or slightly outward, and have calm, confident expressions.

REAL HUMAN SIDE:
The human subject must remain fully photorealistic, not anime, not CGI, not cartoon. Make the subject look like a premium live-action hero: sharper facial presence, slimmer and more refined face contour, brighter eyes, cleaner skin, stronger jawline through lighting, and a calm but dangerous expression.

Do not make the human side just a plain portrait. Give the subject a high-status, cinematic, heroic presence with broader posture, stronger silhouette, and elevated visual impact.

Dress the human subject in ${character.humanOutfit}, upgraded so it feels expensive, stylish, battle-ready, and iconic. The outfit should have premium materials, clean tailoring, strong shape language, detailed folds, and a luxury action-poster feel.

ANIME SIDE:
${character.name} should remain clearly anime-styled, visually sharp, and faithful to the chosen anime reference style. The anime character should have strong line work, crisp cel-shading, and a powerful iconic presence. Make the character feel ${character.vibe}.

BACKGROUND:
Create a dramatic black-and-white manga panel collage background with layered manga frames, action lines, speed lines, ink textures, speech-bubble motifs, and strong graphic contrast. The background should feel rich, stylish, and intense, like a premium manga crossover poster backdrop.

LIGHTING AND COLOR:
Use dramatic cinematic lighting with deep shadows, strong high-contrast rim lighting, and a moody premium grade. Add ${character.colorTheme} energy accents, glow, and subtle atmospheric particles. Make the image feel dark, luxurious, heroic, and powerful. The real side and anime side should contrast in rendering style but still feel unified in one poster.

VISUAL IMPACT:
Make the image feel more than just beautiful. Make it feel iconic. Add strong silhouette clarity, premium hero framing, slightly low camera angle, subtle atmospheric haze, floating particles, graphic energy streaks, and a sense of legendary presence. The final image should feel elite, dramatic, and instantly impressive.

QUALITY TARGET:
Ultra-detailed, premium poster aesthetic, luxury anime crossover look, photorealistic human face, slightly slimmer refined facial contour, sharp anime rendering, high contrast, cinematic shadows, dramatic lighting, clean silhouette, powerful composition, elite visual finish, iconic and share-worthy.

NEGATIVE INSTRUCTIONS:
Do not change the subject's identity. Do not make the human face anime, cartoon, doll-like, CGI, or overly plastic. Do not preserve dark circles, tired eyes, dull skin, or harsh unflattering lighting. Do not make the face wide, puffy, sleepy, flat, or low-energy. Do not copy facial features from ${character.name} onto the human subject. Do not make the composition look like a simple portrait. Do not make the outfit cheap, plain, or low-detail. Do not make the image look like a cheap fan edit or low-budget composite. Do not clutter the image or weaken the premium cinematic atmosphere.`
}

export function buildMangaAwakeningPrompt(style: MangaAwakeningOption) {
  return `CRITICAL IDENTITY LOCK:
The first input image is the only identity reference for the real human subject. Preserve the same person from the input image: face shape, facial proportions, eyes, nose, lips, jawline, skin tone family, age impression, hairstyle identity, and overall recognizable likeness. The final result must still clearly look like the same real person from the input photo.

PREMIUM FACE SCULPT AND BEAUTY UPGRADE:
Apply a high-end natural beauty retouch while preserving identity. The final face should look like the same person, but in a more elite, cinematic, handsome, and poster-worthy version.

Improve all temporary or unflattering details from the input portrait: reduce dark under-eye circles, eye bags, blemishes, redness, harsh shadows, facial fatigue, dull skin, rough texture, and uneven skin tone. Brighten the eyes naturally, improve skin clarity, and add a subtle healthy glow.

Make the face slightly slimmer and more refined in a natural way: subtly slim the overall face contour, refine the cheek area, enhance cheekbone structure, and create a sharper jawline appearance through subtle facial refinement and dramatic lighting. Make the subject look cleaner, more confident, more intense, and more visually premium, while still clearly being the same person.

MAIN CONCEPT:
Create an ultra-cinematic, high-detail manga awakening poster featuring the real human subject as the single main hero in the exact moment of awakening hidden power. The final image should look like a premium action-fantasy poster or a legendary manga protagonist reveal, not just a portrait.

SUBJECT:
Place the subject at the center as a dominant live-action hero. The subject must remain fully photorealistic, not anime, not CGI, not cartoon. Keep the face recognizable, but make the subject feel stronger, sharper, and more elevated: slimmer facial contour, cleaner skin, brighter eyes, calm but dangerous expression, stronger facial definition, and a commanding main-character aura.

Dress the subject in ${style.outfitDescription}, upgraded into a premium heroic outfit with rich texture, strong silhouette, layered materials, and a visually striking design. The outfit should feel expensive, cinematic, and battle-ready.

AWAKENING PRESENCE:
The subject should not feel like they are simply posing for a portrait. They should feel like a legendary protagonist in the middle of a transformation or power awakening. The expression should be controlled, powerful, emotionally intense, and ${style.mood}. The posture should feel stable, dominant, and iconic.

BACKGROUND:
Use a dramatic black-and-white manga panel collage background with layered manga frames, speed lines, action lines, ink splashes, power motifs, and high-contrast graphic energy. The background should feel like the climax page of a manga chapter.

POWER EFFECTS:
Add ${style.powerEffects} around the subject in a premium and cinematic way. Include aura bursts, glow layers, floating particles, power smoke, streaking light, subtle energy crackle, and environmental distortion. If appropriate, add eye glow, radiating aura, or controlled power flares. Keep the effects elegant, intense, and high-end, not childish or chaotic.

COLOR AND MOOD:
Use ${style.colorTheme} as the primary power palette. Keep the overall image dark, moody, and premium, with deep shadows, strong rim lighting, dramatic contrast, and a luxury high-end poster finish.

COMPOSITION:
Use a centered hero-shot composition with a slightly low camera angle, strong silhouette, powerful framing, and premium depth separation. Make the subject feel larger-than-life, iconic, and unforgettable. The composition should feel like a premium poster cover, not a simple studio portrait.

AWAKENING THEME:
The overall theme should evoke ${style.awakeningTheme}. The image should feel like the live-action reveal of a powerful manga main character awakening their true strength.

QUALITY TARGET:
Ultra-detailed, photorealistic, premium manga-inspired poster, slightly slimmer refined face, dramatic cinematic lighting, dark high-contrast atmosphere, sharp details, realistic depth, strong aura effects, elite heroic presence, powerful composition, iconic and share-worthy.

NEGATIVE INSTRUCTIONS:
Do not change the subject's identity. Do not make the human face anime, cartoon, doll-like, CGI, or overly plastic. Do not preserve dark circles, tired eyes, harsh shadows, dull skin, or facial fatigue unnecessarily. Do not make the face wide, puffy, sleepy, flat, or low-energy. Do not make the pose awkward, passive, or weak. Do not make the image feel like a simple portrait. Do not make the effects messy, random, or childish. Do not make the outfit cheap, plain, or low-detail. Do not make the overall image bland, flat, or low-impact. Do not make the image look like a cheap fan edit.`
}

export function createAnimeCrossoverPrompt(character: AnimeCharacterOption): PromptTier {
  return {
    ...animeCrossoverPromptOption,
    id: `${animeCrossoverPromptId}-${character.id}`,
    title: `Crossover: ${character.name}`,
    description: `Poster live-action x anime back-to-back cung ${character.name}.`,
    prompt: buildAnimeCrossoverPrompt(character),
    variant: 'anime-crossover',
    optionName: character.name,
    previewImages: animeCrossoverPreviewImages,
  }
}

export function createMangaAwakeningPrompt(style: MangaAwakeningOption): PromptTier {
  return {
    ...mangaAwakeningPromptOption,
    id: `${mangaAwakeningPromptId}-${style.id}`,
    title: style.awakeningTheme.replace(/\b\w/g, (letter) => letter.toUpperCase()),
    description: `Poster thuc tinh phong cach ${style.awakeningTheme}.`,
    prompt: buildMangaAwakeningPrompt(style),
    variant: 'manga-awakening',
    optionName: style.awakeningTheme,
    previewImages: mangaAwakeningPreviewImages,
  }
}
