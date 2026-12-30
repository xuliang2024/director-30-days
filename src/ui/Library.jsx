import React, { useLayoutEffect, useState, useSyncExternalStore } from 'react'
import {
  Volume2,
  VolumeX,
  Search,
  ChevronDown,
  ChevronRight,
  Play,
  ListVideo,
  SlidersHorizontal,
  CircleCheck,
  BookOpen,
  Bookmark,
  X,
  Layers3,
  ArrowUp,
} from 'lucide-react'
import * as c from '../training/runtime'
import { scene, title, phases, Meter, Art, begun, total, Hours } from './common'

import { toggleWelcome, subscribe, snapshot, silence } from './lessonVoice'

function Welcome() {
  const { auto } = useSyncExternalStore(subscribe, snapshot)
  useLayoutEffect(() => () => silence(), [])
  const Icon = auto ? Volume2 : VolumeX
  return (
    <button
      className="plain welcome-voice"
      role="switch"
      aria-label="自动语音讲解"
      aria-checked={auto}
      onClick={toggleWelcome}
    >
      <Icon size={16} />
      语音{auto ? '开' : '关'}
    </button>
  )
}
function Spotlight() {
  const i = c.resumeDay(),
    ongoing = begun(i),
    p = c.resumePart(i)
  return (
    <section className={'feature' + (i !== 1 ? ' returning' : '')} aria-label="学习入口">
      {i === 1 ? <img src="img/morning.webp" alt="" fetchPriority="high" /> : <Art day={i} />}
      <div className="feature-text">
        <div className="eyebrow">
          <b>DAY {c.pad(i)}</b>
          <i />
          {phases[c.phasesOf(i)]}
        </div>
        <h1>{title(i)}</h1>
        <p>{scene(i).ask}</p>
        <div className="feature-meta">
          <BookOpen size={16} />
          {ongoing ? `第 ${p + 1} 节 · ${(i === 1 ? c.firstLabel : c.labels)[p]}` : '8 节训练'}
          <i />
          <Hours />
          <i />
          <Welcome />
        </div>
        <div className="actions">
          <button className="primary" onClick={() => c.go(i)}>
            <Play size={17} fill="currentColor" />
            {ongoing ? '继续学习' : '开始学习'}
          </button>
          <button className="glass" onClick={() => c.inspect(i)}>
            <ListVideo size={19} />
            本日大纲
          </button>
        </div>
      </div>
    </section>
  )
}

function DayCard({ day: i, marked, toggle }) {
  const n = c.count(i)
  return (
    <article className="day-card">
      <button className="tile plain" data-day={i} onClick={() => c.inspect(i)}>
        <Art day={i}>
          <b className="day-stamp">DAY {c.pad(i)}</b>
          {n === 8 ? (
            <b className="done-stamp">
              <CircleCheck size={13} />
              已完成
            </b>
          ) : null}
        </Art>
        <span className="caption">
          <strong>{title(i)}</strong>
          <span className="caption-detail">
            <span>{scene(i).term}</span>
            <small>{begun(i) ? n + ' / 8 节' : '8 节'}</small>
          </span>
          {begun(i) && <Meter value={n} />}
        </span>
      </button>
      <button
        className="icon mark"
        aria-label={(marked ? '取消收藏' : '收藏') + '第 ' + i + ' 天'}
        title={marked ? '取消收藏' : '收藏此课'}
        aria-pressed={marked}
        onClick={() => toggle(i)}
      >
        <Bookmark size={17} fill={marked ? 'currentColor' : 'none'} />
      </button>
    </article>
  )
}

const markKey = 'nextscene.favorites.v1'
function getMarks() {
  try {
    return new Set(JSON.parse(localStorage.getItem(markKey)))
  } catch {
    return new Set()
  }
}

export default function Library({ filters, setFilters }) {
  const [marks, setMarks] = useState(getMarks)
  function toggle(i) {
    const next = new Set(marks)
    if (next.has(i)) next.delete(i)
    else next.add(i)
    setMarks(next)
    try {
      localStorage.setItem(markKey, JSON.stringify([...next]))
    } catch {
      c.notify('这次收藏只能临时保存。')
    }
  }
  const { phase, query, status } = filters
  const change = (f) => setFilters({ ...filters, ...f })
  const found = c.DAYS.filter((i) => {
    if (phase >= 0 && phase !== c.phasesOf(i)) return false
    if (phase === -2 && !marks.has(i)) return false
    const words = [...c.month[i - 1], scene(i).term, scene(i).scene, '第' + i + '天', 'day ' + c.pad(i)]
      .join(' ')
      .toLowerCase()
    if (query.trim() && !words.includes(query.trim().toLowerCase())) return false
    return status === '全部进度' || (c.count(i) === 8 ? '已完成' : begun(i) ? '学习中' : '未开始') === status
  })
  const progress = total()
  return (
    <main className="shell library">
      <Spotlight />
      <div className="between library-title">
        <h2>
          课程大纲 <span>30 天</span>
        </h2>
        <button className="plain overall" onClick={() => c.nav('#progress')}>
          <span>已完成</span>
          <b>{progress}</b> / 240 节 <Meter value={progress} max={240} />
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="filters">
        <div className="phase-list" role="group" aria-label="训练阶段">
          {['全部课程', ...phases, '我的收藏'].map((label, j) => {
            const value = j === 5 ? -2 : j - 1
            return (
              <button
                className="plain"
                key={label}
                aria-pressed={phase === value}
                onClick={() => change({ phase: value })}
              >
                {j === 5 && <Bookmark size={14} />}
                {label}
              </button>
            )
          })}
        </div>
        <div className="filter-tools">
          <div className="search-box">
            <Search size={17} />
            <input
              placeholder="搜索课程"
              aria-label="搜索课程"
              value={query}
              onChange={(e) => change({ query: e.target.value })}
            />
            {query && (
              <button className="plain" aria-label="清空搜索" onClick={() => change({ query: '' })}>
                <X size={15} />
              </button>
            )}
          </div>
          <label className="select-box">
            <SlidersHorizontal size={15} />
            <select aria-label="按进度筛选" value={status} onChange={(e) => change({ status: e.target.value })}>
              {['全部进度', '未开始', '学习中', '已完成'].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>
        </div>
      </div>
      <div className="tiles">
        {found.map((i) => (
          <DayCard key={i} day={i} marked={marks.has(i)} toggle={toggle} />
        ))}
      </div>
      {!found.length && (
        <section className="blank">
          <Layers3 size={30} />
          <h3>{phase === -2 && !marks.size ? '点击封面右上角，收藏想反复练的课' : '没有符合条件的课程'}</h3>
          <button onClick={() => change({ phase: -1, query: '', status: '全部进度' })}>查看全部课程</button>
        </section>
      )}
      {found.length > 8 && (
        <button className="plain back-top" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}>
          <ArrowUp size={15} />
          回到顶部
        </button>
      )}
    </main>
  )
}
