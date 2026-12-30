import guide from './guide.json'
import legacy from './legacyChoices.json'
import { S } from './scenes'

export const milestones = [9, 15, 23, 30]
export const craft = ['表演', '声音', '剪辑']
export const keyOf = (day) => (day === 1 ? guide.days[1].keys : S[day].quiz.map((q) => q[4]))

// Old answer numbers refer to different options. Retain the original selections for the journal.
export function migrateQuiz(record) {
  if (record.quizEdition !== 2) {
    if (record.quiz.some((n) => n != null)) record.priorQuiz = record.quiz.slice()
    record.quiz = [null, null, null]
    record.qi = 0
    record.quizEdition = 2
    record.firstTry = []
  }
  if (!Array.isArray(record.firstTry)) record.firstTry = []
}

export function results(day, record) {
  const key = keyOf(day)
  const raw = day === 1 ? record?.answers : record?.quiz
  const current = record?.quizEdition === 2
  const chosen = current ? raw || [] : []
  const old = current ? record.priorQuiz : raw
  const first = current ? record.firstTry || [] : []
  const prior = key.map((_, j) => legacy[day][j][old?.[j]]).map((x) => (typeof x === 'string' ? x : ''))
  const right = key.filter((k, j) => chosen[j] === k).length
  const wrong = key.flatMap((k, j) => (chosen[j] != null && chosen[j] !== k ? [j] : []))
  return {
    right,
    total: key.length,
    prior,
    wrong,
    clear: right === key.length,
    answered: key.filter((_, j) => chosen[j] != null).length,
    firstRight: key.filter((k, j) => first[j] === k).length,
    attempted: key.filter((_, j) => first[j] != null).length,
    next: key.findIndex((k, j) => chosen[j] !== k),
  }
}

export function stageEvidence(day, z) {
  if (!milestones.includes(day)) return []
  const text = (k) => Boolean(z.txt[k]?.trim())
  const n = z.checks.diagnosis
  const rows = [
    [Number.isInteger(n) && n >= 0 && n <= 4, '复测判断', '#exam'],
    [text('checkpoint'), '复测依据', '[data-text=checkpoint]'],
  ]
  if (n >= 0 && n < 4) rows.push([text('screenQuote'), '复测原话', '[data-text=screenQuote]'])
  if (day === 30) {
    const duration = Number(z.cap?.mode === 'report' ? z.cap?.fields?.seconds : z.cap?.video?.duration)
    const limit = duration >= 120 && duration <= 300 ? duration : 300
    const times = new Set()
    craft.forEach((name, j) => {
      const key = 'timecode' + j
      const entry = z.txt[key]?.trim() || ''
      const parsed = entry.match(/^(\d{1,2})[:：]([0-5]\d)\s*([^\d\s].*)$/u)
      const t = parsed ? Number(parsed[1]) * 60 + Number(parsed[2]) : -1
      const valid = t >= 0 && t < limit && !times.has(t)
      if (valid) times.add(t)
      rows.push([
        valid,
        name + (t < 0 ? '时间码与理由' : t >= limit ? '超出片长' : !valid ? '时间码重复' : '时间码与理由'),
        '[data-text=' + key + ']',
      ])
    })
    rows.push([text('keepReason'), '保留理由', '[data-text=keepReason]'])
  }
  return rows
}
export function stageState(day, z) {
  const pending = stageEvidence(day, z).find((r) => !r[0])
  if (pending) return '还缺' + pending[1]
  if (z.checks.diagnosis === 4) return '自查已记 · 待试映'
  return z.checks.diagnosis === 3 ? '已有观众依据' : '按反馈复练'
}
