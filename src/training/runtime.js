import guide from './guide.json'
import { results, migrateQuiz, stageEvidence, craft } from './assessment'
import curriculum from './curriculum.json'
import { S } from './scenes'
import { audioTake } from './foley'
import { experiment, pointTo } from './focus'
const { standards, sources, month, coaching } = curriculum
const $ = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)],
  esc = (s) =>
    String(s ?? '').replace(
      /[<>&"']/g,
      (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' })[c],
    ),
  pad = (n) => String(n).padStart(2, '0'),
  tc = (t) => pad(Math.floor(t / 60)) + ':' + pad(Math.floor(t % 60)),
  sec = (f) => (f / 24).toFixed(2) + ' 秒',
  array = (n) => Array.from({ length: n }, (_, i) => i),
  cap = (a, l, h) => Math.min(h, Math.max(l, a)),
  clone = (o) => JSON.parse(JSON.stringify(o))
const dayKey = 'nextscene.life.v1',
  K = 'nextscene.month.v3',
  firstLabel = [
    '出门之前',
    '看懂差别',
    '电梯取景',
    '现场切镜',
    '换你判断',
    '重剪出门',
    '三镜实拍',
    '试映复盘',
  ],
  labels = ['先凭直觉', '三版拆解', '镜头实验', '重排动作', '看片选择', '两版剪辑', '片场实作', '试映复盘']
const phases = [
  [1, 9, '拍清一件事', '视线、空间和剪辑'],
  [10, 15, '人物怎么演', '从动作读出情绪'],
  [16, 23, '让故事成立', '主线、视点、光与声'],
  [24, 30, '我的毕业短片', '从选题到个人首映'],
]
const phasesOf = (d) => phases.findIndex(([a, b]) => a <= d && d <= b)
const minutes = [
  [15, 35, 30, 25, 20, 55, 105, 75],
  [15, 45, 35, 30, 25, 65, 115, 90],
  [20, 50, 40, 35, 30, 75, 125, 105],
]
const firstTime = [20, 50, 60, 60, 45, 85, 70, 30],
  DAYS = array(30).map((i) => i + 1)
const B = (cmd, txt, n = '', cl = '') =>
  `<button data-cmd="${cmd}" data-n="${esc(n)}" class="${cl}">${txt}</button>`
const can = (id, w = 960, cl = '') =>
  `<canvas id="${id}" width="${w}" height="${(w * 9) / 16}" class="${cl}"></canvas>`
const note = (key, name, hint = '', lines = 2) =>
  `<label class=field>${name}<textarea rows="${lines}" data-text="${key}" placeholder="${esc(hint)}">${esc(R.txt[key])}</textarea></label>`
function download(data, name, type = 'application/octet-stream') {
  const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type })),
    l = document.createElement('a')
  l.download = name
  l.href = u
  document.body.append(l)
  l.click()
  l.remove()
  setTimeout(() => URL.revokeObjectURL(u), 45000)
}
let msgTimer
function notify(s) {
  clearTimeout(msgTimer)
  $('toast').textContent = s
  msgTimer = setTimeout(() => ($('toast').textContent = ''), 3400)
}
function popup(title, body) {
  let p = $('pop')
  p.innerHTML = `<div class=bar><h2>${title}</h2>${B('close', '关闭 ×', '', 's')}</div><div class=mt>${body}</div>`
  if (!p.open) p.showModal()
  p.scrollTop = 0
}
function read(k) {
  try {
    return JSON.parse(localStorage.getItem(k))
  } catch {
    return null
  }
}
function fresh() {
  return {
    part: 0,
    txt: {},
    seen: false,
    mark: null,
    watch: 0,
    slots: [null, null],
    seq: [],
    quiz: [null, null, null],
    qi: 0,
    cuts: [[[0, 0]], [[0, 0]]],
    saved: [null, null],
    goal: 0,
    sheets: [],
    marks: [],
    spent: 0,
    checks: {},
    board: [],
    touched: false,
  }
}
let data = read(K) || { days: {}, last: 1, hours: 7 },
  d = 1,
  part = 0,
  mode = 'home',
  R,
  lesson,
  plan,
  clockOn = false,
  from = 0,
  run = 0,
  memoryURL = {},
  stopper = null,
  hot = null,
  oneBad = false,
  largeBad = false
// Persist historical choices before the first render and immediately after a backup import.
function upgradeDays() {
  for (const day of Object.keys(data.days)) rec(Number(day))
}
upgradeDays()
function rec(i) {
  let z = data.days[i] || (data.days[i] = fresh())
  migrateQuiz(z)
  if (!z.splitEvidence) {
    if (z.guest && z.txt.heard && !z.txt.viewer) {
      z.txt.viewer = z.txt.heard
      delete z.txt.heard
    }
    z.splitEvidence = true
  }
  return z
}
const firstMasks = (z) => {
  let t = z?.texts || {},
    g = z?.sub || {},
    f = (k) => t[k]?.trim()
  return [
    g.pilot?.done === 5,
    results(1, z).clear && f('notice') && f('order') && z?.watched?.main,
    g.framer?.done === 10 && f('loss'),
    g.live?.save?.saved?.filter(Boolean).length === 6 && f('cuts'),
    z?.marks?.cake != null && z?.marks?.door != null && f('cat') && f('door'),
    g.studio?.done === 2 && f('two'),
    z?.poster?.filter(Boolean).length === 3 && z?.otherMiddle?.photo && f('intent') && z?.rehearsed,
    f('bet') && (f('quote') || f('guestQuote')) && f('fix') && f('after') && f('transfer'),
  ].map(Boolean)
}
function gates(i) {
  if (i === 1) return firstMasks(read(dayKey))
  let z = rec(i),
    ok = (k) => !!z.txt[k]?.trim()
  return [
    z.mark != null && z.seen,
    !!z.watched,
    z.slots.every(Boolean) && ok('diff'),
    z.seq.join('') === '0123',
    results(i, z).clear && ok('whyCut'),
    z.saved.every(Boolean) && ok('edit'),
    z.board.filter((h) => h.caption.trim() || h.pic).length >= 3 &&
      z.checks.shot &&
      ok('take') &&
      ok('transfer'),
    ok('expect') &&
      (ok('heard') || ok('viewer')) &&
      ok('fix') &&
      ok('change') &&
      !!z.checks.review &&
      stageEvidence(i, z).every((r) => r[0]) &&
      (i !== 30 || !missingProduction()),
  ].map(Boolean)
}
const count = (i) => gates(i).filter(Boolean).length
const touched = (i) =>
  i === 1
    ? !!read(dayKey) && !!(count(i) || read(dayKey).sub?.pilot?.done || read(dayKey).part)
    : rec(i).touched
function resumePart(i) {
  let g = gates(i),
    p = i === 1 ? read(dayKey)?.part || 0 : rec(i).part
  return g[p] && !g.every(Boolean)
    ? g.findIndex((v, j) => !v && j > p) >= 0
      ? g.findIndex((v, j) => !v && j > p)
      : g.indexOf(false)
    : p
}
function resumeDay() {
  let i = data.last || 1
  return count(i) < 8 ? i : DAYS.find((x) => x > i && count(x) < 8) || DAYS.find((x) => count(x) < 8) || i
}
function minutesSpent(i) {
  return Math.floor((i === 1 ? read(dayKey)?.spent || 0 : rec(i).spent) / 60)
}
function disk() {
  update()
}
function save() {
  try {
    localStorage.setItem(K, JSON.stringify(data))
    oneBad = false
  } catch {
    if (!oneBad) notify('浏览器无法保存进度，请在离开前备份。')
    oneBad = true
  }
  disk()
}
let db = null,
  pictures = {},
  writes = Promise.resolve()
async function initPictures() {
  try {
    await new Promise((resolve, reject) => {
      let q = indexedDB.open('nextscene.pictures.v1', 1)
      q.onupgradeneeded = () => q.result.createObjectStore('set')
      q.onerror = reject
      q.onsuccess = () => {
        db = q.result
        let t = db.transaction('set').objectStore('set').get('images')
        t.onsuccess = () => {
          pictures = t.result || {}
          resolve()
        }
        t.onerror = reject
      }
    })
  } catch {
    largeBad = true
    disk()
  }
}
function putPictures() {
  writes = writes
    .then(
      () =>
        new Promise((resolve, reject) => {
          if (!db) return reject()
          let tr = db.transaction('set', 'readwrite')
          tr.oncomplete = resolve
          tr.onabort = tr.onerror = reject
          tr.objectStore('set').put(pictures, 'images')
        }),
    )
    .catch(() => {
      largeBad = true
      disk()
      notify('图片暂存在当前页，关闭前请备份。')
    })
  return writes
}
function meter() {
  if (clockOn && mode === 'day' && d !== 1) {
    const now = Date.now()
    R.spent += Math.max(0, now - from) / 1000
    from = now
  }
}
setInterval(() => {
  if (clockOn) {
    meter()
    if (++run % 12 === 0) save()
    else update()
  }
}, 1000)
window.addEventListener('pagehide', () => {
  meter()
  save()
})
function paint(cv, day, time, v, crop = null, editor = false) {
  if (!cv) return
  let g = cv.getContext('2d', { alpha: false })
  g.save()
  g.setTransform(cv.width / 960, 0, 0, cv.height / 540, 0, 0)
  g.fillStyle = '#f6e6c7'
  g.fillRect(0, 0, 960, 540)
  g.beginPath()
  if (crop) {
    g.translate(480, 270)
    g.scale(crop.z, crop.z)
    g.translate(-crop.x, -crop.y)
  }
  ;(editor && S[day].editDraw ? S[day].editDraw : S[day].draw).call(S[day], g, cap(time, 0, 7.999), v)
  g.restore()
}
function timesFor(i) {
  return i === 1
    ? [[20, 45, 50, 50, 35, 75, 55, 30], firstTime, [20, 55, 65, 65, 50, 95, 85, 45]][data.hours - 6]
    : minutes[data.hours - 6]
}

