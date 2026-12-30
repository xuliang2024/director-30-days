import { rec, firstRecord, go, nav, gates } from '../training/runtime'
import script from '../training/voice.json'

// One audio element is reused across route changes to keep user activation on mobile.
const player = new Audio()
player.id = 'teacherAudio'
player.preload = 'none'
document.body.append(player)
const pref = 'nextscene.voice.auto.v1'
const initialAuto = () => {
  try {
    return localStorage.getItem(pref) === 'yes'
  } catch {
    return false
  }
}
let state = { auto: initialAuto(), status: 'idle', queue: [], line: '', label: '听任务', message: '' }
let generation = 0
const listeners = new Set()
function update(patch) {
  state = { ...state, ...patch }
  for (const f of listeners) f()
}
export const subscribe = (f) => {
  listeners.add(f)
  return () => listeners.delete(f)
}
export const snapshot = () => state

function docs() {
  const day = document.querySelector('#day1')?.contentDocument
  return [day?.querySelector('#activity')?.contentDocument, day, document].filter(Boolean)
}
const visible = (el) => el && !el.disabled && el.getClientRects().length && !el.closest('[hidden]')
export function noteFields() {
  return docs()
    .flatMap((doc) => [
      ...doc.querySelectorAll('textarea[data-text],textarea#caption,textarea[data-cap-field]'),
    ])
    .filter((el) => visible(el) && !el.readOnly)
    .map((el) => {
      const label = el.closest('label')?.cloneNode(true)
      label?.querySelector('textarea')?.remove()
      return { el, name: label?.textContent.trim() || el.placeholder || '课堂笔记' }
    })
}
function find(selector) {
  for (const doc of docs()) {
    const el = [...doc.querySelectorAll(selector)].find(visible)
    if (el) return el
  }
}
function tap(selector) {
  const el = find(selector)
  if (el) {
    el.click()
    return true
  }
  return false
}
export function pauseMedia() {
  for (const doc of docs()) {
    const button = doc.getElementById('play')
    if (visible(button) && /暂停|Ⅱ|⏸/.test(button.textContent)) button.click()
    for (const v of doc.querySelectorAll('video,audio')) if (v !== player && !v.paused) v.pause()
  }
}
export function silence() {
  generation++
  player.onended = null
  player.onerror = null
  player.pause()
  update({ status: 'idle', line: '', message: '' })
}
function playLine(index, id) {
  if (id !== generation) return
  const key = state.queue[index]
  if (!key) {
    update({ status: 'finished', line: '' })
    return
  }
  update({ line: script[key], status: 'loading', message: '' })
  const fail = (e) => {
    if (id !== generation || e?.name === 'AbortError') return
    update({
      status: 'idle',
      line: '',
      message:
        e?.name === 'NotAllowedError' ? '轻点听讲按钮，开启本次语音。' : '暂时没能播放，请点听讲按钮重试。',
    })
  }
  player.onerror = fail
  player.onended = () => playLine(index + 1, id)
  player.src = 'voice/' + key + '.mp3'
  player
    .play()
    .then(() => {
      if (id === generation && !player.paused) update({ status: 'playing' })
    })
    .catch(fail)
}
export function replay() {
  if (!state.queue.length) return
  silence()
  pauseMedia()
  playLine(0, generation)
}
export function togglePlay() {
  if (state.status === 'playing' || state.status === 'loading') {
    player.pause()
    update({ status: 'paused' })
  } else if (state.status === 'paused') {
    const id = generation
    pauseMedia()
    player
      .play()
      .then(() => {
        if (id === generation) update({ status: 'playing' })
      })
      .catch(() => {
        if (id === generation) replay()
      })
  } else replay()
}
export function toggleAuto() {
  const auto = !state.auto
  try {
    localStorage.setItem(pref, auto ? 'yes' : 'no')
  } catch {}
  update({ auto })
  if (!auto) silence()
  else if (state.status !== 'playing' && state.status !== 'loading') replay()
}
function cue(label, ...queue) {
  // Reuse recorded instructions only when they still fit this exercise.
  const lines = queue
    .map((key) =>
      ['q11-1', 'q23-2', 'q30-0'].includes(key) ? 'readGoal' : key === 'why29' ? 'feedback' : key,
    )
    .filter((key) => key && script[key])
  if (!lines.length) return
  silence()
  update({ queue: lines, label })
  if (state.auto && !document.hidden && !document.querySelector('dialog[open]')) replay()
}
export function toggleWelcome() {
  silence()
  update({ queue: ['welcome'], label: '听开场' })
  toggleAuto()
}
function oneCue() {
  const s = firstRecord()?.sub?.pilot?.save?.stage
  return s === 'compare' ? 'compare' : s === 'A' ? 'two' : 'one'
}
export function task(d, p) {
  if (d === 1) {
    const film = find('[data-a="transfer"].on')?.dataset.v === '1' ? 'door' : 'cake'
    const keys = [oneCue(), 'd1film', 'framer', 'live', film, 'studio', 'cup', 'review']
    cue([0, 1, 4].includes(p) ? '听题目' : '听任务', keys[p])
    return
  }
  switch (p) {
    case 0:
      cue('听题目', 'ask' + d, 'blind')
      break
    case 1:
      cue('听题目', 'ask' + d, d === 23 ? 'sound' : 'compare3')
      break
    case 2:
      cue(
        '听实验',
        d === 23 ? 'sound' : rec(d).slots.every(Boolean) ? 'twoFrames' : 'lab',
        d === 4 ? 'axis' : rec(d).slots.every(Boolean) ? 'why' + d : null,
      )
      break
    case 3:
      cue('听玩法', 'puzzle')
      break
    case 4:
      cue('听题目', 'q' + d + '-' + rec(d).qi)
      break
    case 5:
      cue('听剪法', rec(d).saved.every(Boolean) ? 'both' : rec(d).saved.some(Boolean) ? 'edit2' : 'edit')
      break
    case 6:
      cue('听实作', 'make' + d, d < 24 ? 'book' : null)
      break
    case 7:
      cue('听复盘', 'feedback', d === 30 ? 'final' : null)
      break
  }
}

