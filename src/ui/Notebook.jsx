import { EvidenceBoard } from './StudyGuide'
import React, { useState } from 'react'
import {
  ArrowRight,
  Download,
  Film,
  BookOpen,
  Clapperboard,
  ChevronRight,
  Clock3,
  CircleCheck,
  ScrollText,
  Trophy,
  PenLine,
  HardDriveDownload,
  FileUp,
} from 'lucide-react'
import * as c from '../training/runtime'
import { Art, Meter, Modal, Hours, phases, scene, title, begun, total } from './common'

export function Progress() {
  const completed = total(),
    mins = c.DAYS.reduce((n, i) => n + c.minutesSpent(i), 0)
  const metrics = [
    [BookOpen, '完成小节', completed, '/ 240 节'],
    [CircleCheck, '完成天数', c.DAYS.filter((i) => c.count(i) === 8).length, '/ 30 天'],
    [Clock3, '主动计时', Math.floor(mins / 60) + ' 小时', (mins % 60) + ' 分钟'],
    [Trophy, '毕业片记录', c.DAYS.slice(-7).filter((i) => c.capstoneStatus(i).done).length, '/ 7 份'],
  ]
  return (
    <main className="shell subpage">
      <div className="between">
        <h1>学习进度</h1>
        <Hours />
      </div>
      <div className="metrics">
        {metrics.map(([Icon, label, value, unit]) => (
          <section key={label}>
            <div>
              <Icon size={18} />
              {label}
            </div>
            <b>{value}</b> <small>{unit}</small>
          </section>
        ))}
      </div>
      <EvidenceBoard />
      <div className="between">
        <h2>训练日历</h2>
        <button className="plain gold" onClick={() => c.go(c.resumeDay())}>
          回到课堂 <ArrowRight size={16} />
        </button>
      </div>
      <p className="muted">选择任意一天查看任务。每格下方的进度条会在完成练习后更新。</p>
      {c.phases.map(([start, end], k) => {
        const days = c.DAYS.slice(start - 1, end),
          n = days.reduce((v, i) => v + c.count(i), 0)
        return (
          <section className="phase-block" key={k}>
            <div className="between">
              <h3>
                <span>{c.pad(k + 1)}</span> {phases[k]}
              </h3>
              <small>
                {n} / {8 * days.length} 节
              </small>
            </div>
            <div className="date-grid">
              {days.map((i) => (
                <button key={i} className={begun(i) ? 'started' : ''} onClick={() => c.inspect(i)}>
                  <small>
                    DAY {c.pad(i)} {c.count(i) === 8 ? ' ✓' : ''}
                  </small>
                  <span>{scene(i).term}</span>
                  <Meter value={c.count(i)} />
                </button>
              ))}
            </div>
          </section>
        )
      })}
      <div className="actions">
        <button onClick={c.openAudit}>
          <ScrollText size={17} />
          考核与自审
        </button>
        <button onClick={c.openStages}>
          <Trophy size={17} />
          毕业片记录
        </button>
      </div>
    </main>
  )
}