export function exerciseInfo(i, p) {
  const lesson = S[i],
    plan = month[i - 1]
  const heads = [
    lesson.ask,
    plan[0],
    i === 23 ? '同一画面，脚步什么时候进？' : '同一秒，换个拍法',
    '这四个动作，怎么接起来？',
    i === 23 ? '换一个目的，脚步怎么放？' : '换一个目标，你会拍哪里？',
    '剪两版「' + lesson.scene + '」',
    '开拍你的生活短片',
    '看看别人在哪一秒读懂了',
  ]
  const helps = [
    '第一遍先别听解释。看到你觉得关键的那一下，就点「记下这一刻」。',
    plan[2],
    plan[3],
    '按第二版的先后点选画面。先凭动作判断，排好再看导演提示。',
    '每题给定一个导演意图。看完整段再选。换一个意图，合适的处理也会变。',
    '用同一组素材达成两个意图。点小窗或按数字键 1、2、3 切换，听完再改一刀。',
    plan[4],
    plan[5],
  ]
  return [heads[p], helps[p]]
}
const atFrame = (ed, f) => ed.findLast((pair) => pair[0] <= f)?.[1] ?? 0
let ac = null
function pauseAll() {
  if (stopper) stopper()
  all('video').forEach((v) => v.pause())
}
function player(view, track, opts = {}) {
  let frame = opts.f || 0,
    rate = 1,
    playing = false,
    mute = false,
    raf = 0,
    voice = null,
    ts = 0,
    first = 0
  function soundStop() {
    if (voice) {
      try {
        voice.stop()
      } catch {}
      voice = null
    }
  }
  function sound() {
    soundStop()
    if (mute || !playing) return
    try {
      ac = ac || new AudioContext()
      if (ac.state === 'suspended') ac.resume()
      voice = ac.createBufferSource()
      voice.buffer = audioTake(d, track(), opts.shift?.() || 0)
      voice.playbackRate.value = rate
      voice.connect(ac.destination)
      voice.start(0, frame / 24)
    } catch {
      notify('此浏览器无法播放动作声。请用桌面 Chrome。')
    }
  }
  function update() {
    if (!$('scrub')) return
    $('scrub').value = frame
    $('position').textContent = sec(frame) + '　/　8 s'
    view(frame, playing)
  }
  function stop() {
    cancelAnimationFrame(raf)
    playing = false
    soundStop()
    if ($('play')) $('play').textContent = '▶ 播放'
  }
  function tick(now) {
    if (!playing) return
    const n = first + Math.floor((now - ts) * 0.024 * rate)
    if (n >= 192) {
      stop()
      frame = 191
      update()
      opts.end?.()
      return
    }
    if (n !== frame && n >= 0) {
      frame = n
      update()
    }
    raf = requestAnimationFrame(tick)
  }
  function play() {
    if (playing) {
      stop()
      update()
      return
    }
    if (frame >= 191) frame = 0
    playing = true
    first = frame
    $('play').textContent = 'Ⅱ 暂停'
    sound()
    ts = performance.now()
    update()
    raf = requestAnimationFrame(tick)
  }
  function seek(n) {
    stop()
    frame = cap(Math.round(n), 0, 191)
    update()
  }
  function set(id, fn) {
    if ($(id)) $(id).onclick = fn
  }
  $('scrub').oninput = (e) => seek(+e.target.value)
  set('play', play)
  set('replay', () => {
    seek(0)
    play()
  })
  set('prevF', () => seek(frame - 1))
  set('nextF', () => seek(frame + 1))
  set('rate', () => {
    let was = playing
    stop()
    rate = rate === 1 ? 0.5 : 1
    $('rate').textContent = rate + '×'
    if (was) play()
  })
  set('mute', () => {
    mute = !mute
    $('mute').textContent = mute ? '开声音' : '静音'
    sound()
  })
  stopper = stop
  return {
    play,
    stop,
    seek,
    get f() {
      return frame
    },
    refresh: update,
    sound,
    live: () => playing,
  }
}
function controls(simple = false) {
  return `<div class=control><button class=primary id=play>▶ 播放</button><input id=scrub aria-label="逐帧定位" type=range min=0 max=191 step=1 value=0><output id=position></output></div><div class=control><button class=s id=replay>从头看</button>${simple ? '' : '<button class=s id=prevF>−1 帧</button><button class=s id=nextF>＋1 帧</button>'}<button class=s id=rate>1×</button><button class=s id=mute>静音</button></div>`
}
// Present the intention before drawing the first frame or offering answers.
function watchClip({ label, question, hint, player, review, action, alternative, onReveal }) {
  const stage = $('stage'),
    view = stage.firstElementChild
  const task = document.createElement('watch-card')
  stage.prepend(task)
  function reveal(play) {
    view.hidden = false
    onReveal?.(play)
    if (play) {
      player.seek(0)
      player.play()
    }
  }
  if (review) {
    task.remind(question)
    reveal(false)
    return
  }
  hot = null
  view.hidden = true
  task.prepare({
    label,
    question,
    hint,
    action,
    alternative,
    onPlay: () => reveal(true),
    onReview: () => reveal(false),
  })
}
function pilot() {
  $('stage').innerHTML =
    `<div class=split><div class=mark-player><div class=clip>${can('blind')}</div><button class="l primary" id=mark>记下这一刻</button>${controls(true)}</div>
 <aside class=panel><div class=meta>我的观察</div><div id=feel class=mt></div>
 ${note('first', '你以为接下来会发生什么？', '凭感觉说一句，也可以先留空。')}<div class="row mt">${B('part', '看三种拍法 →', 1, 's')}</div></aside></div>`
  const p = player(
    (f) => paint($('blind'), d, f / 24, 0),
    () => [[0, 0]],
    {
      end: () => {
        R.seen = true
        result()
        document.dispatchEvent(new Event('studio:watched'))
      },
    },
  )
  function result() {
    let z = R.mark
    $('feel').innerHTML =
      (z == null
        ? '<p class=muted>没想按就看到最后，片尾可以记「没注意到」。</p>'
        : '<p class=info>' +
          (z < 0 ? '没有特别注意到。' : '你停在 ' + sec(z) + '。') +
          (R.seen ? '　' + lesson.lens[0] : '　看完再揭晓。') +
          '</p>') +
      (R.seen
        ? '<div class=row><button class=s id=none>没注意到</button>' +
          (z >= 0 && z != null ? '<button class=s id=here>回看这一帧</button>' : '') +
          '</div>'
        : '')
    if ($('none'))
      $('none').onclick = () => {
        R.mark = -1
        result()
      }
    if ($('here')) $('here').onclick = () => p.seek(R.mark)
    $('mark').textContent = z == null ? '记下这一刻' : '重标这一刻'
    sync()
  }
  $('mark').onclick = () => {
    R.mark = p.f
    result()
  }
  p.refresh()
  result()
  watchClip({
    player: p,
    label: '凭直觉看 · 8 秒',
    question: lesson.ask,
    hint: '有了判断，就点「记下这一刻」。\n如果一直没注意到，等到片尾再选。',
    action: R.seen ? '再看一遍' : '开始看片',
    alternative: R.seen || R.mark != null ? '查看上次记录' : null,
  })
}
function lab() {
  let v = R.cam || 0,
    freeze = R.labFrame ?? experiment(d, lesson).frame,
    crop = { x: 480, y: 270, z: 1 }
  const auditioned = new Set()
  const takeName = (k) => (d === 23 ? '试听 ' : '画面 ') + 'ABC'[k]
  $('stage').innerHTML = `<div class=split><div class=lab-player><div class=clip>${can('monitor')}</div>
 <div class="cue-action"><span id="captureHint" role="status"></span><button class="primary" id="capture"></button></div>
 <div class="grid3 tight" id=cams>${lesson.names.map((_, i) => `<button class=thumb data-cam=${i}>${can('v' + i, 288)}<span>${takeName(i)}</span></button>`).join('')}</div>
 ${controls()}
 <details class="mt extras"><summary>调整取景与裁切</summary><small id=liveName></small>
 <div class=control><small>裁切</small><input id=zoom aria-label="数码裁切" type=range min=100 max=260 value=100><button class=s id=reframe>恢复画幅</button></div><small>点大画面移动取景中心，拖滑杆推近。只改变裁切范围。</small></details></div>
 <aside class=panel><div class=meta>场记板　/　${d === 23 ? '对照两条声音' : '对照两张画面'}</div><details class="extras"><summary>想好自己的判断，再看这一版的提示</summary><p id=sense></p></details><div class=row>${lesson.beats.map(([t, label], i) => `<button data-beat="${t}" class=s>${label}</button>`).join('')}</div>
 ${d === 23 ? '<div class=mt><b>移动脚步声</b><p class=note>示范为单声道。听声音强弱和先后，左右位置靠画面推断。</p><div class=control><input id=shift aria-label="脚步声偏移" type=range min=-60 max=55 value=0><output id=by>0 秒</output></div><button class=s id=closed>遮画面听</button></div>' : ''}
 <div class="grid2 mt">${array(2)
   .map(
     (i) =>
       `<div>${can('snap' + i, 320)}<small id="snapInfo${i}"></small><div class=row><button class=s data-snap=${i}>留第 ${i + 1} ${d === 23 ? '条' : '张'}</button>${d === 23 ? `<button class=s data-hear="${i}" hidden>重听</button>` : ''}</div></div>`,
   )
   .join('')}</div>
 ${note('diff', d === 23 ? '换一条声音，你提前知道了什么？' : '两张画面让你多知道了什么？', d === 23 ? '脚步在她抬头前还是抬头后？' : '比如，动作更清楚了，但方向变得难判断。')}<small>${d === 23 ? '点「重听」会按保存时的脚步偏移从头播放。' : '先在同一秒切换版本，再逐帧比较动作。'}</small></aside></div>`
  let hide = false,
    mono = false
  if (d === 4) {
    $('stage').insertAdjacentHTML('beforeend', axisHtml())
    axisBind()
  }
  if (d === 22) {
    $('reframe')
      .closest('details')
      .insertAdjacentHTML('beforebegin', '<button class="s mt" id=mono>去色比较</button>')
    $('mono').onclick = () => {
      mono = !mono
      $('mono').textContent = mono ? '恢复彩色' : '去色比较'
      for (let id of ['monitor', 'v0', 'v1', 'v2']) $(id).style.filter = mono ? 'grayscale(1)' : ''
    }
    $('reframe')
      .closest('details')
      .insertAdjacentHTML(
        'afterend',
        '<p class=note>示范同时换了光位、亮度和色调。去色后只比较明暗分布。实拍时固定机位、曝光和白平衡，每轮只改一项。</p>',
      )
  }
  if (d === 7) {
    $('reframe')
      .closest('details')
      .insertAdjacentHTML(
        'afterend',
        '<div class="info mt">唯一差别是从瓶身近景切回中景的时间。选一帧，再点 A、B、C 对比。每秒 24 帧，从第 0 帧算起。<div class="row mt" id="cutPoints"></div></div>',
      )
    for (const f of [79, 80, 84, 88]) {
      let b = document.createElement('button')
      b.className = 's'
      b.textContent = '帧 ' + f
      b.onclick = () => p.seek(f)
      $('cutPoints').appendChild(b)
    }
  }
  const p = player(
    (f, playing) => {
      paint($('monitor'), d, f / 24, v, crop)
      if (hide) {
        const g = $('monitor').getContext('2d')
        g.fillStyle = '#172531'
        g.fillRect(0, 0, 960, 540)
        g.fillStyle = '#91e3ca'
        g.font = '32px sans-serif'
        g.fillText('等一等，脚步停了多久？', 300, 275)
      }
      if (!playing || f % 2 === 0) for (let i = 0; i < 3; i++) paint($('v' + i), d, f / 24, i)
      if (d === 23 && playing && !auditioned.has(v)) {
        auditioned.add(v)
        updateCapture()
      }
      $('liveName').textContent = takeName(v) + '　·　' + crop.z.toFixed(1) + '×'
      R.labFrame = f
    },
    () => [[0, v]],
    { f: freeze, shift: () => +$('shift')?.value / 100 || 0 },
  )
  function set(k) {
    if (d !== 23 && R.slots[0] && !R.slots[1] && R.slots[0].v !== k) p.seek(R.slots[0].f)
    v = R.cam = k
    all('[data-cam]').forEach((b, i) => {
      b.classList.toggle('sel', k === i)
      b.setAttribute('aria-pressed', String(k === i))
    })
    $('sense').textContent = 'ABC'[v] + ' · ' + lesson.names[v] + '。' + lesson.lens[v]
    updateCapture()
    p.refresh()
    p.sound()
    sync()
  }
  function updateCapture() {
    const [a, b] = R.slots
    const sound = d === 23,
      unit = sound ? '条' : '张'
    if (sound && !b && a?.v !== v && !auditioned.has(v)) {
      $('captureHint').textContent = '先听一遍，再留作对照。'
      $('capture').textContent = '▶ 听 ' + 'ABC'[v]
      return
    }
    $('captureHint').textContent =
      a && b
        ? sound
          ? '已留两条，可以分别重听。'
          : '两张都留下了，对照看差别。'
        : !a
          ? sound
            ? '听听她抬头时，脚步响了没有。'
            : '点小窗换拍法，也可以拖动选时刻。'
          : a.v === v
            ? sound
              ? '再换一条，比较声音的早晚。'
              : '换个版本，比较同一刻。'
            : sound
              ? '听听这次哪里变了。'
              : '比较这次的画面，再留一张。'
    $('capture').textContent =
      a && b
        ? '写下差别 ↓'
        : a && a.v === v
          ? sound
            ? '▶ 听下一条'
            : '切到另一版'
          : !a
            ? '留第一' + unit
            : '留第二' + unit
  }
  function showSlots() {
    R.slots.forEach((o, i) => {
      if (o) {
        paint($('snap' + i), d, o.f / 24, o.v, o.crop)
        $('snap' + i).style.filter = o.mono ? 'grayscale(1)' : ''
      }
      document.querySelector('[data-snap="' + i + '"]').textContent =
        (o ? '替换' : '留') + '第 ' + (i + 1) + (d === 23 ? ' 条' : ' 张')
      if (d === 23) document.querySelector('[data-hear="' + i + '"]').hidden = !o
      $('snapInfo' + i).textContent = o
        ? 'ABC'[o.v] +
          '　' +
          sec(o.f) +
          (d === 23 ? '　偏移 ' + (o.shift || 0) + 's' : o.mono ? '　去色' : '')
        : d === 23
          ? '等待试听'
          : '等待取景'
    })
  }
  all('[data-cam]').forEach(
    (b, i) =>
      (b.onclick = () => {
        set(i)
        if (d === 23) {
          p.seek(0)
          p.play()
        }
      }),
  )
  all('[data-snap]').forEach(
    (b, i) =>
      (b.onclick = () => {
        p.stop()
        const shot = { f: p.f, v, mono, crop: { ...crop }, shift: +$('shift')?.value / 100 || 0 }
        const other = R.slots[1 - i]
        if (
          d === 23
            ? other && other.v === shot.v && other.shift === shot.shift
            : JSON.stringify(shot) === JSON.stringify(other)
        ) {
          notify(
            d === 23
              ? '两条声音相同。切换版本或移动脚步声再留。'
              : '两张画面相同。换一个版本或调整取景再留。',
          )
          return
        }
        R.slots[i] = shot
        showSlots()
        updateCapture()
        sync()
      }),
  )
  $('capture').onclick = () => {
    const [a, b] = R.slots
    if (a && b) return pointTo('[data-text="diff"]')
    if (d === 23 && a?.v !== v && !auditioned.has(v)) {
      p.seek(0)
      p.play()
      return
    }
    if (a && v === a.v) {
      p.seek(a.f)
      set((v + 1) % 3)
      if (d === 23) {
        p.seek(0)
        p.play()
      }
      return
    }
    document.querySelector('[data-snap="' + (a ? 1 : 0) + '"]').click()
  }
  all('[data-beat]').forEach((b) => (b.onclick = () => p.seek(24 * +b.dataset.beat)))
  function fit() {
    crop.x = cap(crop.x, 480 / crop.z, 960 - 480 / crop.z)
    crop.y = cap(crop.y, 270 / crop.z, 540 - 270 / crop.z)
    p.refresh()
  }
  $('zoom').oninput = (e) => {
    crop.z = +e.target.value / 100
    fit()
  }
  $('monitor').onclick = (e) => {
    let r = e.target.getBoundingClientRect()
    const x = crop.x + (((e.clientX - r.left) / r.width - 0.5) * 960) / crop.z,
      y = crop.y + (((e.clientY - r.top) / r.height - 0.5) * 540) / crop.z
    crop = { x, y, z: crop.z === 1 ? 1.65 : crop.z }
    $('zoom').value = crop.z * 100
    fit()
  }
  $('reframe').onclick = () => {
    crop = { x: 480, y: 270, z: 1 }
    $('zoom').value = 100
    fit()
  }
  if (d === 23) {
    all('[data-hear]').forEach(
      (btn, i) =>
        (btn.onclick = () => {
          const o = R.slots[i]
          if (!o) return
          $('shift').value = Math.round((o.shift || 0) * 100)
          $('by').textContent = (o.shift || 0) + ' 秒'
          p.seek(0)
          set(o.v)
          pointTo('#monitor')
          p.play()
        }),
    )
    $('shift').oninput = (e) => {
      $('by').textContent = e.target.value / 100 + ' 秒'
    }
    $('shift').onchange = () => {
      p.seek(0)
      p.play()
    }
    $('closed').onclick = () => {
      hide = !hide
      $('closed').textContent = hide ? '恢复画面' : '遮画面听'
      $('cams').style.visibility = hide ? 'hidden' : 'visible'
      p.seek(0)
      p.play()
    }
  }
  hot = (k) => {
    if ('123'.includes(k)) set(+k - 1)
    if (k === ' ') p.play()
  }
  showSlots()
  set(v)
}
function puzzle() {
  let sequence = R.seq,
    order = [
      [2, 0, 3, 1],
      [3, 1, 2, 0],
      [1, 3, 0, 2],
      [2, 3, 1, 0],
    ][d % 4],
    handle
  function draw() {
    clearTimeout(handle)
    let correct = sequence.join('') === '0123',
      miss = sequence.findIndex((v, i) => v !== i),
      full = sequence.length === 4
    $('stage').innerHTML = `<div class="sort-message" role=status>
  <b>${correct ? '✓ 顺序正确' : full ? '看看第 ' + (miss + 1) + ' 格' : '第 ' + (sequence.length + 1) + ' 格'}</b>
  <span>${correct ? '连播一次，找出让动作连起来的那一格。' : full ? lesson.beats[miss][2] : sequence.length ? '刚选了「' + lesson.beats[sequence.at(-1)][1] + '」。下一步呢？' : '哪个动作最先发生？'}</span>
  ${full ? '<button class="s" id="adjustOrder">' + (correct ? '连播' : '从这里重排') + '</button>' : ''}</div>
  <div class="grid4 pieces mt">${order.map((i) => `<button data-piece=${i} ${sequence.includes(i) ? 'disabled' : ''}>${can('card' + i, 480)}<span>${lesson.beats[i][1]}</span></button>`).join('')}</div>
  <div class="bar gap"><h3>你的剪辑顺序</h3><div class=row><button class=s id=backOne>撤回</button><button class=s id=clearAll>重排</button><button class=s id=sequence ${sequence.length ? '' : 'disabled'}>▶ 连播</button></div></div>
  <div class="grid4 pieces mt">${array(4)
    .map((i) =>
      sequence[i] != null
        ? `<button data-slot=${i}>${can('slot' + i, 480)}<b>${pad(i + 1)}</b><span>${lesson.beats[sequence[i]][1]}</span></button>`
        : `<div class=slot>${pad(i + 1)}</div>`,
    )
    .join('')}</div>
  <div class="info mt ${full && !correct ? 'gold' : ''}">${correct ? '动作接上了。' + lesson.beats.map(([, a, b]) => b).join('') : full ? '再看第 ' + (miss + 1) + ' 格。' + lesson.beats[miss][2] + ' 可以撤下一张，再接到末尾。' : '先想想动作发生的前提。手在哪里，东西还在原来的位置吗？'}</div>`
    order.forEach((i) => paint($('card' + i), d, lesson.beats[i][0], 1))
    sequence.forEach((i, j) => paint($('slot' + j), d, lesson.beats[i][0], 1))
    all('[data-piece]').forEach(
      (b) =>
        (b.onclick = () => {
          sequence.push(+b.dataset.piece)
          draw()
        }),
    )
    all('[data-slot]').forEach(
      (b) =>
        (b.onclick = () => {
          sequence.splice(+b.dataset.slot, 1)
          draw()
        }),
    )
    if (full)
      $('adjustOrder').onclick = () => {
        if (correct) return $('sequence').click()
        sequence.splice(miss)
        draw()
      }
    $('clearAll').onclick = () => {
      sequence.splice(0)
      draw()
    }
    $('backOne').onclick = () => {
      sequence.pop()
      draw()
    }
    $('sequence').onclick = () => {
      popup('连播你的选择', can('isolate') + '<p id=shotPos></p>')
      let j = 0
      const tick = () => {
        if (!$('isolate') || !$('pop').open) return
        paint($('isolate'), d, lesson.beats[sequence[j]][0], 1)
        $('shotPos').textContent = '第 ' + (j + 1) + ' 格'
        if (++j < sequence.length) handle = setTimeout(tick, 1300)
      }
      tick()
    }
    sync()
  }
  stopper = () => clearTimeout(handle)
  draw()
}
function quiz(review = false) {
  if (stopper) stopper()
  let i = R.qi,
    [v, t, q, opt, yes, ex] = lesson.quiz[i],
    chosen = R.quiz[i]
  const marks = results(d, R)
  const next = array(3)
    .map((n) => (i + n + 1) % 3)
    .find((j) => R.quiz[j] !== lesson.quiz[j][4])
  $('stage').innerHTML =
    `<div class=split><div>${can('questionPic')}${controls(true)}<div class=control><button class=s id=qFrame>回到题目帧</button><small>${d === 23 ? '想再听一次脚步声，点「从头看」。' : '点「从头看」复核前后动作。'}</small></div><div class="bar mt"><span class=meta>第 ${i + 1} / 3 题　·　${t.toFixed(2)} 秒</span><div class=row>${array(
      3,
    )
      .map(
        (j) =>
          `<button class="s ${i === j ? 'sel' : ''}" data-q=${j}>${R.quiz[j] === lesson.quiz[j][4] ? '✓ ' : R.quiz[j] != null ? '↺ ' : ''}${j + 1}</button>`,
      )
      .join('')}</div></div></div>
 <aside class=panel id=quizChoices><h3>${q}</h3><div class=mt>${opt.map((a, k) => `<button data-opt=${k} class="choice ${k === chosen ? 'sel' : ''}">${'ABC'[k]}　${a}</button>`).join('')}</div>
 ${
   chosen === null
     ? '<p class=note>按题目中的目标来选。不同目标可以有不同拍法。</p>'
     : `<div class="info mt ${chosen !== yes ? 'gold' : ''}" role=status>${chosen === yes ? '✓ 符合本题目标。' + ex : '↺ 还需订正。你选的方案能让人直接看到或听到题目要求的证据吗？'}</div>
 ${chosen === yes ? '' : `<details class=mt><summary>查看分析，再改选</summary><p class=txt>${ex}</p></details>`}
 <div class="row mt"><button class=s id=angle>换镜试试</button>${marks.clear ? '<button class="primary s" id=toEvidence>写判断依据 ↓</button>' : next === i ? '<small>请重新选择上面的方案。</small>' : '<button class="primary s" data-q="' + next + '">下一道待练题 →</button>'}</div>`
 }</aside></div>`
  if ($('toEvidence')) $('toEvidence').onclick = () => pointTo('[data-text=whyCut]')
  const p = player(
    (f) => paint($('questionPic'), d, f / 24, v),
    () => [[0, v]],
    { end: () => showFrame() },
  )
  function showFrame() {
    p.seek(Math.round(t * 24))
    $('quizChoices').hidden = false
  }
  $('qFrame').onclick = showFrame
  const answered = chosen != null
  $('quizChoices').hidden = !answered
  watchClip({
    player: p,
    label: '第 ' + (i + 1) + ' / 3 题 · 8 秒',
    question: q,
    hint:
      (d === 23 ? '听清脚步声和人物动作的先后。' : '先带着问题看完整段。') +
      '\n片尾会自动停在题目帧，再做选择。',
    action: '看完再选',
    alternative: answered ? '查看已选答案' : null,
    review,
    onReveal: (play) => {
      if (play) $('quizChoices').hidden = true
      else if (answered) showFrame()
      hot = (k) => {
        if (k === ' ') p.play()
      }
    },
  })
  all('[data-q]').forEach(
    (b) =>
      (b.onclick = () => {
        R.qi = +b.dataset.q
        quiz()
        $('stage').scrollIntoView({ block: 'start' })
        sync()
      }),
  )
  all('[data-opt]').forEach(
    (b) =>
      (b.onclick = () => {
        R.firstTry[i] ??= +b.dataset.opt
        R.quiz[i] = +b.dataset.opt
        quiz(true)
        sync()
        revealReply('#quizChoices .info')
      }),
  )
  if ($('angle'))
    $('angle').onclick = () => {
      R.cam = v
      R.labFrame = Math.round(t * 24)
      go(d, 2)
    }
}
function critique(z, i, cuts) {
  return z.goals[i][1].map(([from, to, v, tip]) => {
    let a = Math.round(from * 24),
      b = Math.round(to * 24),
      hits = 0
    for (let n = a; n < b; n++) if (atFrame(cuts, n) === v) hits++
    return [from, to, v, tip, hits / (b - a || 1)]
  })
}
function describe(cuts, i = d) {
  return cuts?.map(([t, v]) => sec(t) + ' ' + (S[i].editNames || S[i].names)[v]).join(' → ') || '还未保存'
}
function paintEdit(cv, i, t, v) {
  paint(cv, i, t, v, null, true)
}
function edit() {
  const lesson = { ...S[d], names: S[d].editNames || S[d].names, goals: S[d].editGoals || S[d].goals }
  let undo = [[], []],
    camera = () => R.cuts[R.goal],
    cutIndex = () => camera().findLastIndex(([t]) => t <= p.f)
  const cv = can('timelineMain')
  $('stage').innerHTML =
    `<div class="edit-target"><div id=version></div><span class=meta id=target></span></div><div class="split mt">
 <div class=edit-player>${cv}<div id=track class=strip></div>
 <div class="grid3 tight mt">${lesson.names.map((k, i) => `<button class=thumb data-channel=${i}>${can('chan' + i, 288)}<span>${i + 1}　${k}</span></button>`).join('')}</div>
 <div class="cue-action"><span id="editHint" role="status"></span><button class=primary id=keep>保存这版</button><button id=nextCut hidden></button></div>
 ${controls()}
 <details class="extras mt"><summary>精调切点与撤回</summary><div class="row mt"><button class=s id=earlier>切点 −1 帧</button><button class=s id=later>切点 ＋1 帧</button><button class=s id=deleteCut>删这一刀</button><button class=s id=undo>撤回</button><button class=s id=flat>恢复单镜</button></div></details>
 <p class=note>停在任意一帧，点上方小窗，替换这一帧到下个切点的画面。点时间条里的彩色镜段可回到这一刀。空格播放或暂停。</p><div class=info>${d === 7 ? '这里有三条同步素材。先选瓶身近景，停在第 84 帧，用前后单帧按钮挪四帧再切固定中景。帧号从 0 起。瓶子离开后，固定近景会留在空隔板上。' : d === 23 ? '三轨画面一样，只换脚步时序。先整轨听完，再试混剪，留意切点有没有截断或重复脚步。' : '三条素材是不同的拍法，表演和剪法可能不同。能留长镜就试着留。每次切换都检查手、视线和道具有没有跳位。'}${[24, 27].includes(d) ? '　特别留意空盘出现的时刻，面包分开后别让它又变完整。' : ''}</div></div>
 <aside class=panel><div class=bar><h3 id=goal></h3><button class=s id=showTips>查看建议</button></div><div id=advice class=mt></div>
 <div class="row mt"><button id=back>调回存档</button></div>
 <div class="note mt" id=saved></div><div class="row mt"><button id=audition class=s>▶ 回放存档</button><button class=s id=exportCut>导出短片 ↓</button></div>
 <div class="note mt" role=status id=encoding></div>
 ${note('edit', '哪一刀让两版变得不一样？', '记下秒数和观众早知道或晚知道的事。')}
 </aside></div>`
  let tips = false
  const p = player((f, rolling) => {
    const active = atFrame(camera(), f)
    paintEdit($('timelineMain'), d, f / 24, active)
    if (d === 7) $('position').textContent = sec(f) + ' · 帧 ' + f
    if (!rolling || f % 3 === 0) for (let i = 0; i < 3; i++) paintEdit($('chan' + i), d, f / 24, i)
    all('[data-channel]').forEach((b, i) => b.classList.toggle('sel', active === i))
    all('[data-jump]').forEach((b, i) => b.classList.toggle('sel', cutIndex() === i))
    if ($('head')) $('head').style.left = (f / 192) * 100 + '%'
  }, camera)
  function draw() {
    let k = R.goal,
      ed = camera(),
      same = R.saved[k] && JSON.stringify(ed) === JSON.stringify(R.saved[k])
    $('version').innerHTML = lesson.goals
      .map(
        ([t], i) =>
          `<button data-ed="${i}" class="${k === i ? 'sel' : ''}">${'AB'[i]}　${t}　${R.saved[i] ? '✓' : ''}</button>`,
      )
      .join('')
    all('[data-ed]').forEach(
      (b, i) =>
        (b.onclick = () => {
          p.stop()
          R.goal = i
          tips = false
          p.seek(0)
          draw()
        }),
    )
    $('track').innerHTML =
      ed
        .map(([f, v], i) => {
          let n = (ed[i + 1]?.[0] ?? 192) - f
          return `<button data-c="${v}" title="${sec(f)} · ${lesson.names[v]}" style="width:${n / 1.92}%" data-jump="${f}">${n < 18 ? 'ABC'[v] : lesson.names[v]}</button>`
        })
        .join('') + '<i class=pin id=head></i>'
    all('[data-jump]').forEach((b) => (b.onclick = () => p.seek(+b.dataset.jump)))
    $('target').textContent = '目标 ' + 'AB'[k] + '　/　' + ed.length + ' 个镜头'
    $('goal').textContent = lesson.goals[k][0]
    $('keep').textContent = same ? '已存 ' + 'AB'[k] : '保存 ' + 'AB'[k] + ' 版'
    $('keep').hidden = !!same
    $('nextCut').hidden = !same
    $('nextCut').className = 'primary'
    $('nextCut').textContent = R.saved[1 - k] ? '写下取舍 ↓' : '剪 ' + 'AB'[1 - k] + ' 版'
    $('nextCut').onclick = () =>
      R.saved[1 - k]
        ? pointTo('[data-text=edit]')
        : document.querySelector('[data-ed="' + (1 - k) + '"]').click()
    $('editHint').textContent = same
      ? R.saved[1 - k]
        ? '两版都已保存，比较哪一刀改变了意思。'
        : '这版已存。换一个意图再剪一次。'
      : R.saved[k]
        ? '刚才的修改还没有保存。'
        : ed.length === 1
          ? '选好开场，再决定要不要切。'
          : '先回放，确认切点再保存。'
    $('showTips').textContent = tips ? '收起建议' : '查看建议'
    $('advice').innerHTML = tips
      ? critique(lesson, k, ed)
          .map(
            ([a, b, v, s, r]) =>
              `<div class=focusLine><button class=s data-here="${a}">${a.toFixed(1)} s</button><div>${r >= 0.85 ? '<strong>已保留</strong>' : r > 0 ? '<em>部分保留</em>' : '<em>可试一试</em>'}　${s}<br><small>${a}–${b} 秒　建议用 ${lesson.names[v]}</small></div></div>`,
          )
          .join('') + '<small>提示按镜头时长计算，允许其他剪法，效果以试映为准。</small>'
      : '<p class=note>先试着自己剪，回放一次。如果看不清原因，再展开时间建议。</p>'
    all('[data-here]').forEach((b) => (b.onclick = () => p.seek(+b.dataset.here * 24)))
    $('saved').textContent =
      (R.saved[k] ? (same ? '当前版本已保存。' : '有改动尚未收下。') : '') + describe(R.saved[k])
    $('undo').disabled = !undo[k].length
    $('back').disabled = $('audition').disabled = !R.saved[k]
    $('exportCut').disabled = !same || busy
    p.refresh()
    sync()
  }
  function simplify(ed) {
    return ed.filter((o, i) => !i || ed[i - 1][1] !== o[1])
  }
  function change(ed, f) {
    if (ed.length > 24) return notify('已排满 24 镜，先试删掉一刀。')
    const k = R.goal
    undo[k].push(clone(camera()))
    R.cuts[k] = simplify(ed)
    if (f != null) p.seek(f)
    else if ([23, 24, 27].includes(d)) p.sound()
    draw()
  }
  function insert(v) {
    let a = clone(camera()).filter(([f]) => f !== p.f)
    a.push([p.f, v])
    a.sort((x, y) => x[0] - y[0])
    change(a)
  }
  all('[data-channel]').forEach((b, i) => (b.onclick = () => insert(i)))
  function shift(n) {
    let j = cutIndex(),
      a = clone(camera())
    if (j === 0) return notify('先点第二个或后面的镜段。')
    if (!n) {
      const f = a[j][0]
      a.splice(j, 1)
      change(a, f)
      return
    }
    let f = cap(a[j][0] + n, a[j - 1][0] + 1, (a[j + 1]?.[0] ?? 192) - 1)
    a[j][0] = f
    change(a, f)
  }
  $('earlier').onclick = () => shift(-1)
  $('later').onclick = () => shift(1)
  $('deleteCut').onclick = () => shift(0)
  $('flat').onclick = () => change([[0, 0]], 0)
  $('undo').onclick = () => {
    p.stop()
    if (undo[R.goal].length) R.cuts[R.goal] = undo[R.goal].pop()
    draw()
  }
  $('showTips').onclick = () => {
    tips = !tips
    draw()
  }
  $('keep').onclick = () => {
    p.stop()
    if (JSON.stringify(camera()) === JSON.stringify(R.saved[1 - R.goal])) {
      notify('两版目前一样，试着只换一个镜头。')
      return
    }
    R.saved[R.goal] = clone(camera())
    tips = false
    draw()
    notify(
      R.saved.every(Boolean)
        ? '两版都已保存。写下你做了哪项取舍。'
        : '已保存 ' + 'AB'[R.goal] + ' 版，切到另一版可以继续剪。',
    )
  }
  $('back').onclick = () => change(clone(R.saved[R.goal]), 0)
  $('audition').onclick = () => {
    if (JSON.stringify(camera()) !== JSON.stringify(R.saved[R.goal])) change(clone(R.saved[R.goal]), 0)
    p.seek(0)
    p.play()
  }
  let busy = false,
    cancel = false
  $('exportCut').onclick = async () => {
    let day = d,
      k = R.goal,
      ed = clone(R.saved[k]),
      status = $('encoding'),
      stage = document.createElement('canvas')
    stage.width = 960
    stage.height = 540
    const label = pad(day) + '-' + lesson.scene + '-' + 'AB'[k]
    busy = true
    cancel = false
    p.stop()
    draw()
    status.innerHTML = '<span id=ratio>正在导出</span>　<button id=cancelMovie class=s>取消</button>'
    let ratio = $('ratio')
    $('cancelMovie').onclick = () => {
      cancel = true
    }
    try {
      const out = await window.renderMovie({
        canvas: stage,
        frames: 192,
        sound: audioTake(day, ed),
        frame(t) {
          paintEdit(stage, day, t, atFrame(ed, Math.round(t * 24)))
        },
        progress: (r) => (ratio.textContent = label + '　' + Math.round(100 * r) + '%'),
        canceled: () => cancel,
      })
      if (out && !cancel) {
        download(out.file, label + '.' + out.ext)
        status.textContent = '已生成 ' + out.ext.toUpperCase() + '，请查看下载。'
      } else status.textContent = '已取消导出，剪辑仍在。'
    } catch (e) {
      status.textContent = '浏览器未能导出，请用桌面 Chrome 重试。' + e.message
    } finally {
      busy = false
      if (status.isConnected) draw()
    }
  }
  stopper = () => {
    p.stop()
    cancel = true
  }
  hot = (k) => {
    if (['1', '2', '3'].includes(k)) insert(Number(k) - 1)
    if (k === ' ') p.play()
  }
  draw()
}
const blankShot = () => ({ caption: '', sec: 3, pic: false }),
  photoKey = (i, j) => i + '-' + j,
  photo = (j, i = d) => pictures[photoKey(i, j)]