// Listen inside the first-day games too. No forms, filenames or responses leave the page.
export function connect(d, p) {
  const controller = new AbortController(),
    bound = new WeakSet()
  const { signal } = controller
  let timer
  function later(fn) {
    clearTimeout(timer)
    timer = setTimeout(() => {
      if (!signal.aborted) fn()
    }, 0)
  }
  function mute() {
    clearTimeout(timer)
    silence()
  }
  function firstAfter(t, doc) {
    const a = t.dataset.a
    if (a === 'transfer') cue('听题目', +t.dataset.v ? 'door' : 'cake')
    if (a === 'question') cue('听题目', 'firstq' + t.dataset.v)
    if (a === 'pick') {
      const result = doc.querySelector('#quiz .callout')?.textContent
      if (result) cue('听反馈', result.includes('目标吻合') ? 'right' : 'wrong')
    }
    if (p !== 0) return
    if (t.matches('#again,#next,#confirm')) {
      const second = doc.getElementById('step')?.textContent.includes('第二遍')
      cue('听题目', visible(doc.getElementById('watch')) ? 'compare' : second ? 'two' : 'one')
    }
    if (t.matches('#none,.watch-secondary')) {
      const second = doc.getElementById('step')?.textContent.includes('第二遍')
      cue('听问题', visible(doc.getElementById('none')) ? 'no' : second ? 'aq' : 'bq')
    }
  }
  function after(t, doc) {
    if (d === 1) return firstAfter(t, doc)
    const r = rec(d)
    if (
      p === 0 &&
      (t.id === 'none' ||
        (t.id === 'mark' && r.seen && !doc.getElementById('play')?.textContent.includes('暂停')))
    )
      cue('听讲解', 'why' + d)
    if (t.matches('[data-q]')) task(d, 4)
    if (t.matches('[data-opt]')) {
      const right = !doc.querySelector('#quizChoices .info.gold')
      cue('听反馈', right ? 'right' : 'wrong', 'why' + d)
    }
    if (p === 2 && t.matches('[data-snap],#capture') && d !== 23) {
      if (r.slots.every(Boolean)) cue('听讲解', 'twoFrames', 'why' + d)
      else if (r.slots[0]) cue('听下一步', 'firstFrame')
    }
    if (p === 3 && t.matches('[data-piece]') && r.seq.length === 4)
      cue('听反馈', r.seq.join('') === '0123' ? 'order' : 'retry')
    if (p === 5 && t.id === 'keep') cue('听下一步', r.saved.every(Boolean) ? 'both' : 'edit2')
    if (t.matches('[data-tick="review"],[data-tick="shot"]') && gates(d)[p])
      cue('听小结', p === 7 ? 'finish' : 'end')
    if (p === 7 && t.matches('#guest,#self')) cue('听复盘', t.id === 'guest' ? 'feedback' : 'self')
  }
  function attach(doc) {
    if (!doc || bound.has(doc)) return
    bound.add(doc)
    doc.addEventListener(
      'play',
      (e) => {
        if (e.target !== player) mute()
      },
      { capture: true, signal },
    )
    doc.addEventListener(
      'ended',
      (e) => {
        if (e.target === player || e.target.tagName !== 'VIDEO') return
        if (d === 1 && p === 1 && e.target.id === 'screen') {
          const i = doc.querySelector('[data-a="question"].on')?.dataset.v ?? 0
          cue('听题目', 'firstq' + i)
        }
        if (d === 1 && p === 0)
          later(() =>
            cue('听问题', visible(doc.getElementById('none')) ? 'no' : e.target.id === 'filmA' ? 'aq' : 'bq'),
          )
        if (d !== 1 && p === 1) cue('听讲解', 'why' + d)
      },
      { capture: true, signal },
    )
    doc.addEventListener(
      'click',
      (e) => {
        const t = e.target.closest('button,input[data-tick]')
        if (!t || t.closest('.voice-strip,.voice-dialog')) return
        if (
          t.matches(
            '.watch-start,.watch-secondary,#play,#closed,#replay,#audition,#comparePlay,[data-time],[data-a=seek],[data-k=top],#axPlay,#recut,#boardPlay,#sequence,#boards,#playAll,#playNow,[data-screen-cut]',
          ) ||
          (d === 23 && t.matches('[data-cam],#capture'))
        )
          mute()
        if (
          t.matches(
            '[data-tick="review"],[data-tick="shot"],[data-q],[data-opt],[data-piece],[data-snap],#capture,#keep,#guest,#self,[data-a],#again,#next,#confirm,#none,.watch-secondary',
          )
        )
          later(() => after(t, doc))
      },
      { capture: true, signal },
    )
    doc.addEventListener(
      'keydown',
      (e) => {
        if (e.key === ' ' && !e.target.matches('textarea,input,button,select')) mute()
      },
      { capture: true, signal },
    )
    doc.addEventListener(
      'load',
      (e) => {
        if (e.target.tagName === 'IFRAME') scan()
      },
      { capture: true, signal },
    )
  }
  function scan() {
    for (const doc of docs()) attach(doc)
  }
  scan()
  if (p === 0 && d !== 1) {
    document.addEventListener(
      'studio:watched',
      () => {
        if (rec(d).mark != null) cue('听讲解', 'why' + d)
      },
      { signal },
    )
  }
  if (p === 4 && d !== 1) {
    const ob = new MutationObserver((records) => {
      for (const x of records)
        if (x.target.id === 'quizChoices' && !x.target.hidden && rec(d).quiz[rec(d).qi] == null)
          cue('听提示', 'choose')
    })
    ob.observe(document.getElementById('stage'), {
      subtree: true,
      attributes: true,
      attributeFilter: ['hidden'],
    })
    signal.addEventListener('abort', () => ob.disconnect())
  }
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) mute()
    },
    { signal },
  )
  window.addEventListener('pagehide', mute, { signal })
  task(d, p)
  return () => {
    controller.abort()
    mute()
  }
}

