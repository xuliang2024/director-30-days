import React, { useLayoutEffect, useRef } from 'react'
import {
  X,
  Check,
  Clock3,
  ChevronDown,
  Play,
  ChevronRight,
  Film,
  Camera,
  PenLine,
  Shuffle,
  Scissors,
  Scan,
  CircleHelp,
  Eye,
} from 'lucide-react'
import * as c from '../training/runtime'

export const scene = (i) =>
  i === 1
    ? { scene: '出门之前', term: '景别与信息', ask: '同样是出门，换一个景别，你会先发现什么？' }
    : c.S[i]
export const title = (i) => c.month[i - 1][0]
export const lessons = (i) => (i === 1 ? c.firstLabel : c.labels)
export const parts = [Eye, Film, Scan, Shuffle, CircleHelp, Scissors, Camera, PenLine]
export const phases = ['镜头与空间', '人物与表演', '叙事与声画', '毕业短片']
export const begun = (i) => !!(c.touched(i) || c.count(i))
export const total = () => c.DAYS.reduce((n, i) => n + c.count(i), 0)
export function Art({ day: i, children }) {
  const k = (i - 1) % 15
  return (
    <span className="still" aria-hidden="true">
      <span
        style={{
          backgroundImage: `url("img/days-${i < 16 ? '01' : '16'}.webp")`,
          backgroundPosition: `${(k % 3) * 50}% ${Math.floor(k / 3) * 25}%`,
          transform: `scale(${i < 16 ? 1.054 : 1.1})`,
        }}
      />
      {children}
    </span>
  )
}

export function Meter({ value, max = 8 }) {
  return (
    <span className="meter">
      <span style={{ width: (100 * value) / max + '%' }} />
    </span>
  )
}

export function Hours() {
  return (
    <label className="hours">
      <Clock3 size={15} />
      <select
        value={c.session().hours}
        aria-label="每天训练时长"
        onChange={(e) => c.setHours(+e.target.value)}
      >
        {[6, 7, 8].map((n) => (
          <option key={n} value={n}>
            每天 {n} 小时
          </option>
        ))}
      </select>
      <ChevronDown size={14} />
    </label>
  )
}

export function Modal({ name, close, children, kind = '' }) {
  const el = useRef(null)
  useLayoutEffect(() => {
    const modal = el.current
    modal.showModal()
    return () => modal.close()
  }, [])
  return (
    <dialog
      ref={el}
      className={'modal ' + kind}
      aria-label={name}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === el.current) close()
      }}
    >
      <div className="modal-content">
        <button className="icon dismiss" aria-label="关闭" onClick={close}>
          <X size={19} />
        </button>
        {children}
      </div>
    </dialog>
  )
}

export function Outline({ day: i, currentPart }) {
  const done = c.gates(i),
    resume = currentPart ?? c.resumePart(i)
  return (
    <Modal name="本日大纲" close={() => c.inspect(0)} kind="outline">
      <div className="outline-cover">
        <Art day={i} />
        <div className="eyebrow">
          DAY {c.pad(i)} <i /> {scene(i).term}
        </div>
        <h2>{title(i)}</h2>
      </div>
      <div className="outline-body">
        <p className="deliver">
          <b>今日交付　</b>
          {c.month[i - 1][6]}
        </p>
        <details className="goal">
          <summary>练习场景 · {scene(i).scene}</summary>
          <p>{scene(i).ask}</p>
          <p>
            <b>过关观察　</b>
            {c.standards[i - 1][2]}
          </p>
        </details>
        <div className="between">
          <b>课程安排　{c.count(i)} / 8</b>
          <Hours />
        </div>
        <div className="outline-steps">
          {lessons(i).map((name, p) => {
            const Icon = done[p] ? Check : parts[p]
            return (
              <button
                key={p}
                className={'plain' + (p === resume ? ' current' : '')}
                aria-current={p === currentPart ? 'step' : undefined}
                onClick={() => (p === currentPart ? c.inspect(0) : c.go(i, p))}
                data-lesson={p}
              >
                <Icon size={17} className={done[p] ? 'gold' : ''} />
                <span>{c.pad(p + 1)}</span>
                {name}
                <small>{c.timesFor(i)[p]} 分钟</small>
                <ChevronRight size={15} />
              </button>
            )
          })}
        </div>
        {currentPart == null && (
          <button className="primary wide" onClick={() => c.go(i)}>
            <Play size={16} fill="currentColor" />
            {begun(i) ? '继续学习' : '开始学习'}
          </button>
        )}
      </div>
    </Modal>
  )
}
