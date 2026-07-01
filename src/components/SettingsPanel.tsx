import { ImageSquare, Plus, Trash, UploadSimple, X } from '@phosphor-icons/react'
import { useState } from 'react'
import { sortPromptsByMinScore } from '../lib/prompts'
import type { PromptTier, Settings } from '../types'

type Props = {
  initial: Settings
  onClose: () => void
  onSave: (settings: Settings) => Promise<void>
}

type ImageField = 'previewImages' | 'referenceImages'

function createStoredImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      const maxSize = 1400
      const scale = Math.min(1, maxSize / Math.max(image.naturalWidth, image.naturalHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
      const context = canvas.getContext('2d')
      URL.revokeObjectURL(objectUrl)
      if (!context) {
        reject(new Error('Không thể xử lý ảnh.'))
        return
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', 0.86))
    }
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Không thể đọc ảnh.'))
    }
    image.src = objectUrl
  })
}

function createBlankPrompt(): PromptTier {
  return {
    id: crypto.randomUUID(),
    title: '',
    description: '',
    prompt: '',
    minScore: 1,
    previewImages: [],
    referenceImages: [],
  }
}

export function SettingsPanel({ initial, onClose, onSave }: Props) {
  const [draft, setDraft] = useState<Settings>(() => {
    const cloned = structuredClone(initial)
    return { ...cloned, prompts: sortPromptsByMinScore(cloned.prompts) }
  })
  const [uploadError, setUploadError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)
  const [promptDraft, setPromptDraft] = useState<PromptTier | null>(null)

  const updatePrompt = (index: number, field: keyof PromptTier, value: string | number | string[]) => {
    setDraft((current) => ({
      ...current,
      prompts: sortPromptsByMinScore(current.prompts.map((prompt, promptIndex) =>
        promptIndex === index ? { ...prompt, [field]: value } : prompt,
      )),
    }))
  }

  const readImages = async (files: FileList | null, slots: number) => {
    if (!files?.length || slots <= 0) return []
    const selectedFiles = [...files].filter((file) => file.type.startsWith('image/')).slice(0, slots)
    if (selectedFiles.length === 0) return []
    return Promise.all(selectedFiles.map(createStoredImage))
  }

  const addPromptImages = async (index: number, field: ImageField, files: FileList | null, limit: number) => {
    setUploadError('')
    const currentImages = draft.prompts[index]?.[field] || []
    try {
      const images = await readImages(files, Math.max(0, limit - currentImages.length))
      if (images.length === 0) {
        setUploadError(`Không thể thêm ảnh. Mục này đã đủ ${limit} ảnh hoặc file không phải ảnh.`)
        return
      }
      setDraft((current) => ({
        ...current,
        prompts: sortPromptsByMinScore(current.prompts.map((prompt, promptIndex) =>
          promptIndex === index
            ? { ...prompt, [field]: [...(prompt[field] || []), ...images].slice(0, limit) }
            : prompt,
        )),
      }))
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Không thể đọc ảnh.')
    }
  }

  const addModalImages = async (field: ImageField, files: FileList | null, limit: number) => {
    if (!promptDraft) return
    setUploadError('')
    try {
      const images = await readImages(files, Math.max(0, limit - (promptDraft[field] || []).length))
      if (images.length === 0) {
        setUploadError(`Không thể thêm ảnh. Mục này đã đủ ${limit} ảnh hoặc file không phải ảnh.`)
        return
      }
      setPromptDraft((current) => current ? { ...current, [field]: [...(current[field] || []), ...images].slice(0, limit) } : current)
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Không thể đọc ảnh.')
    }
  }

  const removePromptImage = (promptIndex: number, field: ImageField, imageIndex: number) => {
    setDraft((current) => ({
      ...current,
      prompts: sortPromptsByMinScore(current.prompts.map((prompt, index) =>
        index === promptIndex
          ? { ...prompt, [field]: (prompt[field] || []).filter((_, currentImageIndex) => currentImageIndex !== imageIndex) }
          : prompt,
      )),
    }))
  }

  const removeModalImage = (field: ImageField, imageIndex: number) => {
    setPromptDraft((current) => current ? {
      ...current,
      [field]: (current[field] || []).filter((_, currentImageIndex) => currentImageIndex !== imageIndex),
    } : current)
  }

  const renderImageEditor = (
    title: string,
    description: string,
    images: string[],
    onAdd: (files: FileList | null) => void,
    onRemove: (imageIndex: number) => void,
    limit: number,
  ) => (
    <div className="reference-editor">
      <div className="reference-editor-head">
        <div>
          <strong><ImageSquare /> {title}</strong>
          <span>{description}</span>
        </div>
        <label className="button secondary upload reference-upload">
          <UploadSimple /> Thêm ảnh
          <input type="file" accept="image/*" multiple onChange={(e) => { onAdd(e.target.files); e.target.value = '' }} />
        </label>
      </div>
      {images.length > 0 ? (
        <div className="reference-grid">
          {images.map((image, imageIndex) => (
            <figure key={`${title}-${imageIndex}`}>
              <img src={image} alt={`${title} ${imageIndex + 1}`} />
              <button type="button" onClick={() => onRemove(imageIndex)} aria-label="Xóa ảnh"><X /></button>
            </figure>
          ))}
        </div>
      ) : <p className="reference-empty">Chưa có ảnh. Đã dùng {images.length}/{limit} slot.</p>}
    </div>
  )

  const savePromptDraft = () => {
    if (!promptDraft) return
    const normalized: PromptTier = {
      ...promptDraft,
      title: promptDraft.title.trim() || 'Prompt mới',
      description: promptDraft.description.trim(),
      prompt: promptDraft.prompt.trim(),
      minScore: Math.max(0, Math.min(5, Number(promptDraft.minScore) || 0)),
      previewImages: promptDraft.previewImages || [],
      referenceImages: promptDraft.referenceImages || [],
    }
    setDraft((current) => ({ ...current, prompts: sortPromptsByMinScore([...current.prompts, normalized]) }))
    setPromptDraft(null)
  }

  const saveToFiles = async () => {
    setSaveError('')
    setSaving(true)
    try {
      await onSave({ ...draft, prompts: sortPromptsByMinScore(draft.prompts) })
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Không thể lưu cấu hình.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="settings-panel" role="dialog" aria-modal="true" aria-label="Cài đặt chương trình">
        <header className="settings-header">
          <div><span className="kicker">CONTROL ROOM</span><h2>Cấu hình trải nghiệm</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Đóng"><X /></button>
        </header>

        <div className="settings-scroll">
          <div className="form-grid">
            <label>Tên sự kiện<input value={draft.eventName} onChange={(e) => setDraft({ ...draft, eventName: e.target.value })} /></label>
            <label>Thời gian mỗi ảnh (giây)<input type="number" min="10" max="300" value={draft.gameDurationSeconds} onChange={(e) => setDraft({ ...draft, gameDurationSeconds: Math.max(10, Math.min(300, Number(e.target.value))) })} /></label>
            <label>Nhà cung cấp
              <select value={draft.provider} onChange={(e) => setDraft({ ...draft, provider: e.target.value as Settings['provider'] })}>
                <option value="replicate">Replicate · Google Nano Banana 2</option>
                <option value="openai">OpenAI</option><option value="google">Google Gemini / Imagen</option>
                <option value="stability">Stability AI</option><option value="custom">Custom endpoint</option>
              </select>
            </label>
            <label>Model Replicate
              <select value={draft.replicateModel} onChange={(e) => setDraft({ ...draft, replicateModel: e.target.value as Settings['replicateModel'] })}>
                <option value="google/nano-banana-2">Google Nano Banana 2</option>
                <option value="google/nano-banana-pro">Google Nano Banana Pro</option>
              </select>
            </label>
            <label>API key<input type="password" placeholder="r8_..." value={draft.apiKey} onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })} /></label>
            <label>Endpoint tùy chỉnh<input placeholder="Chỉ dùng khi chọn Custom endpoint" value={draft.endpoint} onChange={(e) => setDraft({ ...draft, endpoint: e.target.value })} /></label>
          </div>
          <p className="security-note">Ảnh preview chỉ hiển thị cho người dùng khi chọn prompt. Ảnh reference AI mới được gửi cùng chân dung tới Nano Banana. Muốn commit prompt/ảnh lên GitHub thì thêm vào src/content/prompts thay vì chỉ chỉnh qua UI.</p>
          {uploadError && <p className="inline-error settings-error"><X /> {uploadError}</p>}
          {saveError && <p className="inline-error settings-error"><X /> {saveError}</p>}

          <div className="prompt-editor-title">
            <div><span className="kicker">REWARD LOGIC</span><h3>Prompt theo điểm</h3></div>
            <button className="text-button" onClick={() => setPromptDraft(createBlankPrompt())}><Plus /> Thêm prompt</button>
          </div>
          <div className="prompt-editor-list">
            {draft.prompts.map((prompt, index) => (
              <article className="prompt-editor" key={prompt.id}>
                <div className="prompt-editor-row"><strong>Prompt {String(index + 1).padStart(2, '0')}</strong><button className="icon-button" onClick={() => setDraft({ ...draft, prompts: draft.prompts.filter((item) => item.id !== prompt.id) })} aria-label="Xóa prompt"><Trash /></button></div>
                <div className="form-grid compact">
                  <label>Tiêu đề<input value={prompt.title} onChange={(e) => updatePrompt(index, 'title', e.target.value)} /></label>
                  <label>Điểm tối thiểu<input type="number" min="0" max="5" value={prompt.minScore} onChange={(e) => updatePrompt(index, 'minScore', Number(e.target.value))} /></label>
                </div>
                <label>Mô tả<input value={prompt.description} onChange={(e) => updatePrompt(index, 'description', e.target.value)} /></label>
                <label>Prompt<textarea rows={3} value={prompt.prompt} onChange={(e) => updatePrompt(index, 'prompt', e.target.value)} /></label>
                {renderImageEditor(
                  'Ảnh preview cho người dùng',
                  'Ảnh này xuất hiện ở màn chọn prompt để người chơi biết style sau khi gen sẽ trông như thế nào. Không gửi cho AI.',
                  prompt.previewImages || [],
                  (files) => { void addPromptImages(index, 'previewImages', files, 6) },
                  (imageIndex) => removePromptImage(index, 'previewImages', imageIndex),
                  6,
                )}
                {renderImageEditor(
                  'Ảnh reference gửi AI',
                  'Ảnh này được gửi kèm Nano Banana cùng chân dung người chơi để bám style, bố cục, chất liệu. Tối đa 13 ảnh.',
                  prompt.referenceImages || [],
                  (files) => { void addPromptImages(index, 'referenceImages', files, 13) },
                  (imageIndex) => removePromptImage(index, 'referenceImages', imageIndex),
                  13,
                )}
              </article>
            ))}
          </div>
        </div>
        <footer className="settings-actions"><button className="button secondary" onClick={onClose}>Hủy</button><button className="button primary" disabled={saving} onClick={() => { void saveToFiles() }}>{saving ? 'Đang lưu...' : 'Lưu vào file'}</button></footer>
      </section>

      {promptDraft && <div className="prompt-create-backdrop" role="presentation">
        <section className="prompt-create-modal" role="dialog" aria-modal="true" aria-label="Thêm prompt mới">
          <header className="prompt-create-header">
            <div><span className="kicker">NEW PROMPT</span><h3>Thêm prompt mới</h3></div>
            <button className="icon-button" onClick={() => setPromptDraft(null)} aria-label="Đóng"><X /></button>
          </header>
          <div className="prompt-create-body">
            <div className="form-grid compact">
              <label>Tiêu đề<input autoFocus value={promptDraft.title} onChange={(e) => setPromptDraft({ ...promptDraft, title: e.target.value })} /></label>
              <label>Điểm tối thiểu<input type="number" min="0" max="5" value={promptDraft.minScore} onChange={(e) => setPromptDraft({ ...promptDraft, minScore: Number(e.target.value) })} /></label>
            </div>
            <label>Mô tả<input value={promptDraft.description} onChange={(e) => setPromptDraft({ ...promptDraft, description: e.target.value })} /></label>
            <label>Prompt<textarea rows={4} value={promptDraft.prompt} onChange={(e) => setPromptDraft({ ...promptDraft, prompt: e.target.value })} /></label>
            {renderImageEditor(
              'Ảnh preview cho người dùng',
              'Hiển thị ở màn chọn prompt. Không gửi cho AI.',
              promptDraft.previewImages || [],
              (files) => { void addModalImages('previewImages', files, 6) },
              (imageIndex) => removeModalImage('previewImages', imageIndex),
              6,
            )}
            {renderImageEditor(
              'Ảnh reference gửi AI',
              'Gửi cùng chân dung người chơi tới Nano Banana.',
              promptDraft.referenceImages || [],
              (files) => { void addModalImages('referenceImages', files, 13) },
              (imageIndex) => removeModalImage('referenceImages', imageIndex),
              13,
            )}
          </div>
          <footer className="prompt-create-actions">
            <button className="button secondary" onClick={() => setPromptDraft(null)}>Hủy</button>
            <button className="button primary" onClick={savePromptDraft}>Thêm prompt</button>
          </footer>
        </section>
      </div>}
    </div>
  )
}
