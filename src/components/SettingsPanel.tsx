import { Plus, Trash, X } from '@phosphor-icons/react'
import { useState } from 'react'
import type { Settings } from '../types'

type Props = {
  initial: Settings
  onClose: () => void
  onSave: (settings: Settings) => void
}

export function SettingsPanel({ initial, onClose, onSave }: Props) {
  const [draft, setDraft] = useState<Settings>(structuredClone(initial))

  const updatePrompt = (index: number, field: string, value: string | number) => {
    setDraft((current) => ({
      ...current,
      prompts: current.prompts.map((prompt, promptIndex) =>
        promptIndex === index ? { ...prompt, [field]: value } : prompt,
      ),
    }))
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
                <option value="openai">OpenAI</option><option value="google">Google Gemini / Imagen</option>
                <option value="stability">Stability AI</option><option value="custom">Custom endpoint</option>
              </select>
            </label>
            <label>API key<input type="password" placeholder="Chưa cấu hình" value={draft.apiKey} onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })} /></label>
            <label>Endpoint tùy chỉnh<input placeholder="https://..." value={draft.endpoint} onChange={(e) => setDraft({ ...draft, endpoint: e.target.value })} /></label>
          </div>
          <p className="security-note">Prototype chỉ lưu cấu hình trong trình duyệt. Bản production cần chuyển key vào server hoặc secret manager.</p>

          <div className="prompt-editor-title">
            <div><span className="kicker">REWARD LOGIC</span><h3>Prompt theo điểm</h3></div>
            <button className="text-button" onClick={() => setDraft({ ...draft, prompts: [...draft.prompts, { id: crypto.randomUUID(), title: 'Prompt mới', description: '', prompt: '', minScore: 1 }] })}><Plus /> Thêm prompt</button>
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
              </article>
            ))}
          </div>
        </div>
        <footer className="settings-actions"><button className="button secondary" onClick={onClose}>Hủy</button><button className="button primary" onClick={() => onSave(draft)}>Lưu cấu hình</button></footer>
      </section>
    </div>
  )
}
