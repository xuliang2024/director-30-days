import React, { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Mic, Pause, Volume2, RotateCcw, Play, Square, Ellipsis, AudioLines } from 'lucide-react'
import { Modal } from './common'
import {
  noteFields,
  pauseMedia,
  connect,
  snapshot,
  subscribe,
  replay,
  toggleAuto,
  togglePlay,
  silence,
  voiceAction,
} from './lessonVoice'
import './coach.css'

function Commands({ day, part, close }) {
  const API = window.SpeechRecognition || window.webkitSpeechRecognition
  const listener = useRef(null)
  const [feedback, setFeedback] = useState('')
  const [listening, setListening] = useState(false)
  const [fields] = useState(noteFields)
  const [writing, setWriting] = useState(false)
  const [draft, setDraft] = useState('')
  const [selected, setSelected] = useState(0)
  const field = fields[selected]?.el
  function applyDraft() {
    if (!field?.isConnected || field.disabled || field.readOnly) {
      setFeedback('练习已经切换，请重新打开口述。')
      return
    }
    const next = field.value + (field.value ? '\n' : '') + draft.trim()
    if (field.maxLength >= 0 && next.length > field.maxLength) {
      setFeedback('超出这个输入框的字数限制，请稍微缩短再添加。')
      return
    }
    field.value = next
    field.dispatchEvent(new field.ownerDocument.defaultView.Event('input', { bubbles: true }))
    close()
    requestAnimationFrame(() => field.scrollIntoView({ block: 'center' }))
  }
  useEffect(() => {
    const onHidden = () => {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', onHidden)
    return () => document.removeEventListener('visibilitychange', onHidden)
  }, [])
  function stop() {
    const r = listener.current
    listener.current = null
    r?.abort()
    setListening(false)
  }
  useEffect(
    () => () => {
      const r = listener.current
      listener.current = null
      r?.abort()
    },
    [],
  )
  function start() {
    if (!API || listener.current) return
    pauseMedia()
    let r
    try {
      r = new API()
    } catch {
      setFeedback('语音识别不可用，请用页面按钮或键盘。')
      return
    }
    listener.current = r
    r.lang = 'zh-CN'
    r.continuous = false
    r.interimResults = false
    r.maxAlternatives = 1
    setListening(true)
    setFeedback(writing ? '请说出你的观察…' : '请说一句口令…')
    r.onresult = (e) => {
      if (listener.current !== r) return
      const text = e.results[0][0].transcript.trim()
      stop()
      if (writing) {
        setDraft((prev) => (prev ? prev + '\n' : '') + text)
        setFeedback('请核对文字。确认后才会添加到练习。')
      } else if (voiceAction(text, day, part)) close()
      else setFeedback('听到「' + text + '」，此处暂时不能执行。可以重新说一句或使用页面按钮。')
    }
    r.onerror = (e) => {
      if (listener.current !== r) return
      setFeedback(
        e.error === 'not-allowed' || e.error === 'service-not-allowed'
          ? '浏览器未允许使用麦克风。可以继续点按钮听课。'
          : '没听清或语音识别暂不可用。请再试一次，或点页面按钮操作。',
      )
    }
    r.onend = () => {
      if (listener.current === r) {
        listener.current = null
        setListening(false)
        setFeedback((s) => (s.endsWith('…') ? '没有听清，请再试一次。' : s))
      }
    }
    try {
      r.start()
    } catch {
      stop()
      setFeedback('暂时无法识别语音，请用页面按钮。')
    }
  }
  return (
    <Modal name="语音口令" close={close} kind="voice-dialog">
      <h2>{writing ? '说出你的观察' : '语音口令'}</h2>
      {API && fields.length > 0 && (
        <div className="voice-modes">
          {['说口令', '口述笔记'].map((name, i) => (
            <button
              key={name}
              disabled={listening}
              aria-pressed={writing === Boolean(i)}
              onClick={() => {
                setWriting(Boolean(i))
                setFeedback('')
              }}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      {writing ? (
        <div className="voice-notes">
          <label>
            添加到本节练习
            <select disabled={listening} value={selected} onChange={(e) => setSelected(+e.target.value)}>
              {fields.map(({ name }, i) => (
                <option key={i} value={i}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            口述草稿
            <textarea
              rows="3"
              disabled={listening}
              placeholder="一次说一句。可以修改，确认后追加到原文。"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          </label>
          {draft.trim() && (
            <button className="primary append-note" disabled={listening} onClick={applyDraft}>
              确认追加到练习
            </button>
          )}
        </div>
      ) : (
        <>
          <p>每次说一句。要精确记下某一帧，点画面里的标记按钮更快。</p>
          <ul>
            <li>听课　重听题目、重听、播放、暂停</li>
            <li>练习　记下这一刻、选 A、选 B、选 C</li>
            <li>切换　上一节、下一节、回到大纲</li>
          </ul>
          <details>
            <summary>听口令示范</summary>
            <audio
              controls
              preload="none"
              src="voice/listen.mp3"
              onPlay={(e) => {
                if (listening) {
                  e.currentTarget.pause()
                  return
                }
                for (const v of document.querySelectorAll('video')) v.pause()
              }}
            />
          </details>
        </>
      )}
      {API ? (
        <>
          <p>
            点下方按钮才会申请使用麦克风。浏览器可能将语音发给识别服务。网页不保存录音或口令。
            {writing && '确认的文字会保存在本机学习记录里。'}
          </p>
          <button
            className={writing && draft.trim() && !listening ? 'more-note' : 'primary'}
            onClick={listening ? stop : start}
          >
            {listening ? <Square size={16} /> : <Mic size={17} />}
            {listening
              ? '停止收听'
              : writing
                ? draft.trim()
                  ? '再说一句'
                  : '按一下，说笔记'
                : '按一下，说口令'}
          </button>
          <p role="status">{listening ? feedback : feedback.endsWith('…') ? '已停止收听。' : feedback}</p>
        </>
      ) : (
        <p role="status">当前浏览器不支持语音识别。仍可点听讲按钮播放豆包讲解，或用页面按钮操作。</p>
      )}
      <small>豆包 Seed Audio 1.5 预录讲解。口令和口述由浏览器识别。</small>
    </Modal>
  )
}

export default function VoiceCoach({ day, part, children }) {
  const { status, auto, label, line, message } = useSyncExternalStore(subscribe, snapshot)
  const [tools, setTools] = useState(false)
  const [mic, setMic] = useState(false)
  useLayoutEffect(() => connect(day, part), [day, part])
  const active = status === 'playing' || status === 'loading'
  const paused = status === 'paused'
  const finished = status === 'finished'
  const Icon = active ? Pause : paused ? Play : finished ? RotateCcw : Volume2
  const action = active ? '暂停讲解' : paused ? '继续讲解' : finished ? '重听讲解' : label
  return (
    <>
      <div className="voice-strip">
        <button className="plain voice-go" onClick={togglePlay} aria-label={action} title={action}>
          <Icon size={17} />
          <span>{active ? '暂停' : paused ? '继续听' : finished ? '重听' : label}</span>
        </button>
        <button
          className="plain lesson-tools"
          aria-label="课堂工具"
          aria-haspopup="dialog"
          aria-expanded={tools}
          title="课堂工具"
          onClick={() => setTools(true)}
        >
          <Ellipsis size={20} />
        </button>
        {message && (
          <p className="voice-message" role="status">
            {message}
          </p>
        )}
        {tools && (
          <Modal name="课堂工具" kind="lesson-menu" close={() => setTools(false)}>
            <h2>课堂工具</h2>
            <div
              className="lesson-actions"
              onClick={(e) => {
                if (e.target.closest('button')) setTools(false)
              }}
            >
              {line && <p className="spoken">{line}</p>}
              {(paused || active) && (
                <button className="voice-restart" onClick={replay}>
                  <RotateCcw size={16} />
                  从头重听
                </button>
              )}
              <button
                className="voice-auto"
                role="switch"
                aria-checked={auto}
                title="进入练习和收到反馈时自动朗读"
                onClick={toggleAuto}
              >
                <AudioLines size={16} />
                自动讲解
                <i />
              </button>
              <button
                className="voice-mic"
                onClick={() => {
                  silence()
                  pauseMedia()
                  setMic(true)
                }}
                aria-label="语音口令与口述笔记"
              >
                <Mic size={16} />
                说话与口述笔记
              </button>
              {children}
            </div>
          </Modal>
        )}
      </div>
      {mic && <Commands key={day + '-' + part} day={day} part={part} close={() => setMic(false)} />}
    </>
  )
}