function tick(k, title) {
  return `<label class=tick><input data-tick="${k}" type=checkbox ${R.checks[k] ? 'checked' : ''}><span>${title}</span></label>`
}
function fieldList(i) {
  const z = rec(i),
    x = coaching[i]
  return z.sheets
    .map((arr, j) => j + 1 + '　' + x.plan.map((name, k) => name + '　' + (arr[k] || '—')).join('  /  '))
    .join('\n')
}
function revBrief() {
  const past = rec(24)
  return d > 24
    ? `<details class="mt panel"><summary>回看我的毕业片计划</summary><p class=paper>${esc(past.txt.idea || '还没定选题，先用「第二份早餐」示范场景排一遍。')}</p>
 ${DAYS.slice(23, d - 1)
   .filter((i) => rec(i).txt.take)
   .map((i) => `<p class=paper>第 ${i} 天 · ${esc(rec(i).txt.take)}</p>`)
   .join('')}
 ${B('enter', '回第 24 天选题', 24, 's')}</details>`
    : d === 24
      ? note('idea', '我的毕业片想法', '生活里谁想要什么，做了哪个选择，最后让观众看到什么？', 3)
      : ''
}
function production() {
  let wi = 0,
    prev = null,
    ink = '#172839',
    serial = 0,
    drawing = false,
    pressed = false,
    here = d
  const dayspec = coaching[d],
    z = R
  if (!z.board.length) z.board = [blankShot(), blankShot(), blankShot()]
  if (!z.sheets.length) z.sheets = [['', '', '']]
  z.sheets.forEach((a) => {
    if (a.length < 4) a.push('')
  })
  $('stage').innerHTML = `${trainingCard()}<div class="split mt"><div>
 <div class="bar"><h3>我的动态分镜</h3><div class=row><button class=s id=moreShot>加一格</button><button class=s id=boardPlay>▶ 预演</button><button class=s id=boardSave>分镜图 ↓</button></div></div>
 <p class=note>先排三格。每格可以画、放照片，或只用一句话写动作。</p><div class="row mt" id=shots></div>
 <label class=field><span id=shotQuestion>这一镜拍什么？</span><textarea id=caption rows=2 placeholder="写下谁做了什么，哪一刻切走。"></textarea></label>
 <div class="bar mt"><small id="boardCount"></small><button class="s" id="nextShot"></button></div>
 <div class=mt>${can('sketch', 768, 'ink')}</div>
 <div class=control><button class="s sel" id=pen>画笔</button><button class=s id=erase>橡皮</button><button class=s id=revert>撤回</button><button class=s id=clear>清空</button><button class=s id=upload>放入照片</button><input type=file id=pic accept="image/*" hidden><button id=useStill class=s>选课内画面</button></div>
 <div class=control><span id=shotLen></span><input type=range min=.5 max=30 step=.5 id=hold aria-label="镜头长度"><span id=duration></span></div>
 <div class=row><button class=s id=moveBack>← 前移一格</button><button class=s id=moveNext>后移一格 →</button><button class=s id=removeShot>删掉本格</button></div>
 </div><aside class=panel id=fieldwork><div class=meta>实拍清单 · 带到现场</div><h3 class=mt>${lesson.term}</h3><p class=txt>${dayspec.pro}</p>
 <div class=info>${lesson.try}</div>
 <h3 class=mt>今天在片场做这三件事</h3>${dayspec.steps.map((s, j) => tick('step' + j, s)).join('')}
 ${revBrief()}
 <hr class=rule><span class=meta>今日交付</span><h3 class=mt>${plan[6]}</h3>${note('take', '我完成了什么', '版本名、时长、文件位置和还差的一镜。', 3)}
 <div class="info mt">今天的验证　${guide.days[d].transfer}</div>
 ${note('transfer', '实作验证 · 哪个判断成立或失效了？', '记下片名、秒数、对照片段和依据。若尚未试映，请标为自查。')}
 ${tick('shot', '我已经实际做过这项练习')}<p class="note mt">分镜至少留三格。下方记录表能跟着手记一起导出。作品存放在你选的文件夹里。</p>
 </aside></div>
 <details class="panel gap supplemental"><summary>片场记录表 · 选填</summary><div class=bar><h3>${lesson.scene}</h3><button class=s id=addRow>＋ 增加一行</button></div><p class=note>浅字是试拍设想或模拟反馈。请换成自己的选择和真实观察。</p><div id=rows></div></details>`
  function rows() {
    $('rows').innerHTML = z.sheets
      .map(
        (a, i) =>
          `<div class="grid4 tight">${dayspec.plan.map((label, j) => `<label class=field>${i + 1} · ${label}<input data-cell="${i}-${j}" type=text placeholder="${esc(dayspec.sample[j])}" value="${esc(a[j])}"></label>`).join('')}</div>`,
      )
      .join('')
    all('[data-cell]').forEach(
      (b) =>
        (b.oninput = () => {
          const [i, j] = b.dataset.cell.split('-')
          z.sheets[i][j] = b.value
          sync()
        }),
    )
  }
  rows()
  $('addRow').onclick = () => {
    z.sheets.push(['', '', '', ''])
    rows()
    sync()
    all('[data-cell]').at(-4).focus()
  }
  let cv = $('sketch'),
    g = cv.getContext('2d'),
    s = () => z.board[wi],
    bg = '#fff2db'
  const point = (e) => {
    let r = cv.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * 768, ((e.clientY - r.top) / r.height) * 432]
  }
  function state() {
    $('shotLen').textContent = '第 ' + (wi + 1) + ' 格　' + s().sec + ' 秒'
    $('duration').textContent = '总长 ' + z.board.reduce((u, o) => u + o.sec, 0) + ' 秒'
    $('shots').innerHTML = z.board
      .map(
        (a, j) =>
          `<button data-shot="${j}" class="s ${j === wi ? 'sel' : ''}">${pad(j + 1)}${a.pic || a.caption.trim() ? ' ✓' : ''}</button>`,
      )
      .join('')
    all('[data-shot]').forEach(
      (b, j) =>
        (b.onclick = () => {
          wi = j
          prev = null
          show()
        }),
    )
    const empty = z.board.findIndex((a) => !a.pic && !a.caption.trim())
    const n = z.board.filter((a) => a.pic || a.caption.trim()).length
    $('shotQuestion').textContent =
      '第 ' +
      (wi + 1) +
      ' 格 · ' +
      (['从什么动作开始？', '接着发生了什么？', '观众最后看到什么？'][wi] || '这一镜拍什么？')
    $('boardCount').textContent = '已留 ' + n + ' 格，至少三格'
    $('nextShot').textContent =
      n >= 3 ? '去实拍清单 ↓' : empty === wi ? '写下动作或画在下面' : '去第 ' + (empty + 1) + ' 格'
    $('nextShot').onclick = () => {
      if (n >= 3) return pointTo('#fieldwork')
      if (empty !== wi) document.querySelector('[data-shot="' + empty + '"]').click()
      pointTo('#caption')
    }
    $('moveBack').disabled = !wi
    $('moveNext').disabled = wi + 1 === z.board.length
    $('removeShot').disabled = z.board.length <= 3
    $('moreShot').disabled = z.board.length >= 20
    sync()
  }
  function show() {
    const id = ++serial
    $('caption').value = s().caption
    $('hold').value = s().sec
    g.fillStyle = bg
    g.fillRect(0, 0, 768, 432)
    if (photo(wi)) {
      let im = new Image()
      im.onload = () => {
        if (serial === id && cv.isConnected) g.drawImage(im, 0, 0, 768, 432)
      }
      im.src = photo(wi)
    }
    state()
  }
  function storePic(raw) {
    s().pic = !!raw
    if (raw) pictures[photoKey(d, wi)] = raw
    else delete pictures[photoKey(d, wi)]
    putPictures()
    state()
  }
  function keep() {
    storePic(cv.toDataURL('image/jpeg', 0.85))
  }
  cv.onpointerdown = (e) => {
    serial++
    prev = photo(wi) || ''
    drawing = true
    cv.setPointerCapture(e.pointerId)
    g.beginPath()
    g.lineJoin = g.lineCap = 'round'
    g.strokeStyle = ink
    g.lineWidth = ink === bg ? 31 : 5
    g.moveTo(...point(e))
    g.lineTo(...point(e))
    g.stroke()
  }
  cv.onpointermove = (e) => {
    if (drawing) {
      g.lineTo(...point(e))
      g.stroke()
    }
  }
  cv.onpointercancel =
    cv.onpointerup =
    cv.onlostpointercapture =
      () => {
        if (drawing) {
          drawing = false
          keep()
        }
      }
  ;['pen', 'erase'].forEach(
    (id, j) =>
      ($(id).onclick = () => {
        ink = j ? bg : '#172839'
        $('pen').classList.toggle('sel', !j)
        $('erase').classList.toggle('sel', !!j)
      }),
  )
  $('clear').onclick = () => {
    prev = photo(wi) || ''
    storePic('')
    show()
  }
  $('revert').onclick = () => {
    if (prev === null) return notify('还没有可以撤回的操作。')
    storePic(prev)
    prev = null
    show()
  }
  $('caption').oninput = (e) => {
    s().caption = e.target.value
    state()
  }
  $('hold').oninput = (e) => {
    s().sec = +e.target.value
    state()
  }
  $('upload').onclick = () => $('pic').click()
  $('pic').onchange = async (e) => {
    const f = e.target.files[0],
      n = wi
    if (!f) return
    try {
      const im = await createImageBitmap(f)
      if (here !== d || !cv.isConnected || wi !== n) {
        im.close()
        return
      }
      prev = photo(wi) || ''
      serial++
      g.fillStyle = '#16212c'
      g.fillRect(0, 0, 768, 432)
      let r = Math.min(768 / im.width, 432 / im.height)
      g.drawImage(im, (768 - im.width * r) / 2, (432 - im.height * r) / 2, im.width * r, im.height * r)
      im.close()
      keep()
    } catch {
      notify('图片未打开，请改用 JPEG 或 PNG。')
    }
    e.target.value = ''
  }
  $('useStill').onclick = () => {
    const arr = lesson.beats
      .map(([t, name]) => ({ t, v: 1, name }))
      .concat(
        z.slots.filter(Boolean).map((o) => ({ t: o.f / 24, v: o.v, name: lesson.names[o.v], crop: o.crop })),
      )
    popup(
      '拿一帧做分镜底图',
      `<div class=grid2>${arr.map((a, i) => `<button class=thumb data-still=${i}>${can('still' + i, 416)}<span>${a.name}　${a.t.toFixed(2)} 秒</span></button>`).join('')}</div>`,
    )
    all('[data-still]').forEach((b, i) => {
      let a = arr[i]
      paint($('still' + i), d, a.t, a.v, a.crop)
      b.onclick = () => {
        prev = photo(wi) || ''
        serial++
        paint(cv, d, a.t, a.v, a.crop)
        keep()
        $('pop').close()
      }
    })
  }
  $('moreShot').onclick = () => {
    z.board.push(blankShot())
    wi = z.board.length - 1
    prev = null
    show()
  }
  function move(n) {
    let imgs = z.board.map((_, i) => photo(i)),
      j = wi + n
    if (!n) {
      if ((s().caption || s().pic) && !confirm('删除这一格及其照片？')) return
      z.board.splice(wi, 1)
      imgs.splice(wi, 1)
      delete pictures[photoKey(d, imgs.length)]
      wi = Math.min(wi, z.board.length - 1)
    } else {
      for (let a of [z.board, imgs]) [a[wi], a[j]] = [a[j], a[wi]]
      wi = j
    }
    imgs.forEach((img, k) => {
      if (img) pictures[photoKey(d, k)] = img
      else delete pictures[photoKey(d, k)]
    })
    prev = null
    putPictures()
    show()
  }
  $('moveBack').onclick = () => move(-1)
  $('moveNext').onclick = () => move(1)
  $('removeShot').onclick = () => move(0)
  $('boardPlay').onclick = () => screenBoard(d)
  $('boardSave').onclick = () => sheet(d)
  show()
  bindTraining()
  if (d >= 24) {
    $('stage').querySelector('.supplemental').insertAdjacentHTML('beforebegin', capstoneHtml(d))
    capstoneBind(d)
  }
}
function screenBoard(i) {
  let frames = rec(i)
    .board.map((a, k) => ({ ...a, img: photo(k, i) }))
    .filter((a) => a.img || a.caption.trim())
  if (!frames.length) return notify('先在第 7 节画一格或写一个动作。')
  pauseAll()
  popup(
    '分镜预演',
    `<div id=project></div><p class="paper mt" id=line></p><div class=bar><small id=stageNo></small><div class=row><button class=s id=toggle>暂停</button><button class=s id=again>重放</button></div></div>`,
  )
  let j = 0,
    present = $('project'),
    timer,
    left,
    now,
    playing = true
  function tick() {
    clearTimeout(timer)
    if (!present.isConnected || !$('pop').open) return
    if (j >= frames.length) {
      $('stageNo').textContent = '放映结束'
      $('toggle').disabled = true
      return
    }
    let a = frames[j]
    present.innerHTML = a.img
      ? `<img class=output alt="分镜" src="${a.img}">`
      : `<div style="aspect-ratio:16/9;display:grid;place-items:center;padding:8%;background:#101820;border-radius:12px"><h2 class=break>${esc(a.caption)}</h2></div>`
    $('line').textContent = a.img ? a.caption : ''
    $('stageNo').textContent = j + 1 + ' / ' + frames.length + '　·　' + a.sec + ' 秒'
    left = a.sec * 1000
    now = performance.now()
    timer = setTimeout(() => {
      j++
      tick()
    }, left)
  }
  $('toggle').onclick = () => {
    if (playing) {
      clearTimeout(timer)
      left -= performance.now() - now
    } else {
      now = performance.now()
      timer = setTimeout(
        () => {
          j++
          tick()
        },
        Math.max(0, left),
      )
    }
    playing = !playing
    $('toggle').textContent = playing ? '暂停' : '继续'
  }
  $('again').onclick = () => {
    j = 0
    playing = true
    $('toggle').disabled = false
    $('toggle').textContent = '暂停'
    tick()
  }
  tick()
}
async function sheet(i) {
  const rows = rec(i).board,
    cv = document.createElement('canvas')
  cv.width = 1280
  cv.height = 95 + Math.ceil(rows.length / 2) * 470
  let g = cv.getContext('2d')
  g.fillStyle = '#111d28'
  g.fillRect(0, 0, cv.width, cv.height)
  g.fillStyle = '#89e7c6'
  g.font = 'bold 34px sans-serif'
  g.fillText('下一场   /   第 ' + pad(i) + ' 天      ' + S[i].scene, 32, 58)
  for (let j = 0; j < rows.length; j++) {
    let x = 32 + (j % 2) * 620,
      y = 88 + Math.floor(j / 2) * 470,
      v = photo(j, i),
      a = rows[j]
    g.fillStyle = '#253441'
    g.fillRect(x, y, 596, 335)
    if (v) {
      let im = new Image()
      im.src = v
      await im.decode()
      g.drawImage(im, x, y, 596, 335)
    }
    g.fillStyle = '#8de5c5'
    g.font = '600 20px sans-serif'
    g.fillText(pad(j + 1) + '     ' + a.sec + ' 秒', x, y + 365)
    g.fillStyle = '#fff2d5'
    g.font = '22px sans-serif'
    let label = a.caption.replaceAll('\n', ' ')
    for (let k = 0; k < 3; k++) g.fillText(label.slice(k * 25, k * 25 + 25), x, y + 394 + k * 25, 586)
  }
  cv.toBlob((b) => download(b, pad(i) + '-' + S[i].scene + '-分镜.png'))
}
function review() {
  const z = R,
    i = d
  $('stage').innerHTML =
    `<div class=pair><div class=panel><div class=meta>01　先做预测，不给观众看</div>${note('expect', '看的时候，你希望他问什么？', lesson.ask)}
 <div class="row mt"><button class=primary id=pickVideo>放自己的视频</button><input type=file accept="video/*" id=footage hidden><button id=boards>放分镜</button><button id=recut>${z.saved.some(Boolean) ? '盲放已存剪辑' : '去剪辑台'}</button></div>
 <div id=local class=mt></div><div id=points></div><div class=note>照片和手记可备份。试映视频只在当前页面播放，关闭后需重新选择。</div>
 <hr class=rule><div class=meta>02　先听对方复述，再问哪一秒看懂了</div><div class="row mt"><button class=s id=self>我先自查</button><button class=s id=guest>初看者反馈</button></div>
 <div id=ownObservation>${note('heard', '我自己复看时发现', '标秒数，写下第一次跟不上动作的地方。')}</div><div id=outsideObservation>${note('viewer', '初看者的原话', '不要提前解释。先问发生了什么，再问在哪一刻有了这个判断。')}</div><small>两种记录分开保留。自查做不到第一次观看的陌生感。</small></div>
 <div class=panel><div class=meta>03　只修最早的一处</div><details class="extras mt"><summary>记完反馈，再看复拍建议</summary><h3 class=mt>${plan[5]}</h3><div class=info>看结果　${standards[d - 1][2]}</div></details><div class="row mt">${B('part', '看不清动作', 2, 's') + B('part', '顺序有疑问', 3, 's') + B('part', '试改切点', 5, 's') + B('part', '补一镜', 6, 's')}</div>
 ${note('fix', '下一版只改一件事', '第几秒，把哪个镜头换成什么？') + note('change', '再放一次，发生了什么变化？', '新反馈和仍然想保留的疑问。')}
 ${tick('review', '已经复看过修改结果')}<div class="row mt">${B('journal', '导出今日手记 ↓', d, 's') + B('works', '看我的作品')}</div>
 <hr class=rule><details><summary>${i === 30 ? '结课后怎样继续练？' : '预览明天的练习'}</summary><h3>${i === 30 ? '把毕业片和第一天的杯子戏放在一起看。' : month[i][0]}</h3><p class=txt>${i === 30 ? '选三处现在会拍得不同的地方，给自己留一封信。' : month[i][1]}</p></details></div></div>`
  if (tests[i]) {
    $('stage').insertAdjacentHTML('beforeend', examHtml(i))
    examBind(i)
  }
  $('boards').onclick = () => screenBoard(d)
  $('recut').onclick = () => {
    if (!z.saved.some(Boolean)) return go(i, 5)
    // Keep the predicted answer, lesson title and editing goals off the viewer's screen.
    pauseAll()
    popup(
      '看片',
      can('reviewCut') +
        controls(true) +
        '<div class="row mt">' +
        z.saved
          .map((clip, k) =>
            clip ? '<button class=s data-screen-cut="' + k + '">放 ' + 'AB'[k] + ' 版</button>' : '',
          )
          .join('') +
        '</div>',
    )
    let chosen = z.saved.findIndex(Boolean)
    const track = () => z.saved[chosen]
    const session = player((f) => paintEdit($('reviewCut'), i, f / 24, atFrame(track(), f)), track)
    const choose = (k) => {
      chosen = k
      all('[data-screen-cut]').forEach((b) => b.classList.toggle('sel', +b.dataset.screenCut === chosen))
      session.seek(0)
      session.play()
    }
    all('[data-screen-cut]').forEach((b) => (b.onclick = () => choose(+b.dataset.screenCut)))
    $('pop').addEventListener(
      'close',
      () => {
        session.stop()
        if (stopper === session.stop) stopper = null
        if ($('reviewCut')) $('pop').replaceChildren()
      },
      { once: true },
    )
    choose(chosen)
  }
  function type() {
    $('ownObservation').hidden = !!z.guest
    $('outsideObservation').hidden = !z.guest
    $('guest').classList.toggle('sel', !!z.guest)
    $('self').classList.toggle('sel', !z.guest)
    save()
  }
  $('guest').onclick = () => {
    z.guest = true
    type()
  }
  $('self').onclick = () => {
    z.guest = false
    type()
  }
  type()
  function list() {
    $('points').innerHTML = z.marks
      .map(
        (m, j) =>
          `<div class="bar mt"><span class=note>${esc(m.file)}　${m.t.toFixed(2)} 秒</span><div class=row>${memoryURL[i]?.file === m.file ? `<button class=s data-view=${j}>回看</button>` : ''}<button class=s data-del=${j}>撤下</button></div></div>`,
      )
      .join('')
    all('[data-view]').forEach(
      (b) =>
        (b.onclick = () => {
          $('foot').pause()
          $('foot').currentTime = z.marks[+b.dataset.view].t
        }),
    )
    all('[data-del]').forEach(
      (b) =>
        (b.onclick = () => {
          z.marks.splice(+b.dataset.del, 1)
          list()
          sync()
        }),
    )
  }
  function local() {
    let obj = memoryURL[i]
    $('local').innerHTML = obj
      ? `<video id=foot controls playsinline src="${obj.url}"></video><div class="row mt"><button class=s id=cleanScreen>只放影片</button><button class=s id=flag>标这一帧</button><button class=s id=silent>静音 / 恢复</button><button class=s id=listen>遮画面 / 恢复</button></div>`
      : '<p class=note>把刚导出的两版分别试放，或选手机拍好的视频。可在没看懂的地方打点。</p>'
    if (obj) {
      let v = $('foot')
      $('cleanScreen').onclick = () => {
        pauseAll()
        popup('试映', '<video id="screening" controls playsinline></video>')
        const copy = $('screening')
        copy.src = obj.url
        copy.play().catch(() => {})
        $('pop').addEventListener(
          'close',
          () => {
            copy.pause()
            copy.removeAttribute('src')
            copy.load()
          },
          { once: true },
        )
      }
      $('flag').onclick = () => {
        v.pause()
        z.marks.push({ file: obj.file, t: v.currentTime })
        list()
        sync()
      }
      $('silent').onclick = () => (v.muted = !v.muted)
      $('listen').onclick = () => {
        v.style.filter = v.style.filter ? '' : 'brightness(0)'
        if (v.paused && v.style.filter) v.play().catch(() => {})
      }
    }
    list()
  }
  $('pickVideo').onclick = () => $('footage').click()
  $('footage').onchange = (e) => {
    let f = e.target.files[0]
    if (f) {
      if (memoryURL[i]) URL.revokeObjectURL(memoryURL[i].url)
      memoryURL[i] = { url: URL.createObjectURL(f), file: f.name }
      local()
      e.target.value = ''
    }
  }
  local()
}
// Day 4 — two sight lines, six camera positions and a continuous axis crossing.
function axisHtml() {
  return `<section class="panel gap" id="axisLab" aria-label="借笔戏机位练习">
 <style>
 #axisLab .ax-map{position:relative}
 #axisLab .ax-map canvas{aspect-ratio:8/5}
 #axisLab .ax-pos{position:absolute;transform:translate(-50%,-50%);width:13%;max-width:70px;min-width:37px;padding:0;height:16%;min-height:35px;max-height:53px;border:1px solid #5a7789;box-shadow:0 3px 8px #05141d99;background:#203545;color:#eaf7fa;font-size:clamp(14px,1.8vw,18px)}
 #axisLab .ax-pos[data-on="0"]{background:#92d7fb;border-color:#bfe7ff;color:#112d43}
 #axisLab .ax-pos[data-on="1"]{background:#ffc476;border-color:#ffe1b5;color:#512d12}
 #axisLab .ax-pos[data-on="2"]{background:linear-gradient(125deg,#92d7fb 50%,#ffc476 51%);color:#112d43}
 #axisLab .ax-pos:hover{border-color:white;box-shadow:0 0 0 3px #ffffff52}
 #axisLab .ax-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
 #axisLab .ax-opts button{padding:8px 5px;line-height:1.65;font-size:13px}
 #axisLab .ax-opts b{display:block;font-size:15px;color:#92d7fb}
 #axisLab .ax-opts button+button b{color:#ffc476}
 #axisLab .ax-opts span{font-weight:400}
 #axisLab .ax-opts button.sel{box-shadow:inset 0 2px 0 #7addbd}
 #axisLab .ax-caption{display:flex;justify-content:space-between;gap:8px;align-items:center;margin:10px 0}
 #axisLab .ax-caption small{font-size:12px}
 #axisLab .ax-strip{display:flex;flex-wrap:wrap;gap:6px}
 #axisLab .ax-strip button{flex:1 0 auto;padding:7px 9px;font-size:13px}
 #axisLab .ax-q{margin:12px 0;color:#d9e7f2;font-size:15px}
 #axisLab .ax-line{margin:10px 0 0}
 #axisLab .ax-map .ax-pos:focus-visible{outline-offset:1px}
 #axisLab .ax-view{margin:0}
 #axisLab .ax-ctrl button{min-width:70px}
 @media(max-width:790px){#axisLab .pair{gap:12px}#axisLab .ax-pos{font-size:15px} #axisLab .ax-caption{margin:8px 0} #axisLab .ax-map{max-width:550px;margin:auto}}
 </style>
 <div class="bar"><div><span class=meta>加练　/　正反打</span><h2>隔着桌子，眼神接得上吗？</h2></div><span class=label id=axProgress></span></div>
 <div class="ax-strip mt" id=axMissions></div><div id=axTask class=ax-q></div>
 <div class=pair>
  <div>
   <div class=ax-opts><button id=axOne><b>第一镜 · 拍蓝衣</b><span></span></button><button id=axTwo><b>第二镜 · 拍黄衣</b><span></span></button></div>
   <div class=ax-caption><b id=axPick></b><button id=axReset class=s>重选机位</button></div>
   <div class=ax-map>
    <canvas id=axPlan width=960 height=600 aria-label="俯视图。两人面对面，连线下侧有1、2、3号机位，上侧有4、5、6号机位。"></canvas>
    ${Array.from({ length: 6 }, (_, j) => `<button class=ax-pos data-pick="${j}" aria-label="${j + 1}号机位，轴线${j < 3 ? '下' : '上'}侧">${j + 1}</button>`).join('')}
   </div>
   <div class=ax-caption><small>虚线是两人连线。点上方镜次可单独重拍。</small></div>
  </div>
  <div>
   <div class=ax-strip><button id=axCut>直接切</button><button id=axMove>中间加连续绕拍</button></div>
   <div class=ax-caption><b id=axShot></b><small id=axTime></small></div>
   <canvas class=ax-view width=720 height=405 id=axFilm aria-label="正反打方向模拟画面"></canvas>
   <div class="control ax-ctrl"><button class="s primary" id=axPlay>▶ 连看</button><input id=axSeek aria-label="试映位置" type=range min=0 max=1000 step=1 value=0><button id=axBoth class=s>两镜对照</button></div>
  </div>
 </div>
 <div class="info ax-line" id=axResult role=status></div>
 <div class="bar ax-line"><small>两人始终相对。单人镜头模拟屏幕左右，连续绕拍用斜俯视示意。换边也可以有意制造错觉。</small><button id=axNext class=s>下一关 →</button></div>
 </section>`
}
function axisBind() {
  const root = document.getElementById('axisLab')
  if (!root) return
  const q = (id) => root.querySelector('#ax' + id),
    g = q('Plan').getContext('2d'),
    h = q('Film').getContext('2d')
  const btns = [...root.querySelectorAll('.ax-pos')]
  const read = R.checks.axis || {},
    valid = (n) => (Number.isInteger(n) && n >= 0 && n <= 5 ? n : null)
  let cams = [valid(read.a), valid(read.b)],
    who = cams[0] === null ? 0 : 1,
    bridge = !!read.move,
    level = [0, 1, 2].includes(read.level) ? read.level : 0,
    done = (read.done || 0) & 7,
    tries = Number(read.tries) || 0
  let time = 0,
    id = 0,
    base = 0,
    overview = true,
    judged = false
  const tasks = [
    ['接上对视', '蓝衣先开口借笔。用两个不同机位直接切到回应，让人看出他们在互看。'],
    ['制造错觉', '两人没有换座。只靠直接切镜，让他们在前后两镜里都朝屏幕同一边看。'],
    ['换边不迷路', '到轴线另一侧拍黄衣。插入一段连续的双人镜头，让观众看清左右怎么变的。'],
  ]
  const C = ['#95d5fa', '#ffbf72'],
    ink = '#182537',
    paper = '#fff0da',
    mint = '#78e7be'
  const pi = Math.PI,
    sin = Math.sin,
    cos = Math.cos,
    cl = (t) => Math.min(1, Math.max(0, t)),
    smooth = (t) => cl(t) ** 2 * (3 - 2 * cl(t))
  const actor = [
      [-210, 0],
      [210, 0],
    ],
    angles = [120, 90, 60, -120, -90, -60].map((z) => (z * pi) / 180)
  const point = (a) => [380 * cos(a), 220 * sin(a)]
  const ready = () => cams.every((c) => c !== null)
  // In plan coordinates +y points down. For a viewing direction (dx,dy), screen right is (-dy,dx).
  function side(j, c) {
    const [x, y] = point(angles[c]),
      [u, v] = actor[j],
      dy = v - y,
      dx = u - x
    return ((j === 0 ? 1 : -1) * -dy) / Math.hypot(dx, dy)
  }
  const word = (a) => (a > 0 ? '朝右 →' : '← 朝左')
  const crossed = () => ready() && Math.sign(side(0, cams[0])) === Math.sign(side(1, cams[1]))
  const shotLen = 1.45,
    duration = () => 2 * shotLen + (bridge ? 3.5 : 0)
  const route = (k) => {
    const start = angles[cams[0]],
      turn = angles[cams[1]] - start
    return start + (Math.abs(turn) > pi + 1e-7 ? turn - Math.sign(turn) * 2 * pi : turn) * k
  }
  function save() {
    R.checks.axis = { a: cams[0], b: cams[1], move: bridge, level, done, tries }
    sync()
  }
  function box(ctx, x, y, w, l, r, c) {
    ctx.beginPath()
    ctx.roundRect(x, y, w, l, r)
    ctx.fillStyle = c
    ctx.fill()
  }
  function disk(ctx, x, y, rx, ry, col) {
    ctx.beginPath()
    ctx.ellipse(x, y, rx, ry, 0, 0, pi * 2)
    ctx.fillStyle = col
    ctx.fill()
  }
  function line(ctx, x, y, u, v, col, w = 3) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(u, v)
    ctx.strokeStyle = col
    ctx.lineWidth = w
    ctx.lineCap = 'round'
    ctx.stroke()
  }
  function label(ctx, txt, x, y, z, col, align = 'center') {
    ctx.fillStyle = col
    ctx.font = '650 ' + z + 'px "PingFang SC",sans-serif'
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.fillText(txt, x, y)
  }
  function arrow(ctx, x, y, u, v, col, w = 5) {
    line(ctx, x, y, u, v, col, w)
    const t = Math.atan2(v - y, u - x)
    for (const q of [-0.57, 0.57]) line(ctx, u, v, u - 2.9 * w * cos(t + q), v - 2.9 * w * sin(t + q), col, w)
  }
  function drawPlan(mid) {
    g.save()
    g.translate(480, 300)
    box(g, -480, -300, 960, 300, 0, '#162733')
    box(g, -480, 0, 960, 300, 0, '#14212a')
    for (let i = -440; i <= 440; i += 40) line(g, i, -300, i, 300, '#ffffff09', 1.5)
    for (let i = -280; i <= 280; i += 40) line(g, -480, i, 480, i, '#ffffff09', 1.5)
    label(g, '上侧', -398, -211, 34, '#a8c1d0')
    label(g, '下侧', -398, 211, 34, '#a8c1d0')
    box(g, -144, -115, 288, 236, 30, '#754533')
    box(g, -144, -122, 288, 236, 30, '#e7b37c')
    for (let i = -100; i < 105; i += 35) line(g, -99, i, 110, i, '#d69a64', 2)
    for (let i of [-1, 1]) box(g, 80 * i - 37, -42, 74, 89, 4, paper)
    line(g, 97, -22, 60, 20, '#b23d2c', 12)
    g.setLineDash([13, 13])
    line(g, -458, 0, 458, 0, '#b8c5c6', 3)
    g.setLineDash([])
    box(g, -62, -27, 124, 54, 13, '#293744')
    label(g, '轴线', 0, 0, 31, '#e1e7e9')
    cams.forEach((c, j) => {
      if (c === null) return
      const [x, y] = point(angles[c]),
        [u, v] = actor[j],
        a = Math.atan2(v - y, u - x)
      g.beginPath()
      g.moveTo(x, y)
      for (let k of [-1, 1]) g.lineTo(u + 62 * k * sin(a), v - 62 * k * cos(a))
      g.closePath()
      g.fillStyle = C[j] + '31'
      g.fill()
      line(g, x, y, u, v, C[j], 4)
    })
    actor.forEach(([x, y], j) => {
      disk(g, x, y, 59, 68, '#101923')
      disk(g, x, y, 54, 62, j ? '#ee983d' : '#2a749a')
      disk(g, x + (j ? -13 : 13), y, 37, 38, '#fcb888')
      disk(g, x + (j ? 4 : -4), y, 39, 40, j ? '#382f43' : '#18263b')
      if (j) disk(g, x + 31, y - 28, 18, 18, '#382f43')
      arrow(g, x + (j ? -50 : 50), 0, x + (j ? -126 : 126), 0, '#22323b', 8)
      arrow(g, x + (j ? -50 : 50), 0, x + (j ? -126 : 126), 0, '#fff9e0', 4)
      label(g, j ? '黄衣' : '蓝衣', x + (j ? 124 : -124), -43, 34, C[j])
    })
    if (ready() && bridge) {
      g.beginPath()
      for (let i = 0; i <= 90; i++) {
        const [x, y] = point(route(i / 90))
        if (i) g.lineTo(x, y)
        else g.moveTo(x, y)
      }
      g.strokeStyle = mint
      g.lineWidth = 6
      g.setLineDash([12, 13])
      g.stroke()
      g.setLineDash([])
      if (mid !== null) {
        const [x, y] = point(route(mid))
        disk(g, x, y, 31, 31, mint)
        disk(g, x, y, 17, 17, ink)
        line(g, x, y, x * 0.74, y * 0.74, mint, 7)
      }
    }
    g.restore()
  }
  function head(j, x, y, k, a, front = 1) {
    h.save()
    h.translate(x, y)
    h.scale(k, k)
    const hair = j ? '#372d41' : '#1c2a41',
      skin = '#ffba8e'
    disk(h, 0, 237, 170, 118, j ? '#ed9b42' : '#29668b')
    box(h, -25, 63, 50, 87, 19, skin)
    line(h, -50, 129, 0, 164, paper, 12)
    line(h, 0, 164, 50, 129, paper, 12)
    disk(h, 0, -9, 111, 124, hair)
    if (j) disk(h, -68 * a, -100, 56, 50, hair)
    if (front >= -0.08) {
      disk(h, 11 * a, 8, 94, 102, skin)
      disk(h, 36 * a, 10, 79, 91, skin)
      disk(h, -26 * a, -84, 92, 45, hair)
      for (let z of [-1, 1]) {
        const u = 34 * a + z * 35
        disk(h, u, 10, 16, 21, paper)
        disk(h, u + Math.sign(a) * 4 + a * 5, 11, 9, 14, ink)
        disk(h, u + Math.sign(a) * 4 + a * 5 + 3, 5, 3, 4, 'white')
        line(h, u - 12, -21, u + 11, -23, hair, 5)
        disk(h, u, 46, 16, 8, '#ef987e')
      }
      line(h, 37 * a, 30, 43 * a, 40, '#d87552', 4)
      h.beginPath()
      h.moveTo(a * 36 - 16, 62)
      h.quadraticCurveTo(a * 36, 72, a * 36 + 16, 61)
      h.strokeStyle = '#894834'
      h.lineWidth = 5
      h.stroke()
    } else disk(h, 0, 4, 108, 107, hair)
    h.restore()
  }
  function single(j, w = 720) {
    h.save()
    h.beginPath()
    h.rect(0, 0, w, 405)
    h.clip()
    const c = cams[j]
    const tone = c === null ? '#253341' : c >= 3 ? '#f0ba81' : '#f5dfae'
    box(h, 0, 0, w, 405, 0, tone)
    if (c === null) {
      label(h, j ? '再选黄衣机位' : '先选蓝衣机位', w / 2, 202, 30, C[j])
      h.restore()
      return
    }
    const a = side(j, c),
      dx = Math.sign(a)
    if (c >= 3) {
      box(h, w * 0.15, 0, w * 0.7, 301, 4, '#97594a')
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 9; i++)
          box(
            h,
            w * 0.15 + 10 + i * w * 0.074,
            25 + r * 89 + ((i * 33) % 16),
            w * 0.068,
            69 - ((i * 33) % 16),
            3,
            ['#ffce87', '#80a89b', '#dd8d6c'][i % 3],
          )
    } else {
      box(h, w * 0.13, 12, w * 0.74, 249, 8, '#fff3df')
      box(h, w * 0.16, 26, w * 0.68, 222, 6, '#98cdd4')
      disk(h, w * 0.69, 82, 37, 37, '#fff4ae')
      line(h, w * 0.5, 26, w * 0.5, 245, paper, 10)
      line(h, w * 0.16, 140, w * 0.84, 140, paper, 10)
    }
    head(j, w * (0.5 - 0.11 * dx), 195, w < 500 ? 0.93 : 1.08, a)
    box(h, 0, 335, w, 70, 0, '#112534ef')
    label(h, (j ? '黄衣' : '蓝衣') + '  ' + (c + 1) + ' 号', 22, 370, 30, C[j], 'left')
    label(h, word(a), w - 24, 370, 32, paper, 'right')
    h.restore()
  }
  function wide(k) {
    const [cx, cy] = point(route(k)),
      den = Math.hypot(cx, cy),
      rx = cy / den,
      ry = -cx / den
    const project = (x, y) => [360 + 0.86 * (x * rx + y * ry), 253 + (0.42 * (x * cx + y * cy)) / den]
    box(h, 0, 0, 720, 405, 0, '#243a45')
    for (let n = -360; n <= 360; n += 60) {
      line(h, ...project(n, -450), ...project(n, 450), '#d6e8d616', 2)
      line(h, ...project(-450, n), ...project(450, n), '#d6e8d616', 2)
    }
    h.beginPath()
    for (let [x, y] of [
      [-124, -109],
      [124, -109],
      [124, 109],
      [-124, 109],
    ])
      h.lineTo(...project(x, y))
    h.closePath()
    h.fillStyle = '#ce9563'
    h.fill()
    line(h, ...project(62, 20), ...project(101, -17), '#ad312e', 10)
    actor
      .map(([x, y], j) => [...project(x, y), j])
      .sort((a, b) => a[1] - b[1])
      .forEach(([x, y, j]) => {
        const sign = j ? -1 : 1,
          scale = 0.36 + 0.0006 * (y - 130),
          relX = cx - actor[j][0]
        disk(h, x, y, 62, 20, '#10202988')
        head(j, x, y - 126 * scale, scale, sign * rx, (sign * relX) / Math.hypot(relX, cy))
        box(h, x - 48, y + 10, 96, 40, 9, '#12202d')
        label(h, j ? '黄衣' : '蓝衣', x, y + 30, 25, C[j])
      })
    box(h, 0, 0, 720, 51, 0, '#12212bea')
    label(
      h,
      Math.abs(rx) < 0.13 ? '经过轴线，两人一前一后' : rx > 0 ? '蓝衣在左，黄衣在右' : '黄衣在左，蓝衣在右',
      360,
      26,
      26,
      mint,
    )
  }
  function draw() {
    const off = bridge ? 3.5 : 0
    let mid = null,
      title = ''
    if (overview || !ready()) {
      single(0, 360)
      h.save()
      h.translate(360, 0)
      single(1, 360)
      h.restore()
      line(h, 359, 0, 359, 405, '#13202a', 5)
      title = '两镜对照'
    } else if (time < shotLen) {
      single(0)
      title = '第一镜 · 借笔'
    } else if (time < shotLen + off) {
      mid = smooth((time - shotLen) / off)
      wide(mid)
      title = '连续绕拍 · 方位示意'
    } else {
      single(1)
      title = '第二镜 · 回应'
    }
    drawPlan(mid)
    q('Shot').textContent = title
    q('Time').textContent = overview ? '屏幕方向' : time.toFixed(1) + ' / ' + duration().toFixed(1) + ' 秒'
    q('Seek').value = Math.round((1000 * time) / duration())
  }
  function stop() {
    cancelAnimationFrame(id)
    id = 0
    q('Play').textContent = '▶ 连看'
  }
  function judge() {
    if (!ready()) return
    const flip = crossed(),
      same = cams[0] === cams[1]
    const good = [!flip && !same && !bridge, flip && !bridge, flip && bridge][level]
    if (!judged) {
      judged = true
      tries++
      if (good) done |= 1 << level
      save()
    }
    const ans = same
      ? '两个镜头用了同一个机位，转向另一人也能拍出相反视线。再试试同侧的另一个机位。'
      : flip
        ? bridge
          ? '连续双人镜头让你看到左右互换。最后的单人镜头接在新方位上，人物更容易辨认。'
          : '前后两人看向屏幕同一边。突然跨线会让对视关系变得含糊，想让人迷惑时也可以用。'
        : '两机位都在轴线' +
          (cams[0] < 3 ? '下' : '上') +
          '侧。蓝衣' +
          word(side(0, cams[0])).replace(/[ ←→]/g, '') +
          '，黄衣' +
          word(side(1, cams[1])).replace(/[ ←→]/g, '') +
          '，两道视线容易接起来。'
    const hint = good
      ? ''
      : level === 0
        ? '关掉绕拍，在同一排选两个不同机位。'
        : level === 1
          ? '把第二镜移到另一排，直接切。'
          : '试试两排各选一个，再打开连续绕拍。只插一个原侧双人镜头不能保证交代换边。'
    q('Result').classList.toggle('gold', !good)
    q('Result').textContent = (good ? '✓ 做到了。' : '再试一次。') + ans + hint
    progress()
  }
  function progress() {
    q('Progress').textContent =
      [0, 1, 2].filter((n) => done & (1 << n)).length + ' / 3 关　·　已试 ' + tries + ' 次'
    tasks.forEach(([text], j) => {
      let b = q('Missions').children[j]
      b.classList.toggle('sel', j === level)
      b.textContent = (done & (1 << j) ? '✓ ' : j + 1 + '　') + text
      b.setAttribute('aria-pressed', String(j === level))
    })
  }
  function update(persist = true) {
    stop()
    overview = true
    time = 0
    judged = false
    q('Move').disabled = ready() && cams[0] === cams[1]
    if (q('Move').disabled) bridge = false
    progress()
    q('Task').textContent = tasks[level][1]
    ;[q('One'), q('Two')].forEach((btn, j) => {
      btn.classList.toggle('sel', who === j)
      btn.setAttribute('aria-pressed', String(who === j))
      btn.querySelector('span').textContent =
        cams[j] === null ? '等待选机位' : cams[j] + 1 + ' 号　' + word(side(j, cams[j]))
    })
    q('Pick').textContent = who ? '点机位拍黄衣' : '点机位拍蓝衣'
    btns.forEach((btn, i) => {
      btn.dataset.on = cams.every((c) => c === i) ? 2 : cams.indexOf(i)
      btn.setAttribute('aria-pressed', String(cams.includes(i)))
    })
    ;[q('Cut'), q('Move')].forEach((btn, j) => {
      btn.classList.toggle('sel', !!j === bridge)
      btn.setAttribute('aria-pressed', String(!!j === bridge))
    })
    for (let b of [q('Play'), q('Seek'), q('Both')]) b.disabled = !ready()
    q('Result').classList.remove('gold')
    q('Result').textContent = ready()
      ? '先猜两人像不像在对视。点「连看」查看结果，也可以拖动时间条。'
      : '同桌两人一直互相看着。先点一个数字，再为另一人选机位。'
    if (persist) save()
    draw()
  }
  function tick(now) {
    if (!root.isConnected) return
    time = Math.min(duration(), (now - base) / 1000)
    draw()
    if (time >= duration()) {
      stop()
      judge()
    } else id = requestAnimationFrame(tick)
  }
  q('Play').onclick = () => {
    if (id) {
      stop()
      return
    }
    if (time >= duration() || overview) time = 0
    overview = false
    base = performance.now() - 1000 * time
    q('Play').textContent = 'Ⅱ 暂停'
    id = requestAnimationFrame(tick)
  }
  q('Seek').oninput = () => {
    stop()
    overview = false
    time = (Number(q('Seek').value) * duration()) / 1000
    draw()
    if (time >= duration() - 0.001) judge()
  }
  q('Both').onclick = () => {
    stop()
    overview = true
    time = 0
    draw()
  }
  q('Reset').onclick = () => {
    cams = [null, null]
    who = 0
    update()
  }
  q('One').onclick = () => {
    who = 0
    update(false)
  }
  q('Two').onclick = () => {
    who = 1
    update(false)
  }
  q('Cut').onclick = () => {
    bridge = false
    update()
  }
  q('Move').onclick = () => {
    bridge = true
    update()
  }
  btns.forEach((b, j) => {
    let [x, y] = point(angles[j])
    b.style.left = 50 + (100 * x) / 960 + '%'
    b.style.top = 50 + (100 * y) / 600 + '%'
    b.onclick = () => {
      cams[who] = j
      who = cams[0] === null ? 0 : 1
      update()
    }
  })
  function pick(j) {
    level = j
    update()
  }
  tasks.forEach((_, j) => {
    let b = document.createElement('button')
    b.onclick = () => pick(j)
    q('Missions').appendChild(b)
  })
  q('Next').onclick = () => pick((level + 1) % 3)
  update(false)
}

