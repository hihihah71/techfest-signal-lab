import {
  ArrowLeft, ArrowRight, Camera, Check, ClockCountdown, Gear, ImageSquare, Lock,
  Play, QrCode, Scan, Sparkle, UploadSimple, Warning,
} from '@phosphor-icons/react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { CSSProperties } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Brand } from './components/Brand'
import { SettingsPanel } from './components/SettingsPanel'
import {
  animeCharacters,
  animeCrossoverPromptId,
  animeCrossoverPromptOption,
  createAnimeCrossoverPrompt,
  createMangaAwakeningPrompt,
  mangaAwakeningPromptId,
  mangaAwakeningPromptOption,
  mangaAwakeningStyles,
} from './content/animePrompts'
import {
  cardClubs,
  cardNations,
  cardPositions,
  createFootballCardPrompt,
  footballCardPromptId,
  footballCardPromptOption,
} from './content/footballCards'
import {
  createFootballPlayerPrompt,
  footballPlayerPromptId,
  footballPlayers,
  footballPromptOption,
} from './content/footballPlayers'
import { gameContents, pickRandomGame, shuffleKeywords } from './content/gameContent'
import { generateImage } from './lib/imageProvider'
import { sortPromptsByMinScore } from './lib/prompts'
import { loadSettings, saveSettings } from './lib/settings'
import { playSignalTone } from './lib/signalAudio'
import type { PromptTier, Screen, Settings } from './types'

const screenOrder: Screen[] = ['landing', 'game', 'score', 'prompt', 'camera', 'generating', 'result']

function App() {
  const reducedMotion = useReducedMotion()
  const [screen, setScreen] = useState<Screen>('landing')
  const [settings, setSettings] = useState<Settings>(loadSettings)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const [currentGame, setCurrentGame] = useState(() => gameContents[0])
  const [keywords, setKeywords] = useState(() => shuffleKeywords(currentGame.allKeywords))
  const lastPlayedIdRef = useRef<string | undefined>(undefined)
  const [score, setScore] = useState(0)
  const [prompt, setPrompt] = useState<PromptTier | null>(null)
  const [portrait, setPortrait] = useState('')
  const [result, setResult] = useState('')
  const [error, setError] = useState('')

  const go = (next: Screen) => { setError(''); setScreen(next) }

  const startGame = () => {
    const nextGame = pickRandomGame(lastPlayedIdRef.current)
    lastPlayedIdRef.current = nextGame.id
    setCurrentGame(nextGame)
    setKeywords(shuffleKeywords(nextGame.allKeywords))
    setSelected([])
    setScore(0)
    setPrompt(null)
    setPortrait('')
    setResult('')
    go('game')
  }

  const submitGuess = () => {
    const total = selected.filter((word) => currentGame.realKeywords.includes(word)).length
    setScore(total)
    go('score')
  }

  const reset = () => {
    setSelected([]); setScore(0); setPrompt(null); setPortrait(''); setResult(''); setError(''); go('landing')
  }

  const startGeneration = async (image: string) => {
    if (!prompt) return
    setPortrait(image); go('generating')
    try {
      const output = await generateImage({ portrait: image, selectedPrompt: prompt, settings })
      setResult(output); go('result')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Đã có lỗi xảy ra.')
      go('camera')
    }
  }

  return (
    <main className="app-shell">
      <div className="noise" aria-hidden="true" />
      <header className="topbar">
        <Brand eventName={settings.eventName} />
        <div className="topbar-meta"><span>{settings.eventName}</span><span className="live"><i /> EXPERIENCE ONLINE</span></div>
        <button className="icon-button" onClick={() => setSettingsOpen(true)} aria-label="Mở cài đặt"><Gear /></button>
      </header>

      <div className="progress-rail" aria-label="Tiến trình trải nghiệm">
        {screenOrder.slice(1, 6).map((item, index) => <span key={item} className={screenOrder.indexOf(screen) >= index + 1 ? 'active' : ''} />)}
      </div>

      <AnimatePresence mode="wait">
        <motion.section
          key={screen}
          className="screen"
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -12 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        >
          {screen === 'landing' && <Landing images={gameContents.map((game) => game.image)} onStart={startGame} />}
          {screen === 'game' && <Game image={currentGame.image} keywords={keywords} targetCount={currentGame.targetCount} duration={settings.gameDurationSeconds} selected={selected} setSelected={setSelected} onSubmit={submitGuess} />}
          {screen === 'score' && <Score realKeywords={currentGame.realKeywords} score={score} maxScore={currentGame.targetCount} selected={selected} onContinue={() => go('prompt')} onRetry={() => { setSelected([]); setKeywords(shuffleKeywords(currentGame.allKeywords)); go('game') }} />}
          {screen === 'prompt' && <PromptSelect prompts={settings.prompts} score={score} selected={prompt} onSelect={setPrompt} onContinue={() => go('camera')} />}
          {screen === 'camera' && <CameraStage prompt={prompt!} error={error} onBack={() => go('prompt')} onCapture={startGeneration} />}
          {screen === 'generating' && <Generating portrait={portrait} prompt={prompt!} />}
          {screen === 'result' && <Result image={result} prompt={prompt!} demo={!settings.apiKey} onReset={reset} />}
        </motion.section>
      </AnimatePresence>

      <footer className="footer"><span>FPT AI CLUB × TECH FEST</span><span>CREATE WHAT'S NEXT</span></footer>
      {settingsOpen && <SettingsPanel initial={settings} onClose={() => setSettingsOpen(false)} onSave={async (next) => { await saveSettings(next); setSettings(next); setSettingsOpen(false) }} />}
    </main>
  )
}