export function voiceAction(text, day, part) {
  const s = text.replace(/[。，！？、, .!?]/g, '').toLowerCase()
  if (/^(重听题目|听题目|听任务|再问一遍)$/.test(s)) {
    task(day, part)
    if (state.status === 'idle') replay()
    return true
  }
  if (/^(重听|再听一次|再听一遍)$/.test(s)) {
    replay()
    return true
  }
  if (/^(上|下)一?节$/.test(s)) {
    const n = (day - 1) * 8 + part + (s[0] === '上' ? -1 : 1)
    if (n >= 0 && n < 240) {
      go(Math.floor(n / 8) + 1, n % 8)
      return true
    }
    return false
  }
  if (s === '回到大纲' || s === '课程大纲') {
    nav('#home')
    return true
  }
  if (/^(暂停|停一下|停止)$/.test(s)) {
    silence()
    pauseMedia()
    return true
  }
  if (/^(开始|播放|开始播放|继续|继续播放|看第一遍|看第二遍)$/.test(s)) {
    if (tap('.watch-start')) return true
    const v = find('video[controls]')
    if (v) {
      v.play().catch(() => update({ message: '请点视频上的播放键继续。' }))
      return true
    }
    return tap('#play')
  }
  if (/^(记下|标记|记下这一刻|想提醒她了|提醒她)$/.test(s)) return tap('#mark,[data-a=mark]')
  const answer = s.match(/^(?:选|选择)?第?([abc一二三123])(?:个|项)?$/)
  if (answer) {
    const i = 'abc一二三123'.indexOf(answer[1]) % 3
    return tap('[data-opt="' + i + '"],[data-choice="' + i + '"],[data-a=pick][data-v="' + i + '"]')
  }
  return false
}
