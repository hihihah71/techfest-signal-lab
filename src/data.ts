import type { Settings } from './types'

export const defaultSettings: Settings = {
  eventName: 'TECH FEST 2026',
  gameDurationSeconds: 45,
  provider: 'replicate',
  apiKey: '',
  endpoint: '',
  prompts: [
    {
      id: 'signal-rider',
      title: 'Signal Rider',
      description: 'Chân dung thời trang tương lai, đậm chất sân khấu Tech Fest.',
      minScore: 1,
      prompt: 'Transform the portrait into a futuristic editorial explorer, chrome details, acid-lime signal light, preserve identity.',
      previewImages: [],
      referenceImages: [],
    },
    {
      id: 'orbital-mind',
      title: 'Orbital Mind',
      description: 'Một phiên bản bạn đang điều khiển những quỹ đạo dữ liệu.',
      minScore: 3,
      prompt: 'Transform the portrait into an orbital data architect surrounded by kinetic rings, premium cinematic lighting, preserve identity.',
      previewImages: [],
      referenceImages: [],
    },
    {
      id: 'portal-zero',
      title: 'Portal Zero',
      description: 'Tác phẩm hero cao cấp dành cho người giải mã xuất sắc.',
      minScore: 5,
      prompt: 'Transform the portrait into the guardian of a dimensional portal, museum-grade sci-fi fashion, graphite and acid lime, preserve identity.',
      previewImages: [],
      referenceImages: [],
    },
  ],
}
