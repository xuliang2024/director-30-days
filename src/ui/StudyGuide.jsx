import React from 'react'
import { BookOpen, ChevronRight, Clapperboard, ArrowUpRight, RotateCcw } from 'lucide-react'
import * as c from '../training/runtime'
import guide from '../training/guide.json'
import { results, milestones, stageState, stageEvidence } from '../training/assessment'
import './study.css'

const score = (day) => results(day, day === 1 ? c.firstRecord() : c.rec(day))
export function QuizReview({ day }) {
  const mark = score(day)
  return (
    <div className="grading">
      <div className="bar">
        <b>选镜判断</b>
        <span>
          首次答对 {mark.firstRight} / 已答 {mark.attempted}　·　当前达标 {mark.right} / {mark.total}
        </span>
      </div>
      {mark.wrong.length > 0 && (
        <div className="row mt">
          <small>待订正</small>
          {mark.wrong.map((j) => (
            <button
              key={j}
              className="s"
              onClick={() => document.querySelector('#stage [data-q="' + j + '"]')?.click()}
            >
              <RotateCcw size={14} /> 第 {j + 1} 题
            </button>
          ))}
        </div>
      )}
      {mark.clear ? (
        <label className="field">
          选一题说清判断依据
          <textarea
            data-text="whyCut"
            rows={2}
            defaultValue={c.rec(day).txt.whyCut || ''}
            placeholder="第几秒看见或听到了什么？换个目标，哪种拍法也成立？"
          />
        </label>
      ) : (
        <p className="note">每题先读目标再看片。订正后再写一条画面或声音依据，首答记录会保留。</p>
      )}
    </div>
  )
}

export function Sources({ ids }) {
  return (
    <div className="readings">
      {ids.map((id) => {
        const { title, section, note, url } = guide.refs[id]
        return (
          <article key={id}>
            <a href={url} target="_blank" rel="noopener noreferrer">
              {title} <ArrowUpRight size={16} />
            </a>
            <small>{section}</small>
            <p>{note}</p>
          </article>
        )
      })}
      <small>原文需联网查看。练习、题目和验收办法由本课设计，引用资料不代表院校认证。</small>
    </div>
  )
}
export function StudyGuide({ day, part }) {
  const g = guide.days[day]
  const mark = score(day)
  const task = part === 2 || part === 5 || part === 6
  const quiz = part === (day === 1 ? 1 : 4)
  const old = quiz && mark.prior.some(Boolean)
  return (
    <section className="field-guide">
      {task && (
        <div className="field-test">
          <b>
            <Clapperboard size={17} />
            换你试一条
          </b>
          <p>{g.lab}</p>
        </div>
      )}
      {part === 7 && day === 1 && (
        <div className="field-test">
          <b>把题目留给自己</b>
          <p>{g.transfer}</p>
        </div>
      )}
      <details className="reading-guide">
        <summary>
          <BookOpen size={18} />
          <span>本课知识点与专业出处</span>
          <small>{g.refs.length} 份</small>
          <ChevronRight size={16} />
        </summary>
        <div className="reading-content">
          <h3>{day === 1 ? '景别与信息' : c.S[day].term}</h3>
          <p>{g.principle}</p>
          {!task && (
            <div className="field-test">
              <b>对照实验</b>
              <p>{g.lab}</p>
            </div>
          )}
          <p>
            <b>实作验收　</b>
            {g.transfer}
          </p>
          <Sources ids={g.refs} />
        </div>
      </details>
      {old && (
        <details className="prior">
          <summary>旧版选择已留档 · 新题请重新判断</summary>
          <p className="note">题目和选项已改版，旧选择不换算成新成绩。原有作品、手记和计时照常保留。</p>
          {mark.prior.map(
            (v, j) =>
              v && (
                <p key={j}>
                  {j + 1}　{v}
                </p>
              ),
          )}
        </details>
      )}
    </section>
  )
}