// 毕业片的七份工作记录。只存文字、视频元数据和复看片段状态，文件本身不进入进度。
const capstoneKit = (() => {
  const days = [24, 25, 26, 27, 28, 29, 30]
  const stories = {
    24: [
      '定下故事',
      '拿身边的小选择试两个结尾，再选一个你愿意拍的。',
      [
        ['pitch', '一句话提案', '谁想要什么？遇到什么阻碍？最后怎么选？'],
        ['turn', '同一件事，两种结尾', '她独自拿走，或者掰开分给对方。你选哪一个，为什么？'],
        ['script', '初稿和试读时长', '写下稿件位置、读完用了多久、删哪场能更紧凑。'],
        ['people', '资源清单', '地点、演员、关键道具。哪项还没落实，备选是什么？'],
      ],
    ],
    25: [
      '试拍转折',
      '试演四次。先换位置，再只换演法。请人用一句话复述谁在让谁。',
      [
        ['risk', '最担心别人误会的一刻', '例如，想演客气，别人却以为在争抢。'],
        ['test', '两种走位 × 两种演法', '各留一条约 30 秒的试拍。写下走位、表演口令和版本号。'],
        ['choice', '看完留下哪一条', '用一次复述或静音自查说明理由。还缺哪个备用镜头或声音？'],
        ['schedule', '定稿、分镜和五天安排', '记版本与位置。哪天拍哪场，哪天剪辑、试映、补拍和导出？'],
      ],
    ],
    26: [
      '交出开场',
      '让第一次看的人说出谁在哪里、想干什么。只用首镜比较三种开法。',
      [
        ['openings', '三个开头，选哪个', '从人、物件、环境各开始一次。留下哪幅画，放弃什么？'],
        ['space', '空间和完整动作', '画下机位和人物位置。谁从哪边进？完整拍到哪个动作？'],
        ['match', '接镜凭据', '留一张连续性照片。手里拿什么、看向哪边，屋里有什么声音？'],
        ['rough', '开头粗剪', '版本和位置。第几秒观众有理由开始等下一步？'],
      ],
    ],
    27: [
      '完成核心戏',
      '先让演员从头演一遍。第二遍只换一句能执行的动作口令。',
      [
        ['task', '人物此刻要什么', '她想办成什么？另一人挡在哪里？'],
        ['direction', '给演员的两条口令', '同一个动作分别收住和放开。具体到哪个字、哪只手。'],
        ['answer', '听的人什么时候回应', '静音看一次，第几秒、哪个动作让你觉得决定成立？'],
        ['pick', '主表演与备选', '记录完整一条、反应或手部补拍的编号，哪条进了转折试剪？'],
      ],
    ],
    28: [
      '连成初剪',
      '把开场和末镜摆在一起。拍一个早停的结尾，再加一个反应。',
      [
        ['echo', '首镜和末镜', '开头想让人问什么？最后用哪个动作回应？'],
        ['ends', '两种收尾', '一版停在选择落定，一版多留一眼。你想让人最后记住什么？'],
        ['v1', '完整初剪', '版本、位置与片长。关掉音乐从头看到尾。'],
        ['gap', '第一次没跟上的地方', '记下时间和少了哪条信息。若看懂了，记最早走神的地方。'],
      ],
    ],
    29: [
      '用试映改一刀',
      '先写预判再放片。第 8 节分别记初看者原话和自己的观察，这里会一起带回。',
      [
        ['p1', '预判一 · 开头', '第几秒，观众会问什么？'],
        ['p2', '预判二 · 转折', '第几秒，他会凭哪个动作改主意？'],
        ['p3', '预判三 · 结尾', '最后一个画面，会让他记住谁或什么？'],
        ['versions', '留住前后两版', '两次剪辑各叫什么？旧版保存在何处？'],
      ],
    ],
    30: [
      '交片与首映',
      '选自己的 2–5 分钟短片，完整看一遍。试着用一个备选镜头回答首映提问。',
      [
        ['defend', '首映答问', '主线、表演和声音各挑一处取舍。换一种拍法会失去什么？'],
        ['growth', '和第一天的杯子戏对照', '各挑三镜。从哪三个地方看出自己的进步？'],
        ['archive', '交付清单', '注明成片、剧本、分镜、声音与备份放在哪里。'],
        ['next', '下次怎么试', '还没解决哪个问题？下一部想用什么画面开场？'],
      ],
    ],
  }
  const manual = [
    ['where', '成片名称或外部位置', '例如，毕业片／清晨终版.mp4'],
    ['seconds', '时长（秒）', '2–5 分钟，填 120 到 300'],
  ]
  const txt = (x, n = 1400) =>
    typeof x === 'string' ? x.substring(0, n).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '') : ''
  const obj = (x) => (x !== null && typeof x === 'object' && !Array.isArray(x) ? x : {})
  const own = (o, k) => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined)
  const valid = (i) => days.includes(i)
  const clean = (i, input) => {
    const raw = obj(input),
      video = obj(own(raw, 'video')),
      source = obj(own(raw, 'fields')),
      fields = {}
    if (valid(i))
      for (const [k] of [...stories[i][2], ...(i === 30 ? manual : [])])
        fields[k] = txt(own(source, k), k === 'seconds' ? 10 : 1400)
    const name = i === 30 ? txt(own(video, 'name'), 260).trim() : '',
      n = own(video, 'duration')
    const duration = name && Number.isFinite(n) && n > 0 && n < 86400 ? n : 0
    return {
      v: 1,
      fields,
      mode: i === 30 && own(raw, 'mode') === 'report' ? 'report' : 'local',
      video: { name: duration ? name : '', duration, seen: duration > 0 && own(video, 'seen') === true },
      checked: i === 30 && own(raw, 'checked') === true,
    }
  }
  const take = (i) => clean(i, rec(i).cap)
  const noteOf = (i, key) => txt(own(obj(rec(i).txt), key)).trim()
  const review = () => [
    ['初看者原话', noteOf(29, 'viewer')],
    ['独自复看', noteOf(29, 'heard')],
    ['本次改动', noteOf(29, 'fix')],
    ['再放一次', noteOf(29, 'change')],
  ]
  const lengthOf = (x) =>
    x.mode === 'local'
      ? x.video.duration
      : /^\d+(?:\.\d+)?$/.test(x.fields.seconds.trim())
        ? +x.fields.seconds
        : 0
  const inRange = (n) => n >= 120 && n <= 300
  const duration = (n) => Math.floor(n / 60) + ' 分 ' + Number((n % 60).toFixed(2)) + ' 秒'
  const required = (i, x) => {
    if (i !== 30) return ''
    const n = lengthOf(x)
    if (x.mode === 'local' && !x.video.name) return '选自己的成片，或切换到「在别处看过」填入成片记录。'
    if (x.mode === 'report' && !x.fields.where.trim()) return '写下成片名或保存位置，方便回看。'
    if (!n) return '填写有效的秒数，例如 165。'
    if (!inRange(n)) return '这版时长超出 2–5 分钟的练习范围。记录已保留，可以另试一版。'
    if (x.mode === 'local' && !x.video.seen) return '从开头完整放到片尾。若已在剪辑软件通看，可改用自报。'
    if (x.mode === 'report' && !x.checked) return '在别处从头通看到片尾后，再勾选通看声明。'
    return ''
  }
  function status(i) {
    if (!valid(i)) return { done: false, summary: '', proof: '' }
    const x = take(i),
      todo = stories[i][2].filter(([k]) => !x.fields[k].trim())
    let proof = required(i, x)
    if (!proof && todo.length) proof = '还缺「' + todo[0][1] + '」。'
    if (!proof && i === 29) {
      let [[, viewer], [, alone], [, fix], [, change]] = review()
      if (!viewer && !alone) proof = '到第 8 节记下一条初看者原话，或单独标明自查。'
      else if (!fix || !change) proof = '到第 8 节记下改了什么，以及再放一次的结果。'
    }
    if (proof)
      return {
        done: false,
        summary: i === 30 && lengthOf(x) > 0 ? '交片待补' : todo.length === 4 ? '待记录' : '记录中',
        proof,
      }
    if (i === 29) {
      let viewer = noteOf(29, 'viewer')
      return {
        done: true,
        summary: viewer ? '初看反馈已记' : '自查已记',
        proof: viewer
          ? '已有初看者原话和复剪记录。再听一位新观众怎么说。'
          : '这是个人复看结果。首次观看的感受还需要另找观众。',
      }
    }
    if (i === 30)
      return x.mode === 'local'
        ? {
            done: true,
            summary: '本机通看记录',
            proof: '已记录播放器通看片长 ' + duration(lengthOf(x)) + '，视频由你保管。',
          }
        : {
            done: true,
            summary: '外部通看自报',
            proof: '自报时长 ' + duration(lengthOf(x)) + '，课堂未读取外部视频。',
          }
    return {
      done: true,
      summary: '阶段已记',
      proof: [
        '带着两个结局试拍最难的一刻。',
        '按试拍结果锁定拍摄顺序。',
        '对照开场，把方向接到下一场。',
        '用试剪核对决定成立的时刻。',
        '留一份原剪，准备盲看。',
      ][i - 24],
    }
  }
  function lines(i, x) {
    const a = stories[i][2].filter(([k]) => x.fields[k].trim()).map(([k, name]) => [name, x.fields[k].trim()])
    if (i === 29) a.push(...review().filter((x) => x[1]))
    if (i === 30) {
      if (x.mode === 'local' && x.video.name)
        a.unshift([
          '本地选片记录',
          x.video.name +
            '　' +
            duration(x.video.duration) +
            '　' +
            (x.video.seen ? '播放器已记录通看' : '尚未通看'),
        ])
      if (x.mode === 'report' && (x.fields.where || x.fields.seconds))
        a.unshift([
          '外部自报',
          x.fields.where +
            '　' +
            (lengthOf(x) ? duration(lengthOf(x)) : '时长待填') +
            '　' +
            (x.checked ? '自报通看' : '尚未确认'),
        ])
    }
    return a
  }
  // Handwritten content stays plain in Markdown exports, including when restored from a shared backup.
  function record(i) {
    if (!valid(i)) return ''
    const rows = lines(i, take(i)),
      s = status(i)
    if (!rows.length) return ''
    const plain = (v) =>
      v
        .replace(/[<>]/g, (c) => (c === '<' ? '＜' : '＞'))
        .replace(/\]\(/g, '］（')
        .replace(/\n/g, '\n　')
    return [
      '毕业片 · ' + stories[i][0] + '　' + s.summary,
      ...rows.map(([k, v]) => k + '　' + plain(v)),
      s.proof,
    ].join('\n')
  }
  function field(x, [k, label, hint]) {
    const attrs =
      'data-cap-field="' +
      k +
      '" id="cap-' +
      k +
      '" maxlength="' +
      (k === 'seconds' ? 10 : 1400) +
      '" placeholder="' +
      esc(hint) +
      '"'
    return (
      '<label class="field">' +
      label +
      (k === 'seconds' || k === 'where'
        ? '<input type="text" ' +
          (k === 'seconds' ? 'inputmode="decimal" ' : '') +
          attrs +
          ' value="' +
          esc(x.fields[k]) +
          '">'
        : '<textarea rows="2" ' + attrs + '>' + esc(x.fields[k]) + '</textarea>') +
      '</label>'
    )
  }
  function videoBlock(x) {
    return (
      '<div class="mt" id="cap-film"><div class="row"><button type="button" class="s" data-cap-mode="local">在这里放片</button><button type="button" class="s" data-cap-mode="report">在别处看过</button></div>' +
      '<div id="cap-local" class="mt"><div class="row"><button class="primary" id="cap-pick" type="button">选择我的成片</button><input id="cap-file" type="file" accept="video/*" hidden><small>仅本地播放。进度只保留片名、时长和是否通看。</small></div>' +
      '<p id="cap-meta" class="note paper"></p><div id="cap-player"></div><p role="status" id="cap-message" class="note"></p></div>' +
      '<div id="cap-report" hidden><div class="grid2 tight">' +
      manual.map((q) => field(x, q)).join('') +
      '</div>' +
      '<label class="tick mt"><input type="checkbox" id="cap-checked" ' +
      (x.checked ? 'checked' : '') +
      '><span>我已在别处从头看到片尾，核对了声音、画面和结尾。</span></label><small>会标记为个人自报。填写的名称或位置只作文字记录。</small></div></div>'
    )
  }
  function drawRows(i) {
    return days
      .map((j) => {
        const a = lines(j, take(j)),
          s = status(j)
        return (
          '<div class="focusLine" style="flex-wrap:wrap"><div style="flex:1;min-width:0;overflow-wrap:anywhere"><b>' +
          j +
          '　' +
          stories[j][0] +
          '</b>　<span class="' +
          (s.done ? 'mint' : 'muted') +
          '">' +
          s.summary +
          '</span>' +
          '<div class="note">' +
          esc(s.proof) +
          '</div>' +
          (a.length
            ? '<details><summary>看记录 · ' +
              a.length +
              ' 项</summary>' +
              a
                .map(([k, t]) => '<p class="paper note"><strong>' + esc(k) + '</strong>　' + esc(t) + '</p>')
                .join('') +
              '</details>'
            : '') +
          '</div>' +
          (i === j ? '<small>今天</small>' : B('section', '去第 ' + j + ' 天', j + '-6', 's')) +
          '</div>'
        )
      })
      .join('')
  }
  function html(i) {
    if (!valid(i)) return ''
    const [title, task, fields] = stories[i],
      x = take(i),
      prev = i > 24 ? lines(i - 1, take(i - 1)) : []
    return (
      '<section class="panel gap" id="cap-stage" data-cap-day="' +
      i +
      '"><div class="bar"><div><div class="meta">我的毕业片　/　' +
      (i - 23) +
      ' · 7</div><h3 class="mt">' +
      title +
      '</h3></div><strong id="cap-status"></strong></div><p class="txt">' +
      task +
      '</p>' +
      (prev.length
        ? '<details><summary>对照上一天的决定</summary>' +
          prev
            .map(
              ([name, val]) =>
                '<p class="paper note"><strong>' + esc(name) + '</strong>　' + esc(val) + '</p>',
            )
            .join('') +
          '</details>'
        : '') +
      (i === 30 ? videoBlock(x) : '') +
      '<div class="grid2 tight">' +
      fields.map((q) => field(x, q)).join('') +
      '</div>' +
      '<div class="row mt">' +
      (i === 24 && noteOf(24, 'idea')
        ? '<button class="s" type="button" id="cap-use-idea">用上面的选题填入提案</button>'
        : '') +
      (i === 29 ? B('section', '去第 8 节记试映', i + '-7', 's') : '') +
      '<span class="note" id="cap-proof" role="status"></span></div>' +
      '<details class="mt" id="cap-history"><summary id="cap-total">查看七天成果</summary><p class="note">这里汇总你留下的作品记录。课堂进度单独统计。课内短示范供练习，个人毕业片由你创作。</p><div id="cap-rows"></div></details></section>'
    )
  }
  function bind(i) {
    if (!valid(i)) return
    const box = document.getElementById('cap-stage')
    if (!box || +box.dataset.capDay !== i || box.dataset.capBound) return
    box.dataset.capBound = '1'
    const get = (k) => box.querySelector('#cap-' + k),
      many = (q) => Array.from(box.querySelectorAll(q))
    const z = rec(i),
      x = take(i)
    let live = null,
      loading = null,
      last = '',
      disposed = false
    const alive = () => box.isConnected && !disposed && z === rec(i)
    function refresh(saveNow = true) {
      if (!alive()) return
      if (saveNow) {
        z.cap = clean(i, x)
        sync()
      }
      const info = status(i),
        total = days.filter((j) => status(j).done).length
      get('status').textContent = info.summary
      get('proof').textContent = info.proof
      get('total').textContent = '七天成果与证据　' + total + ' / 7 阶段已记'
      if (get('history').open) get('rows').innerHTML = drawRows(i)
      if (i === 24 && get('use-idea')) get('use-idea').disabled = !!x.fields.pitch.trim()
      if (i !== 30) return
      get('report').hidden = x.mode !== 'report'
      get('local').hidden = x.mode !== 'local'
      many('[data-cap-mode]').forEach((b) => {
        let on = b.dataset.capMode === x.mode
        b.classList.toggle('sel', on)
        b.setAttribute('aria-pressed', on)
      })
      const m = x.video
      get('meta').textContent = m.name
        ? m.name +
          '　' +
          duration(m.duration) +
          '　' +
          (m.seen ? '已留通看记录。' : '尚未记录通看。') +
          (live ? '' : '再次播放请重新选片。')
        : '在这里播放自己的影片，或切换到外部通看自报。'
      get('checked').checked = x.checked
    }
    get('history').ontoggle = () => {
      if (get('history').open) get('rows').innerHTML = drawRows(i)
    }
    many('[data-cap-field]').forEach((field) => {
      field.oninput = () => {
        const k = field.dataset.capField
        if (!Object.prototype.hasOwnProperty.call(x.fields, k)) return
        x.fields[k] = field.value
        if (k === 'where' || k === 'seconds') x.checked = false
        refresh()
      }
    })
    if (i === 24 && get('use-idea'))
      get('use-idea').onclick = () => {
        if (x.fields.pitch.trim()) return
        get('pitch').value = x.fields.pitch = noteOf(24, 'idea')
        refresh()
      }
    if (i !== 30) {
      refresh(false)
      return
    }
    function release(o) {
      if (!o) return
      o.el.onloadedmetadata = o.el.onended = o.el.onerror = o.el.ontimeupdate = null
      o.el.pause()
      o.el.removeAttribute('src')
      o.el.load()
      URL.revokeObjectURL(o.url)
    }
    const dispose = () => {
      if (disposed) return
      disposed = true
      release(loading)
      release(live)
      loading = live = null
      observer.disconnect()
    }
    const observer = new MutationObserver(() => {
      if (!box.isConnected) dispose()
    })
    observer.observe(document.body, { childList: true, subtree: true })
    many('[data-cap-mode]').forEach(
      (b) =>
        (b.onclick = () => {
          if (b.dataset.capMode !== 'local') {
            if (live) live.el.pause()
            release(loading)
            loading = null
          }
          x.mode = b.dataset.capMode === 'report' ? 'report' : 'local'
          refresh()
        }),
    )
    get('checked').onchange = (e) => {
      x.checked = e.target.checked
      refresh()
    }
    get('pick').onclick = () => get('file').click()
    get('file').onchange = (e) => {
      const file = e.target.files?.[0]
      e.target.value = ''
      if (!file || !alive()) return
      release(loading)
      loading = null
      const msg = (s) => {
        if (alive() && get('message').textContent !== s) get('message').textContent = s
      }
      const el = document.createElement('video')
      el.controls = true
      el.playsInline = true
      el.preload = 'metadata'
      const obj = { el, url: URL.createObjectURL(file) }
      loading = obj
      msg('正在读取本地片长…')
      el.onerror = () => {
        if (loading === obj) {
          release(loading)
          loading = null
          msg('没能读取这个文件。原记录仍在，可以换一个视频或用外部通看自报。')
        } else if (live === obj) msg('浏览器没有播完这份文件。请重新选择，或在其他播放器通看后自报。')
      }
      el.onloadedmetadata = () => {
        if (loading !== obj || !alive()) return
        let n = el.duration
        if (!Number.isFinite(n) || n <= 0 || n >= 86400) {
          el.onerror()
          return
        }
        release(live)
        live = obj
        loading = null
        x.video = { name: txt(file.name, 260).trim() || '未命名短片', duration: n, seen: false }
        get('player').replaceChildren(el)
        last = ''
        refresh()
        msg('按播放键从头观看。拖动跳过的部分需要补看。')
      }
      function watched() {
        let start = 0
        for (let a = 0; a < el.played.length; a++) {
          if (el.played.start(a) > start + 0.16) break
          start = el.played.end(a)
        }
        return start
      }
      el.ontimeupdate = () => {
        if (live !== obj || x.video.seen || !alive()) return
        let tip = '从片头已连续看到 ' + duration(Math.floor(watched())) + '。'
        if (last !== tip) {
          msg(tip)
          last = tip
        }
      }
      el.onended = () => {
        if (live !== obj || !alive()) return
        if (watched() >= el.duration - 0.25) {
          x.video.seen = true
          refresh()
          msg('已播到片尾，保存了本地通看记录。')
        } else
          msg(
            '中间还有跳过的片段。请从 ' +
              duration(Math.floor(watched())) +
              ' 补看到结尾，或选择外部通看自报。',
          )
      }
      el.src = obj.url
    }
    refresh(false)
  }
  return { html, bind, record, status, clean }
})()
function capstoneHtml(i) {
  return capstoneKit.html(i)
}
function capstoneBind(i) {
  capstoneKit.bind(i)
}
function capstoneRecord(i) {
  return capstoneKit.record(i)
}
function capstoneStatus(i) {
  return capstoneKit.status(i)
}
export function missingProduction() {
  return DAYS.slice(23).find((day) => !capstoneStatus(day).done)
}
function capstoneClean(i, raw) {
  return capstoneKit.clean(i, raw)
}
const samples = {
  10: [
    '甲把礼物递过来。「喜欢吗？」乙试戴，帽子卡住。「真合适。」',
    '甲要得到明确的答复。乙想让甲放心，又不想戴着它走。',
    '甲临时多问一句「那就戴着走吧？」看乙会换什么办法。',
  ],
  11: [
    '店员把读卡器推来。客人递卡。读卡器亮红灯。店员伸出手。',
    '店员想帮他快点结账。客人不愿别人接手，怕露出自己的失误。',
    '店员第二遍不伸手，只盯着卡看。观察客人是否改变翻卡的时机。',
  ],
  12: [
    '有人按下倒计时。「快，拍了！」中间的人发现伙伴还没靠拢。',
    '想赶上快门，又得叫近同伴。对方没看见提醒。',
    '让搭档在第四声才转头，别事先告诉发出提醒的人。',
  ],
  15: [
    '桌上摆好两只杯子。敲门。主人去开门，走廊没人。他回到桌边。',
    '他为谁摆杯子？先让演员各给一个解释，再挑一条能用动作验证的。',
    '第二遍等门口安静下来才回头。保留敲门声，别同时改光。',
  ],
  17: [
    '甲「伞能借我吗？」乙「拿去吧。」窗外雨声变大。甲伸手，乙还握着伞。',
    '甲想赶在迟到前走。乙想帮忙，自己也得出门。雨势使两人的打算冲突。',
    '让甲把催促换成后退一步。乙还要不要收回雨伞？两遍保留同一条开场对白。',
  ],
  24: [
    '柜台只剩一只面包。两个人都说「要这个」。店员等着。',
    '双方想得到最后一份。先列独拿、相让两个结局，再选一次有代价的决定。',
    '读自己的剧本。每人只说一条亲眼能看见的事实，再说一条对动机的猜测。',
  ],
  25: [
    '两只手同时伸出。她把面包拖近。他抽回手。她把面包推回中间。',
    '想留下早餐，又不想显得没礼貌。哪一下从争抢变成让步？',
    '两人先隔桌，后并排。每种位置都试立刻推回与等对方缩手再推。',
  ],
  27: [
    '她把面包拿向自己。对面递来一只空盘。她看向对方，掰开面包。',
    '谁能改变谁的决定？递盘的人试着给对方留面子。',
    '第二遍不要催，递盘到一半就停。让演员自己决定怎样回应。',
  ],
}
function workshop(i) {
  let a = samples[i]
  if (!a) return ''
  return `<details class="mt panel"><summary>围读与排练　·　练习小剧本</summary>
 <p class="info mt">${a[0]}</p>
 <p class=txt>第一遍，先听演员读完。把能看见或听见的事实圈出来。第二遍问两人各想从对方那里得到什么，在哪一步改了办法。独练可分两次录自己。</p>
 <details><summary>说完自己的判断，再看一种解读</summary><p class=txt>${a[1]}</p></details>
 <p class=note>再演一条　${a[2]}</p>${note('rehearsal', '搭档这一遍改变了什么？', '写下触发动作、对方的反应和你准备撤掉的一句指令。')}</details>`
}
function trainingCard() {
  const [aim, cue, check, trap, again, other] = standards[d - 1],
    contact = [2, 3, 4, 5, 20, 22, 26].includes(d)
      ? '摄影'
      : [7, 8, 9, 13, 21, 28, 30].includes(d)
        ? '剪辑'
        : [23].includes(d)
          ? '声音'
          : [16, 24].includes(d)
            ? '编剧'
            : d > 28
              ? '试映主持人'
              : '演员'
  return `<section class=panel><div class=bar><span class=meta>开拍前　/　给${contact}选一句指令</span><small>搭档可换成自己扮演或动画角色</small></div>
 <h3 class=mt>${aim}</h3><div class="grid2 mt">${(d % 3 === 1 || d % 5 === 3 ? [cue, other] : [other, cue]).map((msg, n) => `<button style="text-align:left" data-brief="${msg === cue ? 1 : 0}">${'AB'[n]}　${msg}</button>`).join('')}</div><div id=briefReply></div>
 ${workshop(d)}
 <details class=mt><summary>换成我的作品　·　再拍一次</summary><p class=note>从你做过的动画或自拍里截取 10–30 秒，标出动作起止、视线、切点和声响。复用原素材，保留一份原剪。只换今天练的这一项，再盲放给别人。</p>
 ${note('brief', '给搭档或动画师的一句话', '在什么动作开始时，给谁看什么，等到哪一下再切？')}
 <div class="info mt">没合适的旧片就试试　${again}</div></details></section>`
}
function revealReply(selector) {
  const reply = document.querySelector(selector)
  if (!reply) return
  const bounds = reply.getBoundingClientRect()
  if (bounds.top < 0 || bounds.bottom > innerHeight - 95) reply.scrollIntoView({ block: 'center' })
}
function bindTraining() {
  const [aim, cue, check, trap] = standards[d - 1]
  function response() {
    const n = R.checks.brief
    all('[data-brief]').forEach((t) => t.classList.toggle('sel', +t.dataset.brief === n))
    $('briefReply').innerHTML = [0, 1].includes(n)
      ? `<div class="info mt ${n ? '' : 'gold'}">${n ? '这个方案更便于检验今天的目标。' : '再想一想。' + trap + ' 试试另一句。'}<br>验收办法　${check}</div>`
      : ''
  }
  all('[data-brief]').forEach(
    (t) =>
      (t.onclick = () => {
        R.checks.brief = +t.dataset.brief
        response()
        sync()
        revealReply('#briefReply')
      }),
  )
  response()
}
function openStages() {
  popup(
    '毕业片　/　我的七份记录',
    `<p class=note>最后一周，跟着「第二份早餐」的几种拍法，完成你自己的一件生活小事。表单记录制作过程，不能自动判断表演与叙事质量。</p>
 ${DAYS.slice(23)
   .map((i) => {
     let s = capstoneStatus(i)
     return `<div class="panel mt"><div class=bar><h3>${pad(i)}　${month[i - 1][0]}</h3>${B('section', s.summary + '　→', i + '-6', s.done ? 's sel' : 's')}</div><p class=note>${esc(s.proof)}</p><small>${month[i - 1][6]}</small></div>`
   })
   .join('')}`,
  )
}
function openAudit() {
  popup(
    '这套课能练到哪一步？',
    `<div class=info>适合有制作经验、要系统练导演基本功的人。目标是独立排、拍、剪一场让人看懂的戏，再完成一部 2–5 分钟原创短片。完成记录只说明做过练习。</div>
 <p class=txt>选镜题按题目给定的目标判断。请全部订正，再写依据。首答单独保留。每日实作要留下验证记录，第 9、15、23、30 天还要完成换场复测。只有自查的项目另标待试映。每天 6–8 小时包含拍、剪、排练与重做。</p>
 <h3>每阶段做一次陌生题</h3>
 ${[
   ['09', '赶上电梯', '静音看，初看者能否复述动作顺序？让他再指出哪一步最急。'],
   ['15', '多摆一副碗筷', '不报情绪名，看看观众能指出哪个动作让他感到好笑、紧张或失落。'],
   ['23', '电梯外的脚步', '听声和静音各一次。声音、观众察觉和人物可见反应各在何时？哪些是推测？'],
   ['30', '个人首映', '给出剧本、试拍、原剪和改剪。用一个切点、一次演员回应和一条声响说明取舍。'],
 ]
   .map(
     ([i, t, q]) =>
       `<div class="panel mt"><div class=bar><b>第 ${i} 天　${t}</b>${B('section', '去复测', Number(i) + '-7', 's')}</div><p class=note>${q}</p></div>`,
   )
   .join('')}
 <p class=txt>判断是否学会，看三件事。能指出画面里的根据，能只改一项复拍，换个场景仍能奏效。若只有自查，保留待验证的结论。实际带演员、剧组协作、长片结构及专业调色与混录还要另练。</p>
 <details open><summary>逐日核查　/　容易误学的地方与验收法</summary>
 ${DAYS.map((i) => `<details class=mt><summary>第 ${pad(i)} 天　${month[i - 1][0]}</summary><p class=txt>${standards[i - 1][3]}</p><p class=info>${standards[i - 1][2]}</p><p class=note>复练　${standards[i - 1][4]}</p>${B('contents', '进入今天的课 →', i, 's')}</details>`).join('')}</details>
 <h3 class=gap>对照资料</h3><small>课程作者自审，未获院校认证或教师逐片评阅。下列参考链接按需联网打开。</small>
 ${sources.map(([name, url, reason]) => `<p class=txt><a style="color:var(--mint)" href="${url}" target="_blank" rel="noopener noreferrer">${name} ↗</a><br><small>${reason}</small></p>`).join('')}`,
  )
}

