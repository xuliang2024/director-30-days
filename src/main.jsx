import React, { useState, useSyncExternalStore, useEffect, useLayoutEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { LayoutGrid, ChartNoAxesColumn, NotebookPen, CircleHelp, HardDriveDownload } from 'lucide-react'
import * as course from './training/runtime'
import Library from './ui/Library'
import Classroom from './ui/Classroom'
import { Works, Progress, Utilities } from './ui/Notebook'
import { Outline } from './ui/common'
import './training/exercises.css'
import './studio.css'
import '../watch-card.js'
import '../watch-card.css'

const tabs = [
  ['home', '课程大纲', LayoutGrid],
  ['progress', '学习进度', ChartNoAxesColumn],
  ['works', '作品与手记', NotebookPen],
]

function Header({ mode, show }) {
  return (
    <header className="mast">
      <div className="shell mast-inner">
        <button className="plain identity" onClick={() => course.nav('#home')}>
          <img alt="" src="icon.svg" />
          下一场 <span>30 天导演集训</span>
        </button>
        <nav aria-label="主导航">
          {tabs.map(([path, label, Icon]) => (
            <button
              key={path}
              className="plain"
              aria-current={mode === path ? 'page' : undefined}
              onClick={() => course.nav('#' + path)}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>
        <div className="tools">
          <button aria-label="学习指南" title="学习指南" className="icon" onClick={() => show('help')}>
            <CircleHelp size={20} />
          </button>
          <button className="backup" aria-label="备份与恢复" onClick={() => show('backup')}>
            <HardDriveDownload size={17} />
            <span>备份与恢复</span>
          </button>
        </div>
      </div>
    </header>
  )
}

function App() {
  useSyncExternalStore(course.subscribe, course.snapshot)
  const session = course.session(),
    { inspector, mode, visit, warning } = session
  const [panel, setPanel] = useState(null)
  const [filters, setFilters] = useState({ phase: -1, query: '', status: '全部进度' })
  const scroll = useRef(0)
  useEffect(() => {
    setPanel(null)
  }, [visit])
  useLayoutEffect(() => {
    if (mode !== 'home') return
    window.scrollTo(0, scroll.current)
    const remember = () => {
      scroll.current = window.scrollY
    }
    window.addEventListener('scroll', remember)
    return () => window.removeEventListener('scroll', remember)
  }, [mode])
  return (
    <>
      {mode !== 'day' && <Header mode={mode} show={setPanel} />}
      {warning && (
        <button className="alert" onClick={() => setPanel('backup')}>
          {warning}
        </button>
      )}
      {mode === 'day' ? (
        <Classroom session={session} show={setPanel} key={visit} />
      ) : mode === 'progress' ? (
        <Progress />
      ) : mode === 'works' ? (
        <Works />
      ) : (
        <Library filters={filters} setFilters={setFilters} />
      )}
      {inspector !== 0 && <Outline day={inspector} currentPart={mode === 'day' ? session.part : undefined} />}
      {panel && <Utilities panel={panel} close={() => setPanel(null)} />}
    </>
  )
}

course.bootstrap().then(() => createRoot(document.getElementById('root')).render(<App />))