function createShuffledImageQueue(length: number, excludedIndex: number) {
  const queue = Array.from({ length }, (_, index) => index)
    .filter((index) => index !== excludedIndex)

  for (let index = queue.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[queue[index], queue[swapIndex]] = [queue[swapIndex], queue[index]]
  }

  return queue
}

function Landing({ images, onStart }: { images: string[], onStart: () => void }) {
  const [activeImage, setActiveImage] = useState(() => Math.floor(Math.random() * images.length))
  const [transition, setTransition] = useState<{ from: number, to: number, id: number } | null>(null)
  const activeImageRef = useRef(activeImage)
  const transitionIdRef = useRef(0)

  useEffect(() => {
    if (images.length < 2) return
    let finishTimer: number | undefined
    let imageQueue = createShuffledImageQueue(images.length, activeImageRef.current)
    const timer = window.setInterval(() => {
      const from = activeImageRef.current
      if (imageQueue.length === 0) imageQueue = createShuffledImageQueue(images.length, from)
      const to = imageQueue.pop() ?? from
      transitionIdRef.current += 1
      setTransition({ from, to, id: transitionIdRef.current })
      finishTimer = window.setTimeout(() => {
        activeImageRef.current = to
        setActiveImage(to)
        setTransition(null)
      }, 2400)
    }, 4800)
    return () => {
      window.clearInterval(timer)
      if (finishTimer) window.clearTimeout(finishTimer)
    }
  }, [images.length])

  return <div className="landing-layout">
    <div className="landing-copy">
      <span className="kicker">INTERACTIVE AI EXPERIENCE</span>
      <h1 className="kinetic-title" data-text="MỖI TÍN HIỆU">Mỗi tín hiệu,<br />một sắc thái<br /><em>nghệ thuật.</em></h1>
      <p>Chọn 5 từ khóa ẩn trong một hình ảnh trừu tượng. Điểm số của bạn sẽ mở khóa phiên bản AI độc nhất.</p>
      <button className="button primary large decode-cta" onClick={onStart}><span aria-hidden="true" /><Play weight="fill" /> Bắt đầu giải mã</button>
    </div>
    <div className="hero-art">
      <i className="hero-corner-frame" aria-hidden="true" />
      <img src={images[activeImage]} alt="Tác phẩm trong thư viện tín hiệu" />
      {transition && <div key={transition.id} className="archive-transition" style={{ '--transition-image': `url(${images[transition.to]})` } as CSSProperties} aria-hidden="true">
        <img className="archive-old-image" src={images[transition.from]} alt="" />
        <div className="data-wipe-grid">{Array.from({ length: 48 }, (_, index) => <i key={index} style={{ '--pixel-delay': `${(index % 8) * 13}ms`, '--pixel-shift': `${((index % 3) - 1) * 12}px` } as CSSProperties} />)}</div>
        <div className="glitch-storm"><i /><i /><i /><i /><i /></div>
        <div className="signal-decay" />
        <img className="archive-new-image" src={images[transition.to]} alt="" />
        <div className="reconstruction-grid">{Array.from({ length: 48 }, (_, index) => <i key={index} style={{ '--rebuild-delay': `${1.48 + (index % 8) * .022 + Math.floor(index / 8) * .007}s` } as CSSProperties} />)}</div>
        <div className="reconstruction-scan" />
        <div className="transition-stage-labels"><span>01 / DATA WIPE</span><span>02 / GLITCH STORM</span><span>03 / SIGNAL DECAY</span><span>04 / RECONSTRUCTION</span></div>
      </div>}
      <div className="hero-crt" aria-hidden="true" />
      <div className="scan-line" />
      <span className="art-code">TF.SIG / ARCHIVE {String(activeImage + 1).padStart(2, '0')}</span>
      <div className="archive-progress" aria-label={`Ảnh ${activeImage + 1} trên ${images.length}`}>{images.map((_, index) => <i key={index} className={index === activeImage ? 'active' : ''} />)}</div>
      <div className="art-stats"><span>{String(images.length).padStart(2, '0')}<small>TÍN HIỆU</small></span><span>RND<small>GIẢI MÃ</small></span><span>01<small>CHÂN DUNG</small></span></div>
    </div>
  </div>
}

