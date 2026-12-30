import React, { useLayoutEffect, useRef } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Download,
  Pause,
  Play,
  Timer,
  ListChecks,
} from 'lucide-react'
import * as c from '../training/runtime'
import { scene, title, lessons, parts } from './common'

const chapters = [
  [0, '开场'],
  [4, '第一遍'],
  [12, '第二遍'],
  [20, '并排看'],
  [28, '拆四帧'],
  [44, '第三遍'],
  [52, '导演用语'],
  [58, '模仿一次'],
]
const required = [
  '标记一次直觉，看到片尾',
  '看完示范片或确认已看过',
  '留两张对照画面，写一处变化',
  '排出一条连贯的动作线',
  '看完三道题的反馈',
  '保存两版，写下剪辑取舍',
  '至少做三格，记录成果并确认已实作',
  '填写预测、原话、改法和结果，再确认复看',
]

function Film({ day }) {
  const video = useRef(null),
    prev = useRef(-1),
    record = c.rec(day),
    resume = useRef(record.watch)
  const lesson = scene(day),
    src = 'media/day-' + c.pad(day) + '.mp4'
  const task = useRef(null),
    player = useRef(null)
  useLayoutEffect(() => {
    const revealing = () => {
      player.current.hidden = false
    }
    const hasPlace = resume.current > 0 && resume.current < 63.8
    task.current.prepare({
      label: lesson.term + ' · 64 秒',
      question: lesson.ask,
      hint:
        day === 23
          ? '画面一样，脚步声进来的时间不同。听完三版，比较你开始期待开门的时刻。'
          : '同一件事有三种拍法。看完后想一想，哪一版最影响你的判断？',
      action: hasPlace ? '从 ' + c.tc(resume.current) + ' 继续' : '看三种拍法',
      onPlay: () => {
        revealing()
        const v = video.current
        if (hasPlace && v.readyState >= 1) v.currentTime = resume.current
        v.play().catch(() => {
          if (v.isConnected) c.notify('请点视频上的播放键继续。')
        })
      },
      alternative: '自己选片段',
      onReview: revealing,
    })
  }, [day])
  function jump(t) {
    const v = video.current
    v.currentTime = t
    v.play().catch(() => {})
  }
  function track(e) {
    const v = e.currentTarget
    if (!v.isConnected || v.ended || Math.abs(prev.current - v.currentTime) < 0.8) return
    prev.current = v.currentTime
    c.setWatch(day, v.currentTime)
  }
  function finish() {
    c.setWatch(day, 0, true)
  }
  return (
    <>
      <watch-card ref={task}></watch-card>
      <div className="split film" ref={player} hidden>
        <div>
          <video
            id="video"
            ref={video}
            controls
            playsInline
            preload="metadata"
            src={src}
            onLoadedMetadata={(e) => {
              if (resume.current > 0 && resume.current < 63.8 && !e.currentTarget.currentTime)
                e.currentTarget.currentTime = resume.current
            }}
            onTimeUpdate={track}
            onEnded={finish}
            onError={() => c.notify('请保存示范片后播放。')}
          />
          <div className="row mt">
            {chapters.map(([t, name]) => (
              <button className="s" key={t} data-time={t} onClick={() => jump(t)}>
                <small>{c.tc(t)}</small>　{name}
              </button>
            ))}
          </div>
          <div className="bar mt">
            <small>{record.watched ? '✓ 已看完，随时回放' : '按原进度续看，播完自动记录。'}</small>
            <a id="mp4" href={src} download={c.pad(day) + '-' + lesson.scene + '.mp4'}>
              <Download size={15} />
              保存示范片
            </a>
          </div>
        </div>
        <aside className="panel">
          <span className="meta">看片练习　/　01:04</span>
          <h2 className="mt">{lesson.term}</h2>
          <p className="txt">{lesson.why}</p>
          {lesson.lens.map((text, i) => (
            <div key={i} className="focusLine">
              <b>
                {'ABC'[i]}　{lesson.names[i]}
              </b>
              <span>{text}</span>
            </div>
          ))}
          <div className="mt info">{lesson.try}</div>
          {!record.watched && (
            <button className="mt" id="seen" onClick={finish}>
              我已完整看过
            </button>
          )}
        </aside>
      </div>
    </>
  )
}

function Practice({ day, part }) {
  const t = c.timesFor(day)[part],
    a = Math.round(t * (part === 6 ? 0.2 : 0.25)),
    b = Math.round(t * 0.5)
  return (
    <details className="practice">
      <summary>
        <ListChecks size={18} />
        本节练习计划 · {t} 分钟
      </summary>
      {c.practiceTasks(day, part).map((text, k) => {
        const id = 'todo' + part + '_' + k
        return (
          <label className="tick" key={id}>
            <input
              type="checkbox"
              checked={!!c.rec(day).checks[id]}
              onChange={(e) => c.flagTask(id, e.target.checked)}
            />
            <span>
              <b>{[a, b, t - a - b][k]} 分钟　</b>
              {text}
            </span>
          </label>
        )
      })}
    </details>
  )
}