export function EvidenceBoard() {
  const marks = c.DAYS.map(score)
  const sum = (k) => marks.reduce((s, r) => s + r[k], 0)
  const prior = marks.filter((r) => r.prior.some(Boolean)).length
  const todo = c.DAYS.filter((d) => marks[d - 1].wrong.length)
  const screenings = c.DAYS.filter((d) =>
    d === 1 ? c.firstRecord()?.texts?.guestQuote?.trim() : c.rec(d).txt.viewer?.trim(),
  ).length
  const passed = c.DAYS.filter((d) => c.gates(d)[d === 1 ? 1 : 4]).length
  const delivered = c.DAYS.slice(-7).filter((d) => c.capstoneStatus(d).done).length
  const finished = milestones.filter((day) => stageEvidence(day, c.rec(day)).every((r) => r[0])).length
  const outside = milestones.filter(
    (day) => c.rec(day).checks.diagnosis === 3 && stageEvidence(day, c.rec(day)).every((r) => r[0]),
  ).length
  const summaries = [
    ['首次答对', sum('firstRight'), sum('attempted') + ' 已答'],
    ['订正后达标', sum('right'), '95 题'],
    ['选镜与依据', passed, '30 天'],
    ['初看者原话', screenings, '30 天'],
  ]
  return (
    <section className="evidence-board">
      <h2>导演能力复核</h2>
      <p className="muted">首答看独立判断，订正看理解，作品要用观众反馈和改剪来验证。</p>
      <div className="score-row">
        {summaries.map(([label, n, unit]) => (
          <div key={label}>
            <small>{label}</small>
            <strong>{n}</strong> <small>/ {unit}</small>
          </div>
        ))}
      </div>
      {prior > 0 && (
        <p className="note">
          已留存 {prior}{' '}
          天的旧版选择。新题要重答，原有手记与作品仍在。新版增加了实作和复测要求，部分小节会重新显示待完成。
        </p>
      )}
      <details className="remedial" open={todo.length > 0 || undefined}>
        <summary>
          待订正 {sum('answered') - sum('right')} 题　·　未答 {95 - sum('answered')} 题
        </summary>
        {todo.map((d) => (
          <div className="bar" key={d}>
            <b>第 {d} 天</b>
            <span>第 {marks[d - 1].wrong.map((i) => i + 1).join('、')} 题</span>
            <button className="s" onClick={() => c.revisit(d, marks[d - 1].wrong[0])}>
              去订正 →
            </button>
          </div>
        ))}
        {marks.some((r) => !r.clear) && (
          <button
            className="s"
            onClick={() => {
              const index = marks.findIndex((r) => !r.clear)
              c.revisit(index + 1, marks[index].next)
            }}
          >
            从第一道待练题继续 →
          </button>
        )}
        {marks.every((r) => r.clear) && <p>选镜判断已全部订正。再查下方的复测记录。</p>}
      </details>
      <div className="bar stage-title">
        <h3>四次换场复测</h3>
        <small>
          证据已填 {finished}/4　·　自报观众能复述并指出依据 {outside}/4
        </small>
      </div>
      <div className="stage-grid">
        {milestones.map((day, k) => (
          <button key={day} onClick={() => c.go(day, 7)}>
            <span>
              第 {c.pad(day)} 天　{['赶电梯', '多摆一副碗筷', '门外脚步', '毕业首映'][k]}
            </span>
            <small>{stageState(day, c.rec(day))}</small>
            <ChevronRight size={16} />
          </button>
        ))}
      </div>
      <p className="note">
        毕业片制作记录 {delivered}/7。
        {delivered === 7 && finished === 4 && c.DAYS.every((i) => c.count(i) === 8)
          ? outside === 4
            ? '练习与自报试映证据已齐，建议带成片请人评阅。'
            : '练习已齐，仍有待试映或复练的项目。'
          : '请逐项补齐练习、复测与毕业片记录。'}
        网页只核对记录，无法替你判断表演和叙事质量。
      </p>
      <details className="rubric">
        <summary>评分方法与依据</summary>
        <p>能说清　给出具体镜头或声音证据，并尝试另一种解释。</p>
        <p>能做出　拿出原剪和改剪，说明目标、单一改动和代价。</p>
        <p>
          能迁移　换成陌生题材，先让初看者复述。记录没看懂的地方，按反馈回到相应课节重练。只有自查时保留待试映标记。
        </p>
        <Sources ids={['alignment', 'exam', 'pew']} />
      </details>
    </section>
  )
}
