# Tech Fest Signal Lab

Interactive AI photo booth for Tech Fest. Players decode abstract images by selecting the correct keywords, unlock prompt tiers based on score, capture a portrait, then generate a stylized AI artwork through Replicate.

## Features

- Abstract-image keyword guessing game
- Random game image selection from local content files
- Countdown timer per round
- Animated tech/glitch interface
- Score-based prompt unlock system
- Dynamic prompt groups:
  - football superstar poster
  - football trading card
  - anime crossover
  - manga awakening
- Camera capture and image upload fallback
- Replicate image generation support:
  - `google/nano-banana-2`
  - `google/nano-banana-pro`
- QR code download flow for generated images

## Tech Stack

- React 19
- TypeScript
- Vite
- Motion
- Phosphor Icons
- Replicate API

## Getting Started

Install dependencies:

```bash
npm install
```

Run locally:

```bash
npm run dev
```

Build production files:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

Lint:

```bash
npm run lint
```

## Project Structure

```text
src/
  components/              UI components
  content/
    games/
      images/              Game images: 1.png, 2.jpg, ...
      keywords/            Matching keyword JSON: 1.json, 2.json, ...
    prompts/
      prompts.json         Static prompt tiers
      images/              Prompt preview/reference images
    animePrompts.ts        Dynamic anime prompt options
    footballCards.ts       Dynamic football card prompt builder
    footballPlayers.ts     Dynamic football player prompt builder
    gameContent.ts         Game content loader
    promptContent.ts       Prompt content loader
  lib/                     Settings, generation, audio helpers
  App.tsx                  Main app flow
  styles.css               Main styles
  viewport.css             Responsive/game viewport styles
vite.config.ts             Vite config and local API middleware
```

## Adding Game Images And Keywords

Add an image to:

```text
src/content/games/images/
```

Add the matching keyword JSON to:

```text
src/content/games/keywords/
```

The file names must match:

```text
images/29.png
keywords/29.json
```

The image extension can be:

```text
png, jpg, jpeg, webp, avif, gif
```

Keyword JSON format:

```json
{
  "real_keywords": [
    "biển hiệu neon gãy",
    "thang máy kính",
    "ô đen lơ lửng",
    "tượng chim kim loại",
    "hành lang vô tận"
  ],
  "noise_keywords": [
    "máy đánh chữ",
    "đàn guitar gỗ",
    "quả lê",
    "đèn dầu",
    "bánh kem",
    "vali du lịch",
    "máy chơi game cầm tay",
    "kính viễn vọng",
    "bản đồ giấy",
    "mũ len"
  ]
}
```

The app uses the number of `real_keywords` as the target count for that round.

## Adding Static Prompts

Edit:

```text
src/content/prompts/prompts.json
```

Prompt format:

```json
{
  "id": "my-new-prompt",
  "title": "My New Prompt",
  "description": "Short description shown in the prompt picker.",
  "minScore": 3,
  "prompt": "Full prompt text sent to the image model."
}
```

`minScore` is clamped between `0` and `5`.

## Adding Prompt Preview Images

For a prompt with id:

```text
my-new-prompt
```

Add preview images here:

```text
src/content/prompts/images/my-new-prompt/preview/
```

Add reference images here:

```text
src/content/prompts/images/my-new-prompt/reference/
```

Preview images are shown to users in the prompt picker. Reference images are sent to the AI together with the captured portrait when supported by the selected model.

## API Key

The Replicate API key is entered in the in-app settings panel.

In local development, the key is stored in browser `localStorage`, not in Git. Do not hard-code API keys in source files.

The `.gitignore` already excludes:

```text
.env
.env.local
node_modules/
dist/
```

## Image Generation

If no API key is configured, the app runs in demo mode and returns the captured portrait as the result.

If an API key is configured, the frontend calls:

```text
/api/generate
```

The local API middleware is currently implemented inside:

```text
vite.config.ts
```

This works for local Vite development and preview.

## Deployment Notes

The frontend can be deployed to Vercel as a Vite app:

```text
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

Important: the generation API in `vite.config.ts` is Vite middleware. For a production Vercel deployment with real image generation, move the API logic to Vercel Serverless Functions, for example:

```text
api/generate.ts
api/download-result.ts
```

Also store the API key as a Vercel Environment Variable instead of entering it in the browser:

```text
REPLICATE_API_TOKEN=...
```

Runtime editing of prompt files through the UI is not persistent on serverless platforms. For production, edit `src/content/prompts/prompts.json` locally and commit it, or connect the app to a real database/storage service.

## GitHub Workflow

Initialize and push:

```bash
git add .
git commit -m "Initial Tech Fest Signal Lab"
git branch -M main
git remote add origin https://github.com/USERNAME/REPO_NAME.git
git push -u origin main
```

Remove a remote if needed:

```bash
git remote remove origin
```

## Content Checklist Before Event

- Add all game images and keyword JSON files
- Verify each image has a matching keyword file
- Add prompt preview images
- Test camera permissions on event devices
- Add Replicate API key in settings
- Run `npm run build`
- Test generation with the final selected Replicate model