function Project({ day: i, show }) {
  const pic = c.coverPhoto(i),
    board = i !== 1 && c.rec(i).board.some((x) => x.caption?.trim() || pic)
  const summary = i === 1 ? c.firstRecord()?.texts?.after : c.rec(i).txt.take
  return (
    <article className="work">
      {pic ? <img alt="我的分镜" src={pic} /> : <Art day={i} />}
      <div className="work-body">
        <small>
          DAY {c.pad(i)}　·　{c.count(i)} / 8 节　·　{c.minutesSpent(i)} 分钟
        </small>
        <h3>{title(i)}</h3>
        <p>{summary || '练习目标　' + c.month[i - 1][6]}</p>
        <div className="actions">
          <button onClick={() => show(i)}>查看手记</button>
          <button onClick={() => c.inspect(i)}>课程</button>
          <button onClick={() => c.go(i, 5)}>剪辑台</button>
          <button onClick={() => c.go(i, 6)}>实拍与分镜</button>
          {board && (
            <>
              <button onClick={() => c.screenBoard(i)}>预演</button>
              <button onClick={() => c.sheet(i)}>导出分镜</button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}

export function Works() {
  const [open, setOpen] = useState(0)
  const entries = c.DAYS.filter((i) => begun(i) || (i === 1 && c.firstRecord()))
  return (
    <main className="shell subpage">
      <div className="between">
        <h1>作品与手记</h1>
        <button className="plain gold" onClick={c.openStages}>
          <Trophy size={17} />
          毕业片记录
        </button>
      </div>
      <p className="muted">随练习自动整理。手记、作业和分镜只保存在当前浏览器。</p>
      {entries.length ? (
        <>
          <div className="between works-top">
            <h2>
              我的练习 <small>{entries.length} 天</small>
            </h2>
            <button onClick={() => c.exportNotes()}>
              <Download size={16} />
              导出全部手记
            </button>
          </div>
          <div className="work-list">
            {[...entries].reverse().map((i) => (
              <Project key={i} day={i} show={setOpen} />
            ))}
          </div>
        </>
      ) : (
        <section className="blank first-project">
          <Art day={1} />
          <h2>从一段出门的戏开始</h2>
          <p>试着剪出两个版本，再写下你换镜头的理由。</p>
          <button className="primary" onClick={() => c.go(1)}>
            <Clapperboard size={18} />
            进入第一天
          </button>
        </section>
      )}
      {open > 0 && (
        <Modal name="导演手记" close={() => setOpen(0)}>
          <h2>第 {open} 天 · 导演手记</h2>
          <div className="journal">{c.journal(open).split('\n').slice(1).join('\n')}</div>
          <div className="actions">
            <button className="primary" onClick={() => c.go(open, 7)}>
              复盘与修改
            </button>
            <button onClick={() => c.exportNotes(open)}>导出手记</button>
          </div>
        </Modal>
      )}
    </main>
  )
}

export function Utilities({ panel, close }) {
  const backup = panel === 'backup',
    name = backup ? '备份与恢复' : '学习指南'
  return (
    <Modal close={close} name={name}>
      <h2>{name}</h2>
      {backup ? (
        <div className="instructions">
          <h3>
            <HardDriveDownload />
            保存到本机
          </h3>
          <p>
            进度保存在当前设备的浏览器中。清理浏览器或换设备前，请导出一份 JSON
            备份，里面有练习进度、手记和分镜图片。自拍原视频和收藏列表不在备份中。
          </p>
          <button className="primary" onClick={() => c.backup()}>
            <Download size={17} />
            导出学习备份
          </button>
          <h3>
            <FileUp />
            从文件恢复
          </h3>
          <p>支持原版课程备份。导入后会替换本机相应记录，请先备份新做的练习。</p>
          <button
            onClick={() => {
              close()
              document.getElementById('restore').click()
            }}
          >
            选择 JSON 文件
          </button>
        </div>
      ) : (
        <div className="instructions">
          <h3>
            <Film />
            先看一遍，再动手试
          </h3>
          <p>
            第一遍按直觉找出关键动作。再看几个版本，留意哪个镜头改变了你的判断。用同一组素材剪两版，比较观众会先发现什么。
          </p>
          <h3>
            <Clock3 />
            每天留多少时间？
          </h3>
          <p>每天八节，时间主要留给排练、拍摄和复剪。时长可以随时切换，课堂计时需手动开启。</p>
          <Hours />
          <h3>
            <PenLine />
            怎样判断自己拍清楚了？
          </h3>
          <p>
            找一位没看过素材的人看一遍，先听他复述，再分享你的意图。记录最早出现分歧的那一秒，改一处，再试一次。
          </p>
          <button
            onClick={() => {
              close()
              c.openAudit()
            }}
          >
            查看考核标准与课程自审 <ChevronRight size={16} />
          </button>
        </div>
      )}
    </Modal>
  )
}
