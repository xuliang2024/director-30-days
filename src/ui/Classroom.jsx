import { StudyGuide, QuizReview } from './StudyGuide'
import VoiceCoach from './VoiceCoach'
import React, { useLayoutEffect, useRef } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChartNoAxesColumn,
  NotebookPen,
  BookOpen,
  CircleHelp,
  HardDriveDownload,
  Download,
  Timer,
  ListChecks,
} from 'lucide-react'
import * as c from '../training/runtime'
import { scene, title, lessons } from './common'
import { checklist, experiment, pointTo } from '../training/focus'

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
  '订正三道题，写清选镜依据',
  '保存两版，写下剪辑取舍',
  '做三格，记录成果与实作验证',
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
          <p className="txt">{experiment(day, lesson).question}</p>
          <details open={record.watched || undefined} className="decode">
            <summary>先想好你的判断，再展开看导演分析</summary>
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
          </details>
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
        本节时间安排 · {t} 分钟
      </summary>
      <p className="note">勾选只用来安排时间，课程进度根据上面的练习记录更新。</p>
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
  const src = useRef(`day1.html?embedded=1&h=${hours}&p=${part}&task=focus`)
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

function LessonFocus({ day, part, steps }) {
  const lesson = scene(day),
    z = c.rec(day)
  const first = steps.findIndex(([done]) => !done)
  let [heading, help] = c.exerciseInfo(day, part)
  if (part === 2) {
    heading = experiment(day, lesson).question
    help =
      day === 23
        ? '听完留一条，再换一条比先后。'
        : day === 7
          ? '先留一张。换个版本，看同一帧里手和瓶子的位置。'
          : '留一张，再换个拍法，对照同一时刻。'
  } else if (part === 3) {
    heading = '把「' + lesson.scene + '」的四个动作接起来'
    help = '按发生顺序点画面。选错了，点下方已选的格子撤回。'
  } else if (part === 5) {
    heading = '同一段素材，剪出两种意思'
    help = day === 23 ? '拖动进度条，点另一轨换脚步声。' : '点小窗选开场，拖动进度条再换镜头。'
  } else if (part === 6) {
    heading = day >= 24 ? '我的毕业片 · 第 ' + (day - 23) + ' 步' : '今天要拍什么？'
  } else if (part === 7) {
    heading = '观众在哪一刻看懂了？'
    help = '先偷偷写下预测。放一遍，听完对方的原话，再决定改哪一处。独练可以选自查。'
  }
  return (
    <section className="lesson-focus">
      <div className="exercise-title">
        <h2>{heading}</h2>
        <p>
          {help}
          {part === 2 && day === 4 && (
            <button className="plain link-lab" onClick={() => pointTo('#axisLab')}>
              试摆六个机位 ↓
            </button>
          )}
          {part === 2 && day === 7 && (
            <button className="plain link-lab" onClick={() => pointTo('#cutPoints')}>
              逐帧看切点 ↓
            </button>
          )}
        </p>
      </div>
      {part !== 5 && steps.length > 1 && (
        <div className="task-steps" role="group" aria-label="本节步骤">
          {steps.map(([done, name, selector], i) => (
            <button
              key={i}
              className={done ? 'done' : ''}
              aria-current={i === first ? 'true' : undefined}
              onClick={() => {
                if (part === 6 && i === 0) {
                  const empty = z.board.findIndex((s) => !s.pic && !s.caption.trim())
                  if (empty >= 0) document.querySelector('[data-shot="' + empty + '"]')?.click()
                }
                pointTo(selector)
              }}
            >
              <b>{done ? '✓' : i + 1}</b>
              {name}
            </button>
          ))}
        </div>
      )}
      {part === 6 && (
        <div className="call-sheet">
          <span>今日交付　{c.month[day - 1][6]}</span>
          <button className="plain" onClick={() => pointTo('#fieldwork')}>
            看实拍清单 ↓
          </button>
        </div>
      )}
      {part === 6 && day >= 24 && (
        <button className="document-link" onClick={() => pointTo('#cap-stage')}>
          <b>毕业片记录 · {c.capstoneStatus(day).summary}</b>
          <span>{c.capstoneStatus(day).proof}</span>
          <ArrowRight size={17} />
        </button>
      )}
      {part === 7 && [9, 15, 23, 30].includes(day) && (
        <button className="document-link" onClick={() => pointTo('#exam')}>
          <b>阶段复测</b>
          <span>
            {Number.isInteger(z.checks.diagnosis) ? '查看复测建议' : '复盘后，用另一场戏检验今天的判断'}
          </span>
          <ArrowRight size={17} />
        </button>
      )}
    </section>
  )
}