function practiceTasks(i, j) {
  const c = S[i],
    p = month[i - 1],
    a = standards[i - 1]
  return [
    [
      '头一遍不看解说，在最在意的一刻打点。',
      '生活里按平常速度做一次「' + c.scene + '」中的关键动作。',
      '问自己打点时看到了什么，哪部分是后来猜的。',
    ],
    [
      '完整看示范，再分别暂停四个动作。',
      '在自己的练习片或现场做一次观察。' + p[2],
      '照着最有用的两个画面拍两张对照图，自己说清选择理由。',
    ],
    ['先逐帧看一处差异，换版时固定在同一秒。', p[3], '用同一时刻的两张图或两段声音，说清牺牲了什么。'],
    [
      '先排示范的动作卡。',
      '把自己的动作拆成纸卡，抽掉一张，试着演两遍。',
      '加回缺的一步，复排后请搭档或自己指出原因和结果。',
    ],
    [
      '带着每题目标先作答，回看一条完整素材。',
      '挑一道错题或最犹豫的一题，换个意图，试着让另一个选项成立。',
      '为新意图拍一张验证照，或录一条环境声。',
    ],
    [
      '先凭感觉保存两版，分别放一遍。',
      '找出改变意图的一刀，前后挪动四帧，再检查接点的动作与声音。',
      '回看自己的旧作，按今天的意图另存一次短改剪。',
    ],
    ['给搭档选指令，写镜头卡，排一次完整表演。', p[4], '撤景前对照交付物补缺，留时间整理原片与版本名。'],
    [
      '先做预测。' + p[5],
      a[2] + ' 根据结果只改一处，再放一遍。',
      '换一道生活题试试。' + a[4] + ' 记录复练结果和未解决的问题。',
    ],
  ][j]
}
// The learner records what another person could reconstruct. No machine grading.
const tests = {
  9: [
    '赶上快关门的电梯',
    '只放一遍无声画面。请对方说说谁帮了谁、做了什么，哪一步最急。',
    [
      ['分不清谁在哪里', '先把两人和按键放在同框中，确认视线方向再拍近。', 4, 2],
      ['看懂位置，漏看按键', '用按下去这一帧做参照，两边各试挪四帧。', 7, 5],
      ['看懂了，但没觉得急', '留住按键，先删等待，比较动作间的空隙。', 9, 5],
    ],
  ],
  15: [
    '多摆出一副碗筷，等一会儿又收走',
    '不要问「你难过吗」。问他在等谁，哪一下让你这样想。',
    [
      ['只看见摆碗，不知道在等人', '加一次向门外确认的动作，把结果留给观众猜。', 6, 6],
      ['演员只会做表情', '给演员一个对象和一个目的。先让他试着别被发现。', 11, 6],
      ['他说对了情绪，指出不了根据', '固定其他条件，只改收碗前的停顿，再问一次。', 14, 2],
    ],
  ],
  23: [
    '屋内等人，电梯到站后只有脚步远去',
    '分别让两人只听和只看。问他们门外发生了什么、何时察觉、屋里的人何时出现可见反应。',
    [
      ['听不出人在接近还是离开', '先只用脚步试响度渐变，避开对白最重要的字。', 23, 2],
      ['无法判断谁先知道', '写下眼神、声音、门口出现的先后顺序，试一次更换视点。', 19, 2],
      ['看懂开头，没看懂转折', '给停手的动作一个明确的触发声，再留一拍反应。', 17, 6],
    ],
  ],
  30: [
    '拿一条删掉的素材替换成片中的一镜',
    '请没看过的人复述欲望、阻力、选择和后果。拿出首日作品与改剪，解释一处取舍。',
    [
      ['复述不了主角为什么改主意', '找出决定前新增的事实，先补这一处再试映。', 27, 6],
      ['能复述，但场面太碎', '抽去反复交代的细节，试着用一段完整表演撑住转折。', 20, 6],
      ['观众只记住字幕的解释', '关字幕试放，再将一个解释换成动作或声音。', 18, 6],
    ],
  ],
}
function examHtml(i) {
  if (!tests[i]) return ''
  const [title, ask, problems] = tests[i],
    k = R.checks.diagnosis
  const options = [...problems, ['能复述，也能指出具体依据'], ['暂时只有我自己看过']]
  return `<section class="panel gap" id=exam><div class=meta>阶段复测　/　换个场景</div><h3 class=mt>${title}</h3><p>${ask}</p><div class="row mt">${options.map(([a, b, day, j], n) => `<button class="s ${n === k ? 'sel' : ''}" data-exam="${n}">${a}</button>`).join('')}</div><div class=mt id=prescription></div>${note('checkpoint', '复测依据 · 哪一版的哪一秒？', '作品名、改变的条件、看见或听见的证据、保留的代价。')}
 <div id="screenProof">${note('screenQuote', '复测初看者原话 · 不提前解释', '先让对方复述，再追问依据。独自复看请选择上方的自查。')}</div>
 ${i === 30 ? `<hr class=rule><h3>毕业片取舍 · 三处时间码</h3><p class=note>请选片内三个不同的时刻，用“分:秒 选择与影响”记录。最后核对下方的七份毕业片记录。</p>${craft.map((n, j) => note('timecode' + j, n + ' · 时间码与取舍', ['00:26 她把盘收回，使对方停手', '01:05 先响脚步，观众比她早一步警觉', '01:32 保留对视，舍掉多余的解释'][j])).join('')}${note('keepReason', '哪条建议你决定不采纳？', '我保留了哪处差异？它服务于什么意图？')}` : ''}
 <small>自查可记录复测，进度页会标明待试映。这里只核对证据是否齐全，作品质量请由观众和指导者判断。</small></section>`
}
function examBind(i) {
  if (!tests[i]) return
  const z = R
  const steps = tests[i][2]
  function select(k) {
    all('[data-exam]').forEach((b, n) => b.classList.toggle('sel', n === k))
    $('screenProof').hidden = !Number.isInteger(k) || k === 4
    let item = Number.isInteger(k) ? steps[k] : null
    if (k === 3) item = ['', '换一个情境再看能否成立。保留对方指出的那一帧和原话。']
    if (k === 4) item = ['', '保留自查结果。等有新观众时，再核对他没有听过提示的回答。']
    $('prescription').innerHTML = item
      ? `<div class=info>${item[1]}　${item[2] ? B('section', '回第 ' + item[2] + ' 天重练 →', item[2] + '-' + item[3], 's') : ''}</div>`
      : ''
  }
  all('[data-exam]').forEach(
    (b, n) =>
      (b.onclick = () => {
        z.checks.diagnosis = n
        z.txt.diagnosis = b.textContent
        select(n)
        sync()
      }),
  )
  select(z.checks.diagnosis)
}
const headings = {
  whyCut: '选镜依据',
  screenQuote: '复测原话',
  timecode0: '表演时间码',
  timecode1: '声音时间码',
  timecode2: '剪辑时间码',
  keepReason: '保留理由',
  diagnosis: '复测判断',
  checkpoint: '复测依据',
  first: '第一眼',
  diff: '对照发现',
  edit: '剪辑取舍',
  take: '拍摄成果',
  expect: '试映预测',
  heard: '自查记录',
  viewer: '初看者原话',
  brief: '现场口令',
  rehearsal: '排练变化',
  transfer: '复练结果',
  fix: '修改',
  change: '复看结果',
  idea: '毕业选题',
}
function journal(i) {
  let z = rec(i),
    x = month[i - 1]
  let a = [
    '## 第 ' + pad(i) + ' 天　' + x[0],
    count(i) + '/8 节　主动计时 ' + minutesSpent(i) + ' 分钟',
    ...gates(i).map((s, j) => '- [' + (s ? 'x' : ' ') + '] ' + (i === 1 ? firstLabel : labels)[j]),
  ]
  const record = i === 1 ? read(dayKey) : z
  const score = results(i, record)
  a.push(
    '首次答对 ' +
      score.firstRight +
      ' / 已答 ' +
      score.attempted +
      '　订正后 ' +
      score.right +
      ' / ' +
      score.total,
  )
  score.prior.forEach((label, n) => {
    if (label) a.push('旧版留档 · 第 ' + (n + 1) + ' 题　' + label)
  })
  a.push(
    '复练　' + guide.days[i].transfer,
    ...guide.days[i].refs.map((id) => guide.refs[id].title + '　' + guide.refs[id].url),
  )
  if (i === 1) {
    let w = read(dayKey)
    if (w?.quizEdition === 2)
      guide.days[1].keys.forEach((key, j) => {
        if (w.answers[j] != null)
          a.push('选镜 ' + (j + 1) + '　' + 'ABC'[w.answers[j]] + (w.answers[j] === key ? ' ✓' : ' 待订正'))
      })
    if (w)
      a.push(
        ...Object.values(w.sub || {}).map((l) => l.note || ''),
        ...Object.entries(w.texts || {})
          .filter(([k, v]) => v)
          .map(
            ([k, v]) =>
              (k === 'guestQuote' || (k === 'quote' && !w.split && w.source === 1)
                ? '初看者原话　'
                : k === 'quote'
                  ? '自查记录　'
                  : '') + v,
          ),
        ...(w.todo || []),
      )
  } else {
    a.push('场景　' + S[i].scene, '练习目标　' + x[6])
    if (z.mark != null) a.push(z.mark < 0 ? '没有注意到特别的时刻' : '第一遍标记在 ' + sec(z.mark))
    z.slots.forEach((s, k) => {
      if (s)
        a.push(
          '对照 ' +
            (k + 1) +
            '　' +
            sec(s.f) +
            '　' +
            S[i].names[s.v] +
            '　' +
            s.crop.z.toFixed(2) +
            '×' +
            (i === 23 ? '　脚步偏移 ' + s.shift + ' s' : s.mono ? '　黑白查看' : ''),
        )
    })
    if (z.seq.length) a.push('画面顺序　' + z.seq.map((j) => S[i].beats[j][1]).join(' → '))
    z.quiz.forEach((v, j) => {
      let q = S[i].quiz[j]
      if (v != null) a.push(q[2] + '　我的选择　' + q[3][v] + '　回看　' + q[5])
    })
    z.saved.forEach((l, j) => {
      if (l) a.push('### ' + 'AB'[j] + ' 版　' + (S[i].editGoals || S[i].goals)[j][0], describe(l, i))
    })
    if (z.board.length)
      a.push(
        '### 分镜',
        ...z.board.map((s, j) => pad(j + 1) + '　' + s.sec + ' 秒　' + (s.pic ? '[图] ' : '') + s.caption),
      )
    if (z.sheets.length) a.push('### 片场记录', fieldList(i))
    for (let j = 0; j < 8; j++) {
      const done = practiceTasks(i, j).filter((q, f) => z.checks['todo' + j + '_' + f])
      if (done.length) a.push('已练　' + done.join(' / '))
    }
    a.push(...coaching[i].steps.map((s, j) => '- [' + (z.checks['step' + j] ? 'x' : ' ') + '] ' + s))
    for (let [k, t] of Object.entries(headings)) if (z.txt[k]) a.push(t + '　' + z.txt[k])
    if (i >= 24) a.push(capstoneRecord(i))
    if (z.marks.length) a.push(...z.marks.map((m) => m.file + '　' + m.t.toFixed(2) + ' 秒'))
  }
  return a.join('\n\n')
}