function Game({ image, keywords, targetCount, duration, selected, setSelected, onSubmit }: { image: string, keywords: string[], targetCount: number, duration: number, selected: string[], setSelected: (words: string[]) => void, onSubmit: () => void }) {
  const reducedMotion = useReducedMotion()
  const [timeLeft, setTimeLeft] = useState(duration)
  const [sonarPulse, setSonarPulse] = useState(0)
  const [submitHint, setSubmitHint] = useState('')
  const expiredRef = useRef(false)
  const onSubmitRef = useRef(onSubmit)
  onSubmitRef.current = onSubmit

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft((current) => {
        if (current <= 1) {
          window.clearInterval(timer)
          if (!expiredRef.current) {
            expiredRef.current = true
            window.setTimeout(() => onSubmitRef.current(), 0)
          }
          return 0
        }
        return current - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const toggle = (word: string) => {
    setSubmitHint('')
    if (selected.includes(word)) {
      setSelected(selected.filter((item) => item !== word))
      playSignalTone('deselect')
      setSonarPulse((pulse) => pulse + 1)
    } else if (selected.length < targetCount) {
      setSelected([...selected, word])
      playSignalTone('select')
      setSonarPulse((pulse) => pulse + 1)
    }
  }

  const handleSubmit = () => {
    if (selected.length !== targetCount) {
      setSubmitHint(`Can chon du ${targetCount} tu truoc khi khoa dap an.`)
      playSignalTone('deselect')
      return
    }
    onSubmit()
  }

  const midpoint = Math.ceil(keywords.length / 2)
  const keywordGroups = [keywords.slice(0, midpoint), keywords.slice(midpoint)]
  const progress = Math.max(0, (timeLeft / duration) * 100)

  const renderKeywords = (words: string[], side: 'left' | 'right') => (
    <div className={`keyword-cloud ${side}`} style={{ '--item-count': words.length } as CSSProperties}>
      {words.map((word, index) => {
        const globalIndex = side === 'left' ? index : midpoint + index
        const isSelected = selected.includes(word)
        const horizontalDrift = (side === 'left' ? 1 : -1) * (7 + (globalIndex % 3) * 2)
        const verticalDrift = 8 + (globalIndex % 4) * 1.8
        const tilt = (side === 'left' ? -1 : 1) * (0.25 + (globalIndex % 3) * 0.12)
        const floatDuration = 3.4 + (globalIndex % 5) * 0.42
        return <motion.div
          key={word}
          className={`floating-keyword-node ${isSelected ? 'selected' : ''}`}
          style={{
            '--spark-delay': `${(globalIndex * 0.83) % 5.7}s`,
            '--spark-cycle': `${3.1 + (globalIndex % 5) * 0.38}s`,
            '--float-tilt': `${side === 'left' ? -0.18 : 0.18}deg`,
            '--float-x': `${horizontalDrift}px`,
            '--float-x-soft': `${horizontalDrift * .2}px`,
            '--float-x-back': `${horizontalDrift * -.82}px`,
            '--float-x-mid': `${horizontalDrift * -.38}px`,
            '--float-y': `${verticalDrift}px`,
            '--float-y-up': `${verticalDrift * -1}px`,
            '--float-y-soft-up': `${verticalDrift * -.72}px`,
            '--float-y-down': `${verticalDrift * .38}px`,
            '--float-y-soft-down': `${verticalDrift * .18}px`,
            '--float-rotate': `${tilt}deg`,
            '--float-rotate-back': `${tilt * -.8}deg`,
            '--float-rotate-mid': `${tilt * -.55}deg`,
            '--float-rotate-soft': `${tilt * .25}deg`,
            '--float-duration': `${floatDuration}s`,
            '--float-delay': `${-(globalIndex * 0.31) % floatDuration}s`,
          } as CSSProperties}
          initial={reducedMotion ? false : { opacity: 0, x: side === 'left' ? -35 : 35, scale: .9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={reducedMotion ? undefined : {
            opacity: { delay: globalIndex * .035, duration: .35 },
            x: { delay: globalIndex * .035, duration: .5 },
          }}
        >
          <button className={`floating-keyword ${isSelected ? 'selected' : ''}`} onClick={() => toggle(word)}>
            <i className="target-corners" aria-hidden="true" />
            <i className="electric-arc arc-top" aria-hidden="true" />
            <i className="electric-arc arc-side" aria-hidden="true" />
            <i className="electric-arc arc-bottom" aria-hidden="true" />
            <span>{String(globalIndex + 1).padStart(2, '0')}</span><b>{word}</b>{isSelected && <Check weight="bold" />}
          </button>
        </motion.div>
      })}
    </div>
  )

  return <div className="game-experience">
    <div className="signal-background" aria-hidden="true">
      <span className="signal-grid" />
      <span className="radar-ring ring-one" />
      <span className="radar-ring ring-two" />
      <span className="radar-ring ring-three" />
      <span className="radar-beam" />
      <span className="data-stream stream-one" />
      <span className="data-stream stream-two" />
      <span className="data-stream stream-three" />
    </div>
    <div className="game-header">
      <div className="game-title"><span className="kicker">ROUND 01 · ANALYZE THE SIGNAL</span><h2>Bạn nhìn thấy điều gì?</h2><p>Chọn đúng {targetCount} từ liên quan nhất đến hình ảnh.</p></div>
      <div className={`game-timer ${timeLeft <= 10 ? 'urgent' : ''}`}>
        <ClockCountdown /><div><strong>{String(Math.floor(timeLeft / 60)).padStart(2, '0')}:{String(timeLeft % 60).padStart(2, '0')}</strong><span>THỜI GIAN CÒN LẠI</span></div>
        <i><span style={{ width: `${progress}%` }} /></i>
      </div>
    </div>
    <div className="signal-stage">
      <div className="signal-axis horizontal" aria-hidden="true" />
      <div className="signal-axis vertical" aria-hidden="true" />
      {renderKeywords(keywordGroups[0], 'left')}
      <motion.div className="game-art-center" initial={reducedMotion ? false : { opacity: 0, scale: .92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .8, ease: [0.22, 1, 0.36, 1] }}>
        <div className="art-halo" />
        <div className="game-image-shell">
        <div className="selection-orbit">
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
            <rect className="selection-frame-track" x="1" y="1" width="98" height="98" pathLength="100" />
            <motion.rect
              className="selection-frame-value"
              x="1"
              y="1"
              width="98"
              height="98"
              initial={false}
              animate={{ strokeDashoffset: 392 * (1 - selected.length / targetCount) }}
              transition={{ duration: .55, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          <span>{targetCount - selected.length}</span><small>REMAIN</small>
        </div>
        {sonarPulse > 0 && <motion.span key={sonarPulse} className="active-sonar-ping" initial={reducedMotion ? false : { opacity: .85, scale: .96 }} animate={{ opacity: 0, scale: 1.035 }} transition={{ duration: .8, ease: 'easeOut' }} />}
        <div className="image-reticle" aria-hidden="true" /><img src={image} alt="Hình ảnh bí ẩn cần giải mã" /><Scan className="corner-icon" /><span className="image-label">TF.SIG / VISUAL INPUT</span><div className="art-sweep" />
        </div>
      </motion.div>
      {renderKeywords(keywordGroups[1], 'right')}
    </div>
    <div className="game-controls">
      <div className="selection-count"><strong>{String(selected.length).padStart(2, '0')}</strong><span>/ {String(targetCount).padStart(2, '0')}<br />ĐÃ CHỌN</span></div>
      <button type="button" className={`button primary submit ${selected.length !== targetCount ? 'needs-selection' : ''}`} onClick={handleSubmit}>Khóa đáp án <ArrowRight /></button>
      {submitHint && <span className="game-submit-hint">{submitHint}</span>}
    </div>
  </div>
}

function Score({ realKeywords, score, maxScore, selected, onContinue, onRetry }: { realKeywords: string[], score: number, maxScore: number, selected: string[], onContinue: () => void, onRetry: () => void }) {
  const rate = Math.round((score / maxScore) * 100)
  return <div className="score-layout">
    <div className="score-orbit" style={{ '--score-progress': `${rate * 3.6}deg` } as CSSProperties}><div className="score-waveform" aria-hidden="true">{Array.from({ length: 18 }, (_, index) => <i key={index} style={{ '--wave': `${28 + ((index * 17 + score * 13) % 68)}%` } as CSSProperties} />)}</div><div className="score-number"><span>DECRYPTION RATE</span><strong>{rate}</strong><small>%</small></div></div>
    <div className="score-copy"><span className="kicker">SIGNAL DECODED</span><h2>{score === maxScore ? 'Tần số hoàn hảo.' : score >= Math.ceil(maxScore * 0.6) ? 'Bạn đã bắt đúng sóng.' : 'Tín hiệu còn nhiễu.'}</h2><p>{score >= Math.ceil(maxScore * 0.6) ? 'Đủ dữ liệu để mở khóa những prompt cấp cao.' : 'Bạn vẫn mở khóa được prompt đầu tiên. Thử lại để chạm tới Portal Zero.'}</p>
      <div className="terminal-review"><header><span>TF_DECODER.LOG</span><b>SYSTEM INTEGRITY {rate}%</b></header>{selected.map((word, index) => <div key={word} className={realKeywords.includes(word) ? 'correct' : 'wrong'}><code>&gt; SCAN_{String(index + 1).padStart(2, '0')}</code>{realKeywords.includes(word) ? <Check /> : <Warning />}<span>{word}</span><strong>{realKeywords.includes(word) ? 'MATCH' : 'NOISE'}</strong></div>)}</div>
      <div className="actions"><button className="button secondary" onClick={onRetry}>Thử lại</button><button className="button primary" onClick={onContinue}>Mở khóa prompt <ArrowRight /></button></div>
    </div>
  </div>
}

function PromptSelect({ prompts, score, selected, onSelect, onContinue }: { prompts: PromptTier[], score: number, selected: PromptTier | null, onSelect: (item: PromptTier | null) => void, onContinue: () => void }) {
  const reducedMotion = useReducedMotion()
  const [footballOpen, setFootballOpen] = useState(selected?.variant === 'football-player')
  const [cardOpen, setCardOpen] = useState(selected?.variant === 'football-card')
  const [animeOpen, setAnimeOpen] = useState(selected?.variant === 'anime-crossover')
  const [awakeningOpen, setAwakeningOpen] = useState(selected?.variant === 'manga-awakening')
  const [cardName, setCardName] = useState('')
  const [cardPosition, setCardPosition] = useState(cardPositions[0])
  const [cardNation, setCardNation] = useState(cardNations[0])
  const [cardClub, setCardClub] = useState(cardClubs[0])
  const sortedPrompts = sortPromptsByMinScore([
    footballPromptOption,
    footballCardPromptOption,
    animeCrossoverPromptOption,
    mangaAwakeningPromptOption,
    ...prompts.filter((item) => ![
      footballPlayerPromptId,
      footballCardPromptId,
      animeCrossoverPromptId,
      mangaAwakeningPromptId,
    ].includes(item.id)),
  ])
  const maxScore = Math.max(5, ...sortedPrompts.map((item) => item.minScore))
  const signalStrength = Math.min(100, Math.max(0, (score / maxScore) * 100))

  return <div className="prompt-layout">
    <div className="prompt-ambient" aria-hidden="true">
      <span className="prompt-orbit orbit-a" />
      <span className="prompt-orbit orbit-b" />
      <span className="prompt-scanline" />
    </div>
    <motion.div className="section-heading wide" initial={reducedMotion ? false : { opacity: 0, x: -28 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .65, ease: [0.22, 1, 0.36, 1] }}>
      <span className="kicker">CHOOSE YOUR ALTER EGO</span><h2>Chọn thế giới bạn muốn bước vào.</h2><p>Điểm giải mã quyết định những prompt bạn có thể sử dụng.</p>
      <div className="unlock-meter" aria-label={`Cường độ tín hiệu ${score} trên ${maxScore}`}>
        <div className="unlock-meter-label"><span>SIGNAL STRENGTH</span><strong>{String(score).padStart(2, '0')} / {String(maxScore).padStart(2, '0')}</strong></div>
        <span className="unlock-meter-track"><motion.i initial={reducedMotion ? false : { scaleX: 0 }} animate={{ scaleX: signalStrength / 100 }} transition={{ duration: .9, delay: .2, ease: [0.22, 1, 0.36, 1] }} /></span>
      </div>
    </motion.div>
    <div className="prompt-choice-panel">
      {!footballOpen && !cardOpen && !animeOpen && !awakeningOpen && <div className="prompt-list">{sortedPrompts.map((item, index) => {
        const locked = score < item.minScore
        const isFootball = item.id === footballPlayerPromptId
        const isCard = item.id === footballCardPromptId
        const isAnime = item.id === animeCrossoverPromptId
        const isAwakening = item.id === mangaAwakeningPromptId
        const isSelected = isFootball
          ? footballOpen || selected?.variant === 'football-player'
          : isCard
            ? cardOpen || selected?.variant === 'football-card'
            : isAnime
              ? animeOpen || selected?.variant === 'anime-crossover'
              : isAwakening
                ? awakeningOpen || selected?.variant === 'manga-awakening'
                : selected?.id === item.id
        const previewImage = item.previewImages?.[0]
        return <motion.button
          key={item.id}
          disabled={locked}
          onClick={() => {
            if (isFootball) {
              setFootballOpen(true)
              setCardOpen(false)
              setAnimeOpen(false)
              setAwakeningOpen(false)
              onSelect(null)
              return
            }
            if (isCard) {
              setCardOpen(true)
              setFootballOpen(false)
              setAnimeOpen(false)
              setAwakeningOpen(false)
              onSelect(null)
              return
            }
            if (isAnime) {
              setAnimeOpen(true)
              setFootballOpen(false)
              setCardOpen(false)
              setAwakeningOpen(false)
              onSelect(null)
              return
            }
            if (isAwakening) {
              setAwakeningOpen(true)
              setFootballOpen(false)
              setCardOpen(false)
              setAnimeOpen(false)
              onSelect(null)
              return
            }
            setFootballOpen(false)
            setCardOpen(false)
            setAnimeOpen(false)
            setAwakeningOpen(false)
            onSelect(item)
          }}
          className={`prompt-option ${isSelected ? 'selected' : ''} ${locked ? 'locked' : 'unlocked'} ${isFootball || isCard || isAnime || isAwakening ? 'football-trigger' : ''}`}
          style={{ '--prompt-delay': `${index * 150}ms` } as CSSProperties}
          initial={reducedMotion ? false : { opacity: 0, x: 42, filter: 'blur(8px)' }}
          animate={{ opacity: locked ? .46 : 1, x: 0, filter: 'blur(0px)' }}
          transition={{ duration: .55, delay: reducedMotion ? 0 : .16 + index * .12, ease: [0.22, 1, 0.36, 1] }}
          whileHover={!locked && !reducedMotion ? { x: 10, scale: 1.012 } : undefined}
          whileTap={!locked && !reducedMotion ? { scale: .985 } : undefined}
        >
          <span className="prompt-energy" aria-hidden="true" />
          <span className="prompt-index">{String(index + 1).padStart(2, '0')}</span>
          <span className={`prompt-preview ${previewImage ? 'has-image' : ''}`} aria-hidden="true">
            {previewImage ? <img src={previewImage} alt="" /> : <ImageSquare />}
          </span>
          <div className="prompt-copy"><h3>{item.title}</h3><p>{item.description}</p></div>
          <span className="prompt-score">{locked ? <><Lock /> CẦN {item.minScore}/5</> : isSelected ? <><Check /> ĐÃ CHỌN</> : `MỞ KHÓA ${item.minScore}/5`}</span>
          <span className="prompt-state-glyph" aria-hidden="true">{locked ? <Lock /> : isSelected ? <Check /> : <ArrowRight />}</span>
        </motion.button>
      })}</div>}
      {footballOpen && <motion.div
        className="football-player-panel"
        initial={reducedMotion ? false : { opacity: 0, y: 16, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: .42, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="football-player-head">
          <span>FOOTBALL LEGENDS</span>
          <button type="button" onClick={() => { setFootballOpen(false); onSelect(null) }}>Quay lại</button>
          <strong>{selected?.variant === 'football-player' ? selected.playerName : 'Chọn cầu thủ muốn đứng cùng'}</strong>
        </div>
        <div className="football-player-grid">
          {footballPlayers.map((player) => {
            const isPlayerSelected = selected?.variant === 'football-player' && selected.playerName === player.name
            return <button
              key={player.id}
              type="button"
              className={`football-player-chip ${isPlayerSelected ? 'selected' : ''}`}
              onClick={() => onSelect(createFootballPlayerPrompt(player))}
            >
              <span>{player.name}</span>
              {isPlayerSelected ? <Check /> : <ArrowRight />}
            </button>
          })}
        </div>
      </motion.div>}
      {cardOpen && <motion.div
        className="football-player-panel trading-card-panel"
        initial={reducedMotion ? false : { opacity: 0, y: 16, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: .42, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="football-player-head">
          <span>TRADING CARD</span>
          <button type="button" onClick={() => { setCardOpen(false); onSelect(null) }}>Quay lại</button>
          <strong>{selected?.variant === 'football-card' ? selected.title : 'Tạo card chỉ số cầu thủ'}</strong>
        </div>
        <div className="trading-card-form">
          <label>Player Name<input value={cardName} onChange={(event) => setCardName(event.target.value)} placeholder="Nhập tên trên card" /></label>
          <label>Position<select value={cardPosition} onChange={(event) => setCardPosition(event.target.value)}>{cardPositions.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <label>Nation<select value={cardNation} onChange={(event) => setCardNation(event.target.value)}>{cardNations.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <label>Club<select value={cardClub} onChange={(event) => setCardClub(event.target.value)}>{cardClubs.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <button type="button" className="button primary trading-card-create" disabled={!cardName.trim()} onClick={() => onSelect(createFootballCardPrompt({ playerName: cardName, position: cardPosition, nation: cardNation, club: cardClub }))}>Tạo card <Sparkle /></button>
          <p>Rating, theme, color và các chỉ số PAC/SHO/PAS/DRI/DEF/PHY sẽ được random cao mỗi lần tạo.</p>
        </div>
      </motion.div>}
      {animeOpen && <motion.div
        className="football-player-panel anime-option-panel"
        initial={reducedMotion ? false : { opacity: 0, y: 16, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: .42, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="football-player-head">
          <span>ANIME CROSSOVER</span>
          <button type="button" onClick={() => { setAnimeOpen(false); onSelect(null) }}>Quay lai</button>
          <strong>{selected?.variant === 'anime-crossover' ? selected.optionName : 'Chon nhan vat anime'}</strong>
        </div>
        <div className="football-player-grid anime-option-grid">
          {animeCharacters.map((character) => {
            const isCharacterSelected = selected?.variant === 'anime-crossover' && selected.optionName === character.name
            return <button
              key={character.id}
              type="button"
              className={`football-player-chip ${isCharacterSelected ? 'selected' : ''}`}
              onClick={() => onSelect(createAnimeCrossoverPrompt(character))}
            >
              <span>{character.name}</span>
              {isCharacterSelected ? <Check /> : <ArrowRight />}
            </button>
          })}
        </div>
      </motion.div>}
      {awakeningOpen && <motion.div
        className="football-player-panel anime-option-panel"
        initial={reducedMotion ? false : { opacity: 0, y: 16, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: .42, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="football-player-head">
          <span>MANGA AWAKENING</span>
          <button type="button" onClick={() => { setAwakeningOpen(false); onSelect(null) }}>Quay lai</button>
          <strong>{selected?.variant === 'manga-awakening' ? selected.optionName : 'Chon style thuc tinh'}</strong>
        </div>
        <div className="football-player-grid anime-option-grid">
          {mangaAwakeningStyles.map((style) => {
            const isStyleSelected = selected?.variant === 'manga-awakening' && selected.optionName === style.awakeningTheme
            return <button
              key={style.id}
              type="button"
              className={`football-player-chip ${isStyleSelected ? 'selected' : ''}`}
              onClick={() => onSelect(createMangaAwakeningPrompt(style))}
            >
              <span>{style.awakeningTheme}</span>
              {isStyleSelected ? <Check /> : <ArrowRight />}
            </button>
          })}
        </div>
      </motion.div>}
      <motion.button className="button primary prompt-next" disabled={!selected} onClick={onContinue} animate={selected && !reducedMotion ? { boxShadow: ['0 0 0 rgba(185,242,39,0)', '0 0 34px rgba(185,242,39,.32)', '0 0 0 rgba(185,242,39,0)'] } : undefined} transition={{ duration: 1.8, repeat: Infinity }}>Vào photo booth <Camera /><ArrowRight /></motion.button>
    </div>
  </div>
}

function CameraStage({ prompt, error, onBack, onCapture }: { prompt: PromptTier, error: string, onBack: () => void, onCapture: (image: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [cameraError, setCameraError] = useState('')
  const [ready, setReady] = useState(false)
  const [countdown, setCountdown] = useState<number | null>(null)

  useEffect(() => {
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false })
      .then((stream) => { streamRef.current = stream; if (videoRef.current) { videoRef.current.srcObject = stream; setReady(true) } })
      .catch(() => setCameraError('Không thể truy cập camera. Bạn có thể tải ảnh lên thay thế.'))
    return () => streamRef.current?.getTracks().forEach((track) => track.stop())
  }, [])

  const captureFrame = useCallback(() => {
    const video = videoRef.current
    if (!video || !video.videoWidth) return
    const canvas = document.createElement('canvas'); canvas.width = video.videoWidth; canvas.height = video.videoHeight
    const context = canvas.getContext('2d')
    if (!context) return
    context.translate(canvas.width, 0)
    context.scale(-1, 1)
    context.drawImage(video, 0, 0)
    playSignalTone('capture'); onCapture(canvas.toDataURL('image/jpeg', 0.9))
  }, [onCapture])

  useEffect(() => {
    if (countdown === null) return
    if (countdown === 0) {
      const captureTimer = window.setTimeout(() => { setCountdown(null); captureFrame() }, 180)
      return () => window.clearTimeout(captureTimer)
    }
    playSignalTone('tick')
    const timer = window.setTimeout(() => setCountdown((current) => current === null ? null : current - 1), 720)
    return () => window.clearTimeout(timer)
  }, [countdown, captureFrame])

  const upload = (file?: File) => { if (!file) return; const reader = new FileReader(); reader.onload = () => onCapture(String(reader.result)); reader.readAsDataURL(file) }

  return <div className="camera-layout"><div className="camera-frame"><video ref={videoRef} autoPlay playsInline muted /><div className="biometric-grid" aria-hidden="true" /><div className="face-guide"><span>SUBJECT LOCK</span><i /><b>FACE VECTOR / ACTIVE</b></div>{countdown !== null && <div className="capture-countdown" aria-live="assertive"><motion.span key={countdown} initial={{ scale: 1.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .7, opacity: 0 }}>{countdown || 'LOCK'}</motion.span><i /></div>}<span className="camera-status"><i className={ready ? 'ready' : ''} /> {ready ? 'CAMERA READY' : 'CONNECTING'}</span></div>
    <div className="camera-copy"><button className="back-button" onClick={onBack}><ArrowLeft /> Quay lại</button><span className="kicker">FINAL CAPTURE</span><h2>Nhìn thẳng.<br />Giữ đúng chất bạn.</h2><p>AI sẽ giữ đặc điểm nhận diện và đưa bạn vào thế giới <strong>{prompt.title}</strong>.</p>
      {(cameraError || error) && <div className="inline-error"><Warning /> {cameraError || error}</div>}
      <div className="capture-actions"><button className="shutter" disabled={!ready || countdown !== null} onClick={() => setCountdown(3)} aria-label="Chụp ảnh sau 3 giây"><span /></button><span>{countdown === null ? 'CHỤP ẢNH' : 'ĐANG KHÓA CHỦ THỂ'}</span></div>
      <label className="button secondary upload"><UploadSimple /> Tải ảnh có sẵn<input type="file" accept="image/*" onChange={(e) => upload(e.target.files?.[0])} /></label>
    </div>
  </div>
}

function Generating({ portrait, prompt }: { portrait: string, prompt: PromptTier }) {
  const spinDuration = useReducedMotion() ? 4.8 : 1.25
  return <div className="generating-layout"><div className="processing-image"><img src={portrait} alt="Ảnh đang được xử lý" /><div className="dna-grid" aria-hidden="true">{Array.from({ length: 48 }, (_, index) => <i key={index} style={{ '--cell-delay': `${(index % 8) * .08 + Math.floor(index / 8) * .04}s` } as CSSProperties} />)}</div><div className="processing-orbit" aria-hidden="true"><motion.i animate={{ rotate: 360 }} transition={{ duration: spinDuration, repeat: Infinity, ease: 'linear' }} /><motion.b animate={{ rotate: -360 }} transition={{ duration: spinDuration * 1.7, repeat: Infinity, ease: 'linear' }} /><span>PROCESSING</span></div><div className="processing-scan" /></div><div className="generating-copy"><Sparkle weight="fill" /><span className="kicker">ANALYZING SUBJECT</span><h2>Đang giải mã<br />DNA hình ảnh.</h2><div className="analysis-meter"><span><i /></span><code>RECONSTRUCTING / {prompt.title.toUpperCase()}</code></div><div className="process-list"><span className="done"><Check /> Đã nhận diện chân dung</span><span className="active"><i /> Đang dựng thế giới ánh sáng</span><span><i /> Hoàn thiện chi tiết</span></div><p>Quá trình này có thể mất vài giây.</p></div></div>
}

function Result({ image, prompt, demo, onReset }: { image: string, prompt: PromptTier, demo: boolean, onReset: () => void }) {
  const canQrDownload = /^https?:\/\//.test(image)
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=12&data=${encodeURIComponent(image)}`

  return <div className="result-layout"><div className="result-image"><img src={image} alt={`Kết quả ${prompt.title}`} />{demo && <span className="demo-badge">DEMO MODE · ẢNH GỐC</span>}</div><div className="result-copy"><span className="kicker">SIGNAL COMPLETE</span><h2>Bạn là<br /><em>{prompt.title}.</em></h2><p>{demo ? 'API key chưa được cấu hình nên hệ thống đang hiển thị ảnh chụp làm kết quả mẫu.' : 'Quét mã QR để tải tác phẩm về điện thoại.'}</p>
    <div className="result-qr-card">
      <div className="result-qr-frame">{canQrDownload ? <img src={qrUrl} alt="QR tải ảnh kết quả" /> : <QrCode />}</div>
      <div><strong>SCAN TO DOWNLOAD</strong><span>{canQrDownload ? 'Mở camera điện thoại và quét mã để mở ảnh, sau đó lưu về máy.' : 'Ảnh demo đang là data URL nội bộ nên chưa thể tạo QR tải từ thiết bị khác.'}</span></div>
    </div>
    <button className="text-button" onClick={onReset}>Bắt đầu lượt mới</button>
  </div></div>
}

export default App