// Mount once per visit. Saving a note or ticking the clock must not reset a canvas.
function ExerciseHost() {
  useLayoutEffect(() => {
    c.mountExercise()
  }, [])
  return <div id="stage" />
}

function FirstDay({ hours, part }) {
  const frame = useRef(null),
    observer = useRef(null)
  const src = useRef(`day1.html?embedded=1&h=${hours}&p=${part}&task=1`)
  useLayoutEffect(() => () => observer.current?.disconnect(), [])
  function resize() {
    const el = frame.current,
      doc = el.contentDocument
    const fit = () => {
      if (!el.isConnected || el.contentDocument !== doc) return
      const height = Math.ceil(doc.body.getBoundingClientRect().height + 8)
      if (el.offsetHeight !== height) el.style.height = height + 'px'
    }
    observer.current?.disconnect()
    // WebKit also lays out proportional video controls when the parent resizes.
    // Write after the observation cycle so the child can finish its own reflow.
    observer.current = new ResizeObserver(() => requestAnimationFrame(fit))
    observer.current.observe(doc.body)
    fit()
  }
  return (
    <iframe
      id="day1"
      title="第一天互动课堂"
      ref={frame}
      src={src.current}
      onLoad={resize}
      allow="fullscreen; autoplay"
    />
  )
}

function Exercise({ day, part }) {
  const [heading, help] = c.exerciseInfo(day, part),
    complete = c.gates(day)[part]
  return (
    <>
      {[0, 1, 4].includes(part) ? (
        <>
          {part === 1 ? <Film day={day} /> : <ExerciseHost />}
          <div className="guided-plan">
            <Practice day={day} part={part} />
          </div>
        </>
      ) : (
        <>
          <div className="exercise-title">
            <h2>{heading}</h2>
            <p>{help}</p>
          </div>
          <Practice day={day} part={part} />
          <ExerciseHost />
        </>
      )}
      <div className="bar advance">
        <span className={complete ? 'gold' : 'muted'}>{complete ? '✓ 本节已完成' : required[part]}</span>
        <div className="actions">
          <button onClick={() => (part ? c.go(day, part - 1) : c.go(day - 1, 7))}>
            <ArrowLeft size={16} />
            {part ? '上一节' : '前一天'}
          </button>
          <button
            className="primary"
            onClick={() => (part < 7 ? c.go(day, part + 1) : day === 30 ? c.nav('#works') : c.go(day + 1, 0))}
          >
            {part < 7
              ? '下一节 · ' + c.labels[part + 1]
              : day === 30
                ? '作品与手记'
                : '进入第 ' + (day + 1) + ' 天'}{' '}
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </>
  )
}

export default function Classroom({ session }) {
  const { d, part, hours, spent, clockOn } = session
  const done = c.gates(d)
  return (
    <main className="shell classroom">
      <div className="between course-bar">
        <div className="crumb">
          <button className="plain" onClick={() => c.nav('#home')}>
            <ArrowLeft size={16} />
            大纲
          </button>
          <ChevronRight size={14} />
          <button className="plain" onClick={() => c.inspect(d)}>
            <b>DAY {c.pad(d)}</b>
            <span>{title(d)}</span>
          </button>
        </div>
        {d > 1 ? (
          <button className={'clock' + (clockOn ? ' active' : '')} onClick={c.toggleClock}>
            <Timer size={16} />
            {spent || clockOn ? c.tc(spent) : '计时'}
            {clockOn ? <Pause size={12} /> : <Play size={12} />}
          </button>
        ) : (
          <small>已完成 {c.count(d)} / 8 节</small>
        )}
      </div>
      <div className="lesson-nav" role="group" aria-label="切换小节">
        {lessons(d).map((name, p) => {
          const Icon = done[p] ? Check : parts[p]
          return (
            <button
              key={p}
              data-part={p}
              aria-current={p === part ? 'step' : undefined}
              onClick={() => c.go(d, p)}
            >
              <span className={done[p] ? 'gold' : ''}>
                <Icon size={15} />
                {c.timesFor(d)[p]}′
              </span>
              {name}
            </button>
          )
        })}
      </div>
      {d === 1 ? (
        <>
          <FirstDay hours={hours} part={part} />
          {part === 7 && (
            <div className="actions first-end">
              <button onClick={() => c.nav('#works')}>作品与手记</button>
              <button onClick={() => c.go(2)}>
                进入第二天 <ArrowRight size={16} />
              </button>
            </div>
          )}
        </>
      ) : (
        <Exercise day={d} part={part} />
      )}
    </main>
  )
}