function Exercise({ day, part }) {
  const pending = day === 30 && part === 7 ? c.missingProduction() : null
  const complete = c.gates(day)[part],
    steps = checklist(part, c.rec(day), day),
    missing = steps.find(([done]) => !done) || (pending ? [false, '核对毕业片记录', '#submission'] : null)
  return (
    <>
      {![0, 1, 4].includes(part) && <LessonFocus day={day} part={part} steps={steps} />}
      {part === 1 ? <Film day={day} /> : <ExerciseHost />}
      {day === 30 && part === 7 && (
        <div id="submission" className="grading">
          <div className="bar">
            <h3>毕业片提交检查</h3>
            <button className="s" onClick={c.openStages}>
              看七份记录
            </button>
          </div>
          {pending ? (
            <>
              <p className="note">最后一节须集齐第 24–30 天的制作记录。第 {pending} 天还需补充。</p>
              <p>{c.capstoneStatus(pending).proof}</p>
              <button
                className="primary mt"
                onClick={() =>
                  c.go(pending, pending === 29 && c.capstoneStatus(29).proof.includes('第 8 节') ? 7 : 6)
                }
              >
                补第 {pending} 天的记录 →
              </button>
            </>
          ) : (
            <p>
              ✓ 七份记录已齐 · {c.capstoneStatus(30).summary}。
              {c.rec(30).checks.diagnosis === 4
                ? '自查已记，仍待初看者试映。'
                : '请核对观众原话与三处时间码。'}
            </p>
          )}
        </div>
      )}
      {part === 4 && <QuizReview day={day} />}
      <StudyGuide day={day} part={part} />
      <div className="guided-plan">
        <Practice day={day} part={part} />
      </div>
      <div className="bar advance">
        {complete ? (
          <span className="gold">✓ 本节已完成</span>
        ) : (
          <button
            className="plain missing"
            onClick={() => {
              if (document.querySelector('.watch-brief:not([hidden])')) return pointTo('.watch-start')
              if (part === 5 && missing?.[2].includes('data-ed')) document.querySelector(missing[2])?.click()
              pointTo(missing?.[2] || '#stage')
            }}
          >
            {missing?.[1] || required[part]}　↑
          </button>
        )}
        <div className="actions">
          <button onClick={() => (part ? c.go(day, part - 1) : c.go(day - 1, 7))}>
            <ArrowLeft size={16} />
            {part ? '上一节' : '前一天'}
          </button>
          <button
            className={complete ? 'primary' : 'skip'}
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

// The first day owns its stopwatch and editable notebook inside the frame.
function firstAction(selector) {
  document.getElementById('day1')?.contentDocument?.querySelector(selector)?.click()
}

function LessonBar({ session, show }) {
  const { d, part, spent, clockOn, inNotebook } = session
  const section = lessons(d)[part]
  const toggleTimer = d === 1 ? () => firstAction('#watch') : c.toggleClock
  const toggleNotes = () => firstAction(inNotebook ? '#nav [data-v=class]' : '#nav [data-v=book]')
  return (
    <header className="lesson-bar">
      <nav aria-label="课堂导航">
        <button className="plain back-home" aria-label="返回课程大纲" onClick={() => c.nav('#home')}>
          <ArrowLeft size={17} />
          <span>大纲</span>
        </button>
        <button
          className="plain lesson-picker"
          data-day={d}
          data-part={part}
          aria-current="step"
          aria-label={`第 ${d} 天，第 ${part + 1} 节，${section}，切换小节`}
          aria-haspopup="dialog"
          title={title(d) + ' · 切换小节'}
          onClick={() => c.inspect(d)}
        >
          第 {d} 天 <span>·</span> {section} <ChevronDown size={15} />
        </button>
      </nav>
      {inNotebook && (
        <button className="plain return-lesson" onClick={toggleNotes}>
          返回练习
        </button>
      )}
      <VoiceCoach day={d} part={part}>
        <button className="clock" onClick={toggleTimer}>
          <Timer size={16} />
          {clockOn ? '暂停计时' : spent > 0 ? '继续计时' : '开始计时'}
          {(spent > 0 || clockOn) && <small>{c.tc(spent)}</small>}
        </button>
        {d === 1 && (
          <button onClick={toggleNotes}>
            <BookOpen size={16} />
            {inNotebook ? '返回练习' : '今日手记'}
          </button>
        )}
        <hr />
        <button onClick={() => c.nav('#progress')}>
          <ChartNoAxesColumn size={16} />
          学习进度
        </button>
        <button onClick={() => c.nav('#works')}>
          <NotebookPen size={16} />
          作品与手记
        </button>
        <button onClick={() => show('help')}>
          <CircleHelp size={16} />
          学习指南
        </button>
        <button onClick={() => show('backup')}>
          <HardDriveDownload size={16} />
          备份与恢复
        </button>
      </VoiceCoach>
    </header>
  )
}

export default function Classroom({ session, show }) {
  const { d, part, hours } = session
  return (
    <main className="shell classroom">
      <LessonBar session={session} show={show} />
      {d === 1 ? (
        <>
          <FirstDay hours={hours} part={part} />
          <StudyGuide day={1} part={part} />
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
