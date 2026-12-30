import { results, stageEvidence } from './assessment'
// The experiment uses the class footage. Repeating it with the learner's own
// footage is listed separately in the expandable practice plan.
const exercises = {
  2: [0, '第一眼看人，还是先看见眼镜？'],
  3: [1, '手换地方时，你还认得刚才找过哪里吗？'],
  4: [1, '两个人对视时，眼睛各朝哪边？'],
  5: [2, '早餐拐过墙角，哪一版能看清去向？'],
  6: [1, '谁先伸手，谁让你移开了视线？'],
  7: [2, '切回远处时，手已经握稳了吗？'],
  8: [2, '换掉脸前面那一镜，同一张脸还像原来的心情吗？'],
  9: [2, '赶着穿鞋，哪一步切掉就看不懂了？'],
  10: [3, '他说合适，笑容又维持了多久？'],
  11: [1, '他往旁边看了一眼，你读出了什么？'],
  12: [2, '快门响之前，你最在意谁？'],
  13: [0, '出门时，谁先发现少了东西？'],
  14: [2, '瓶盖松了，人的反应跟上了吗？'],
  15: [2, '门外没人，这一刻是好笑还是失落？'],
  16: [0, '他还在翻提包，你已经知道答案了吗？'],
  17: [2, '伞递到一半，什么让你预感他会改主意？'],
  18: [3, '照片是怎么放下的？哪个动作让你有这种感觉？'],
  19: [2, '伞往旁边移，你先担心谁被淋湿？'],
  20: [2, '递伞时，哪一版能看清谁先放手？'],
  21: [1, '书被移开时，你的目光跟着哪只手？'],
  22: [3, '人离开后，哪一处最亮？你先看向哪里？'],
  23: [1, '是先听到脚步，还是先看到她抬头？'],
  24: [3, '面包怎么分，改变了你对谁的看法？'],
  25: [2, '这只手是要拿走，还是准备让给别人？'],
  26: [0, '只看片头，你正等着什么发生？'],
  27: [2, '她改变主意时，你看见了什么？'],
  28: [3, '你想把最后一眼留给面包还是两个人？'],
  29: [1, '第二只盘子出现时，你已经猜到结尾了吗？'],
  30: [3, '片尾停在这里，你最想记住什么？'],
}
export function experiment(day, lesson) {
  const [beat, question] = exercises[day]
  // Day 7 is an exact frame exercise. Compare the two frames just before the reference cut.
  return { question, frame: day === 7 ? 82 : day === 23 ? 0 : Math.round(24 * lesson.beats[beat][0]) }
}

export function pointTo(selector) {
  const el = document.querySelector(selector)
  if (!el) return
  for (let node = el; node; node = node.parentElement) if (node.tagName === 'DETAILS') node.open = true
  el.scrollIntoView({ block: el.offsetHeight > innerHeight * 0.6 ? 'start' : 'center', behavior: 'instant' })
  if (el.matches('textarea,input:not([type=file]),button')) el.focus({ preventScroll: true })
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.animate(
      [
        { outline: '2px solid #ffc164', outlineOffset: '4px' },
        { outline: '2px solid transparent', outlineOffset: '6px' },
      ],
      { duration: 1500 },
    )
  }
}

// The same saved evidence used in the progress calendar drives the next action.
// Each entry links to the actual input, even after reloading a half-finished lesson.
export function checklist(p, z, day) {
  const text = (k) => !!z.txt[k]?.trim()
  const frames = z.board.filter((s) => s.pic || s.caption.trim()).length
  const tests = results(day, z)
  const saved = (k) => !!z.saved[k]
  const work = [
    [
      [z.seen, '看至片尾', '#blind'],
      [z.mark != null, '记录直觉', z.seen ? '#none' : '#mark'],
    ],
    [[z.watched, '看完三版示范', '#video']],
    [
      [z.slots[0], day === 23 ? '留第一条' : '留第一张', '#capture'],
      [z.slots[1], '换版对照', '#capture'],
      [text('diff'), '说出差别', '[data-text=diff]'],
    ],
    [[z.seq.join('') === '0123', '排好四格', '.pieces']],
    [
      [tests.clear, '符合目标 ' + tests.right + ' / 3 题', '#questionPic'],
      [text('whyCut'), '写下依据', '[data-text=whyCut]'],
    ],
    [
      [saved(0), '保存 A 版', '[data-ed="0"]'],
      [saved(1), '保存 B 版', '[data-ed="1"]'],
      [text('edit'), '写下取舍', '[data-text=edit]'],
    ],
    [
      [frames >= 3, '分镜 ' + Math.min(frames, 3) + '/3', '#shots'],
      [text('take'), '记录成果', '[data-text=take]'],
      [text('transfer'), '实作验证', '[data-text=transfer]'],
      [z.checks.shot, '实作确认', '[data-tick=shot]'],
    ],
    [
      [text('expect'), '预测', '[data-text=expect]'],
      [text('heard') || text('viewer'), '反馈', z.guest ? '[data-text=viewer]' : '[data-text=heard]'],
      [text('fix'), '修改', '[data-text=fix]'],
      [
        text('change') && z.checks.review,
        '复看',
        text('change') ? '[data-tick=review]' : '[data-text=change]',
      ],
      ...stageEvidence(day, z),
    ],
  ]
  return work[p]
}