function backup() {
  if (clockOn) meter()
  const z = { version: 'director-month-3', data, first: read(dayKey), pictures }
  download(
    JSON.stringify(z),
    '下一场-30天进度-' + new Date().toISOString().slice(0, 10) + '.json',
    'application/json',
  )
}
function validateBackup(b) {
  let valid = (n, x) => Number.isInteger(n) && n >= 0 && n < x,
    photoOK = (v) => !v || (typeof v === 'string' && /^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(v)),
    frameOK = (n) => valid(n, 192)
  function check(p) {
    if (!p) throw Error('格式错误')
  }
  let old = b.version === 'everyday01',
    z = old ? b.st : b.first
  if (!old) {
    const a = b.data
    check(
      b.version === 'director-month-3' &&
        a &&
        DAYS.includes(a.last) &&
        [6, 7, 8].includes(a.hours) &&
        a.days &&
        b.pictures,
    )
    check(Object.entries(b.pictures).every(([k, v]) => /^\d{1,2}-\d{1,2}$/.test(k) && photoOK(v)))
    for (let [k, w] of Object.entries(a.days)) {
      check(
        DAYS.includes(+k) &&
          Object.keys(fresh()).every((s) => s in w) &&
          valid(w.part, 8) &&
          Number.isFinite(w.spent) &&
          w.spent >= 0 &&
          valid(w.qi, 3) &&
          valid(w.goal, 2) &&
          valid(w.cam || 0, 3),
      )
      if (w.cap) w.cap = capstoneClean(+k, w.cap)
      if (w.quizEdition === 2)
        check(
          Array.isArray(w.firstTry) &&
            w.firstTry.length <= 3 &&
            w.firstTry.every((v) => v == null || valid(v, 3)),
        )
      check(
        w.slots.length === 2 &&
          w.slots.every(
            (s) =>
              !s ||
              (frameOK(s.f) &&
                valid(s.v, 3) &&
                ['x', 'y', 'z'].every((f) => Number.isFinite(s.crop[f])) &&
                typeof s.shift === 'number'),
          ),
      )
      check(
        Array.isArray(w.board) &&
          w.board.every(
            (h) => typeof h.caption === 'string' && Number.isFinite(h.sec) && h.sec >= 0.5 && h.sec <= 30,
          ),
      )
      check(
        Array.isArray(w.seq) &&
          w.seq.every((s) => valid(s, 4)) &&
          Array.isArray(w.marks) &&
          w.marks.every((m) => Number.isFinite(m.t)),
      )
      check(
        w.quiz.length === 3 &&
          w.quiz.every((t) => t == null || valid(t, 3)) &&
          Object.values(w.txt).every((t) => typeof t === 'string') &&
          w.sheets.every((s) => Array.isArray(s) && s.every((v) => typeof v === 'string')),
      )
      for (let ed of [...w.cuts, ...w.saved])
        if (ed) check(ed.length && ed[0][0] === 0 && ed.every(([t, v]) => frameOK(t) && valid(v, 3)))
    }
  }
  if (z)
    check(
      z.sub &&
        z.texts &&
        z.assign &&
        z.answers &&
        valid(z.part, 8) &&
        valid(z.quiz, 8) &&
        z.poster.every(photoOK) &&
        photoOK(z.otherMiddle?.photo) &&
        z.lengths.every((t) => typeof t === 'number' && t >= 1 && t <= 8),
    )
  return old
}
$('restore').onchange = async (e) => {
  let f = e.target.files[0]
  if (!f) return
  try {
    let b = JSON.parse(await f.text()),
      old = validateBackup(b)
    if (
      !confirm(
        old
          ? '只替换第 1 天的练习记录。其他日期不变。继续吗？'
          : '导入后会用备份中的进度、图片和笔记替换本机记录。继续吗？',
      )
    )
      return
    let first = old ? b.st : b.first
    if (mode === 'day' && d === 1) $('day1')?.contentWindow?.prepareRestore?.()
    if (first) {
      localStorage.setItem(dayKey, JSON.stringify(first))
      localStorage.setItem('life1pilot_v1', JSON.stringify(first.sub?.pilot?.save || null))
    } else {
      localStorage.removeItem(dayKey)
      localStorage.removeItem('life1pilot_v1')
    }
    if (!old) {
      data = b.data
      upgradeDays()
      pictures = b.pictures
      await putPictures()
    }
    clockOn = false
    save()
    $('pop').close()
    nav('#home')
    notify('已从备份恢复学习记录。')
  } catch {
    notify('这份备份无法导入。请选择课堂导出的 JSON。')
  } finally {
    e.target.value = ''
  }
}
document.addEventListener('input', (e) => {
  const el = e.target
  if (el.dataset.text) {
    R.txt[el.dataset.text] = el.value
    sync()
  }
  if (el.dataset.tick) {
    R.checks[el.dataset.tick] = el.checked
    sync()
  }
})
document.addEventListener('keydown', (e) => {
  if (
    !hot ||
    document.querySelector('dialog[open]') ||
    e.ctrlKey ||
    e.altKey ||
    e.metaKey ||
    e.repeat ||
    (e.target.matches('input,textarea,select,button') && e.key === ' ') ||
    e.target.matches('input,textarea,select')
  )
    return
  if ([' ', '1', '2', '3'].includes(e.key)) {
    e.preventDefault()
    hot(e.key)
  }
})

// Interface between React and the time-based canvas / sound exercises.
// Mutations from a scene notify React without replacing its canvas or stopping playback.
const listeners = new Set()
let revision = 0,
  visit = 0,
  inspector = 0,
  firstTools = {}
function update() {
  revision++
  for (const fn of listeners) fn()
}
export function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export const snapshot = () => revision
export function session() {
  return {
    mode,
    d,
    part,
    visit,
    inspector,
    hours: data.hours,
    clockOn: d === 1 ? !!firstTools.running : clockOn,
    spent: (d === 1 ? firstTools.spent : R?.spent) ?? 0,
    inNotebook: d === 1 && firstTools.page === 'book',
    warning: oneBad ? '存储已满，请备份' : largeBad ? '请备份图片' : '',
  }
}
function sync() {
  save()
}
export function setHours(n) {
  if (![6, 7, 8].includes(n) || n === data.hours) return
  data.hours = n
  if (mode === 'day' && d === 1) visit++
  save()
}
export function inspect(i) {
  $('pop').close()
  inspector = i
  update()
}
export function toggleClock() {
  meter()
  clockOn = !clockOn
  from = Date.now()
  save()
}
export function mountExercise() {
  const renderers = [pilot, null, lab, puzzle, quiz, edit, production, review]
  renderers[part]?.()
  sync()
}
function leave() {
  if (clockOn) meter()
  stopper?.()
  stopper = null
  hot = null
  for (const v of all('video')) v.pause()
  $('pop').close()
  inspector = 0
  firstTools = {}
}
function route() {
  const match = /^#d([1-9]\d?)(?:-([1-8]))?$/.exec(location.hash)
  const next = match && +match[1] <= 30 ? +match[1] : 0
  leave()
  if (!next || mode !== 'day' || d !== next) clockOn = false
  if (next) {
    mode = 'day'
    d = next
    part = match[2] ? +match[2] - 1 : resumePart(d)
    R = rec(d)
    lesson = S[d]
    plan = month[d - 1]
    data.last = d
    if (d !== 1) {
      R.part = part
      R.touched = true
    }
  } else {
    mode = location.hash === '#works' ? 'works' : location.hash === '#progress' ? 'progress' : 'home'
  }
  document.title =
    (mode === 'day'
      ? '第 ' + pad(d) + ' 天 · ' + month[d - 1][0]
      : mode === 'works'
        ? '作品与手记'
        : mode === 'progress'
          ? '学习进度'
          : '30 天导演集训') + '｜下一场'
  visit++
  save()
  window.scrollTo(0, 0)
}
export function nav(hash) {
  if (location.hash !== hash) history.pushState(null, '', hash)
  route()
}
export function go(i, p) {
  nav('#d' + i + '-' + ((p ?? resumePart(i)) + 1))
}
export function revisit(day, j) {
  if (day === 1) {
    try {
      sessionStorage.setItem('nextscene.revisit', String(j))
    } catch {}
  } else rec(day).qi = j
  go(day, day === 1 ? 1 : 4)
}
export function exportNotes(day) {
  const entries = day ? [day] : DAYS.filter((i) => touched(i) || count(i))
  const text = entries.map(journal).join('\n\n')
  download(
    day ? text : '# 下一场 · 30 天导演手记\n\n' + text,
    day ? pad(day) + '-' + month[day - 1][0] + '-手记.md' : '下一场-导演手记.md',
    'text/markdown;charset=utf-8',
  )
}
export function firstRecord() {
  return read(dayKey)
}
export function coverPhoto(i) {
  if (i === 1) return firstRecord()?.poster?.find(Boolean)
  return rec(i)
    .board.map((_, k) => photo(k, i))
    .find(Boolean)
}
export function setWatch(i, t, done = false) {
  const r = rec(i)
  r.watch = done ? 0 : t
  if (done) r.watched = true
  save()
}
export function flagTask(key, checked) {
  R.checks[key] = checked
  sync()
}
export function bootstrap() {
  window.addEventListener('popstate', route)
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== $('day1')?.contentWindow || !e.source) return
    const a = e.data
    if (a?.jump === 2) {
      go(2)
      return
    }
    if (a?.outline) {
      nav('#home')
      return
    }
    if (Number.isInteger(a?.part) && a.part >= 0 && a.part < 8 && mode === 'day' && d === 1) {
      firstTools = a
      if (part !== a.part) {
        part = a.part
        history.replaceState(null, '', '#d1-' + (part + 1))
      }
      update()
    }
  })
  // Commands originating inside the original scene controllers and their native dialogs.
  document.addEventListener('click', (e) => {
    const t = e.target.closest('#stage [data-cmd], #pop [data-cmd]')
    if (!t) return
    const { cmd, n } = t.dataset
    if (cmd === 'close') $('pop').close()
    if (cmd === 'section') {
      const [day, p] = n.split('-').map(Number)
      go(day, p)
    }
    if (cmd === 'contents') inspect(+n)
    if (cmd === 'enter') go(+n)
    if (cmd === 'part') go(d, +n)
    if (cmd === 'works') nav('#works')
    if (cmd === 'journal') exportNotes(+n)
  })
  return initPictures().then(route)
}
export {
  month,
  standards,
  phases,
  phasesOf,
  DAYS,
  labels,
  firstLabel,
  S,
  pad,
  tc,
  gates,
  count,
  rec,
  touched,
  resumePart,
  resumeDay,
  minutesSpent,
  timesFor,
  backup,
  openAudit,
  openStages,
  capstoneStatus,
  practiceTasks,
  screenBoard,
  sheet,
  journal,
  notify,
}
