// The animations share a register function, but each scene pack owns its drawing state.
export const S = {}
const register = (day, lesson) => {
  S[day] = lesson
}
;(() => {
  'use strict'
  const TAU = 2 * Math.PI,
    { sin, cos, abs, round } = Math,
    cl = (n) => Math.min(1, Math.max(0, n)),
    sm = (t, a, b) => {
      let p = cl((t - a) / (b - a))
      return p * p * (3 - 2 * p)
    },
    between = (t, a, b, c, d) => sm(t, a, b) - sm(t, c, d),
    mix = (x, y, p) => x + (y - x) * p
  let g
  const ink = '#243145',
    night = '#192c3d',
    teal = '#197877',
    pale = '#ffebc4',
    gold = '#f4b347',
    coral = '#d94e35',
    skin = '#ffb786',
    shade = '#bc6043',
    hair = '#292838',
    milk = '#fff9df',
    wood = '#af5636',
    leaf = '#407855'
  function place(x, y, r, fn, sx = 1, sy = sx) {
    g.save()
    g.translate(x, y)
    g.rotate(r)
    g.scale(sx, sy)
    fn()
    g.restore()
  }
  function paint(c, o, w = 2) {
    if (c) {
      g.fillStyle = c
      g.fill()
    }
    if (o) {
      g.lineCap = 'round'
      g.lineJoin = 'round'
      g.strokeStyle = o
      g.lineWidth = w
      g.stroke()
    }
  }
  function rect(x, y, w, h, c, r = 0, o, z) {
    g.beginPath()
    g.roundRect(x, y, w, h, r)
    paint(c, o, z)
  }
  function el(x, y, w, h, c, r = 0, o, z) {
    g.beginPath()
    g.ellipse(x, y, w, h, r, 0, TAU)
    paint(c, o, z)
  }
  function shape(c, ...p) {
    g.beginPath()
    g.moveTo(p[0], p[1])
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
    g.closePath()
    paint(c)
  }
  function stroke(c, w, ...p) {
    g.beginPath()
    g.moveTo(p[0], p[1])
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
    paint(null, c, w)
  }
  function arc(c, w, x, y, u, v, X, Y) {
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(u, v, X, Y)
    paint(null, c, w)
  }
  function form(c, ...a) {
    g.beginPath()
    g.moveTo(a[0], a[1])
    for (let i = 2; i < a.length; i += 6) g.bezierCurveTo(...a.slice(i, i + 6))
    paint(c)
  }
  function fade(y, h, ...c) {
    let a = g.createLinearGradient(0, y, 0, y + h)
    c.forEach((v, i) => a.addColorStop(i / (c.length - 1), v))
    return a
  }
  function halo(x, y, r, c) {
    let a = g.createRadialGradient(x, y, 0, x, y, r)
    a.addColorStop(0, c)
    a.addColorStop(1, c.slice(0, 7) + '00')
    el(x, y, r, r, a)
  }
  function text(s, x, y, size, c, weight = 600) {
    g.font = weight + ' ' + size + 'px system-ui,sans-serif'
    g.fillStyle = c
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(s, x, y)
  }
  function camera(x = 480, y = 270, k = 1) {
    g.scale(k, k)
    g.translate(
      -Math.min(960 - 960 / k, Math.max(0, x - 480 / k)),
      -Math.min(540 - 540 / k, Math.max(0, y - 270 / k)),
    )
  }
  function windowPane(x, y, w, h) {
    rect(x - 11, y - 11, w + 22, h + 22, '#965b42', 8)
    rect(x - 6, y - 6, w + 12, h + 12, milk, 6)
    rect(x, y, w, h, fade(y, h, '#86c7d4', '#d5e5d0', '#fee8bb'))
    el(x + w * 0.72, y + h * 0.22, w * 0.116, w * 0.116, '#fff5bf')
    halo(x + w * 0.72, y + h * 0.22, w * 0.31, '#fffc9066')
    for (let i = 0; i < 7; i++) {
      let xx = x + (i * w) / 7,
        yy = y + h * (0.64 + 0.13 * sin(i * 4))
      rect(xx, yy, w / 7, y + h - yy, i % 2 ? '#9dbbbc' : '#bcd3c5')
      for (let j = 0; j < 3; j++) rect(xx + 4, yy + 8 + j * h * 0.055, w / 12, 4, '#f5edce')
    }
    for (let i = 0; i < 5; i++) {
      let wy = y + h * 0.74
      el(x + w * (0.12 + i * 0.18), wy + sin(i) * w * 0.035, w * 0.115, h * 0.13, i % 2 ? '#739e73' : '#92b575')
    }
    rect(x + w * 0.49, y, 8, h, milk)
    rect(x, y + h * 0.47, w, 8, milk)
    rect(x - 17, y + h, w + 34, 13, '#be7048', 4)
    shape('#fffcd133', x + w * 0.5, y, x + w * 0.8, y, x + w * 0.31, y + h, x, y + h)
  }
  function plant(x, y, k = 1) {
    place(
      x,
      y,
      0,
      () => {
        el(0, 0, 54, 8, '#7e472025')
        for (let i = -3; i <= 3; i++) {
          let a = i * 0.43,
            r = 84 + 16 * cos(i * 4.3),
            X = sin(a) * r,
            Y = -38 - cos(a) * r
          arc(leaf, 4, 0, -32, 0, -78, X, Y)
          el(X, Y, 13, 33, [leaf, '#79a451', '#356754'][Math.abs(i) % 3], a)
          stroke('#c8d28199', 1.5, X - sin(a) * 22, Y + cos(a) * 22, X + sin(a) * 16, Y - cos(a) * 16)
        }
        shape(wood, -34, -50, 33, -50, 23, -2, -24, -2)
        rect(-38, -56, 76, 15, '#da7148', 6)
        rect(-17, -38, 11, 27, '#e19863', 4)
      },
      k,
    )
  }
  function picture(x, y, w, h) {
    rect(x - 3, y + 4, w + 8, h + 7, '#99543035', 3)
    rect(x, y, w, h, milk, 2, '#995336', 6)
    rect(x + 10, y + 10, w - 20, h - 20, '#ffda96')
    el(x + w * 0.61, y + h * 0.35, w * 0.146, w * 0.146, coral)
    shape(
      '#529880',
      x + 10,
      y + h * 0.7,
      x + w * 0.34,
      y + h * 0.4,
      x + w - 10,
      y + h * 0.73,
      x + w - 10,
      y + h - 10,
      x + 10,
      y + h - 10,
    )
    shape(
      '#2a5161',
      x + 10,
      y + h * 0.85,
      x + w * 0.68,
      y + h * 0.57,
      x + w - 10,
      y + h * 0.7,
      x + w - 10,
      y + h - 10,
      x + 10,
      y + h - 10,
    )
  }
  function wall(y = 413) {
    rect(0, 0, 960, 540, fade(0, y, '#f8dab3', '#f9e8c7', '#e2b990'))
    rect(0, y, 960, 540 - y, fade(y, 540 - y, '#cb8c5d', '#ecc994'))
    rect(0, y - 19, 960, 21, '#b26e40')
    rect(0, y - 21, 960, 5, '#fff1c3')
    for (let i = 0; i < 11; i++) stroke('#85472f33', 2, i * 99, y + 3, i * 139 - 228, 540)
    shape('#fff9b967', 0, y - 164, 249, y - 212, 520, 540, 110, 540)
  }
  function clock(x, y, k, t = 0) {
    place(
      x,
      y,
      0,
      () => {
        el(3, 5, 62, 62, '#5b311b22')
        el(0, 0, 61, 61, milk, 0, ink, 7)
        for (let i = 0; i < 12; i++) place(0, 0, (i * TAU) / 12, () => stroke('#9a6242', 2.5, 0, -46, 0, -51))
        stroke(ink, 5, -24, -12, 0, 0, 13, -38)
        stroke(coral, 2.8, 0, 0, 42 * cos(t * 1.6), 42 * sin(t * 1.6))
        el(0, 0, 5, 5, wood)
      },
      k,
    )
  }
  function table(y = 392) {
    rect(0, y, 960, 550 - y, fade(y, 550 - y, '#f4c080', '#dd8955'))
    rect(0, y - 4, 960, 8, '#ffe5aa')
    for (let i = 0; i < 12; i++) {
      let Y = y + 8 + ((i * 37) % 133)
      stroke('#b4502d22', 1.8, i * 82, Y, i * 82 + 71, Y)
    }
  }
  function face(x, y, scale, t, gender, dir, emotion = 'calm', angle = 0, look = 0, glasses = null) {
    place(
      x,
      y,
      angle,
      () => {
        let female = gender === 1,
          h = female ? hair : night
        if (female) {
          el(-26, -29, 66, 71, h)
          el(-62, -62, 39, 34, h)
          arc('#513936', 5, -87, -65, -76, -88, -53, -86)
        }
        el(-3, -17, 72, 76, h)
        el(0, 4, 65, 71, skin)
        for (let a of [-1, 1]) {
          el(a * 62, 8, 10, 15, skin)
          el(a * 64, 11, 4, 8, '#da7859')
          if (female) el(a * 63, 22, 4, 5, '#fff5a7')
        }
        el(dir * 8, 15, 56, 60, skin)
        if (female) {
          form(
            h,
            -67,
            9,
            -59,
            -12,
            -28,
            -5,
            -9,
            -49,
            14,
            -22,
            48,
            -35,
            65,
            -6,
            67,
            -46,
            39,
            -91,
            -9,
            -87,
            -52,
            -83,
            -85,
            -48,
            -67,
            9,
          )
          arc('#54404a', 5, -55, -48, -46, -71, -19, -74)
        } else {
          form(
            h,
            -65,
            7,
            -80,
            -28,
            -82,
            -88,
            -11,
            -92,
            18,
            -104,
            33,
            -80,
            57,
            -89,
            64,
            -57,
            54,
            -53,
            74,
            -44,
            49,
            -18,
            25,
            -25,
            1,
            -40,
            -10,
            -21,
            -44,
            -31,
            -65,
            7,
          )
          arc('#385065', 6, -48, -60, -27, -72, 1, -64)
        }
        const blink = (t + 0.31 * gender) % 2.94 < 0.092,
          wide = emotion === 'oh',
          sad = emotion === 'worry'
        place(dir * 13, 0, 0, () => {
          for (let a of [-1, 1]) {
            let xx = a * 25,
              yy = 5 + look * 7
            el(a * 33, 23, 12, 5, '#e8785f90')
            if (blink) arc(h, 3.3, xx - 8, yy, xx, yy + 5, xx + 9, yy)
            else {
              el(xx, yy, 11, wide ? 16 : 12, '#fffaeb')
              el(xx + dir * 4.3, yy + look * 4, 7.1, wide ? 11.6 : 9.6, ink)
              el(xx + dir * 4.3 + 2, yy + look * 4 - 4, 2.4, 2.4, '#fff')
            }
            let bh = wide ? -24 : -16
            arc(h, 4, xx - 9, bh + (sad ? -a * 4 : 0), xx, bh - 5, xx + 9, bh + (sad ? a * 4 : 0))
          }
          stroke('#ca714f', 2.3, 4 * dir, 15, 8 * dir, 22, 3 * dir, 23)
          let xx = 6 * dir
          if (wide) el(xx, 40, 6, 8, '#8e4238')
          else arc('#863e36', 3.3, xx - 12, 39, xx, emotion === 'smile' ? 55 : sad ? 29 : 41, xx + 12, 39)
        })
        if (glasses) glasses()
      },
      scale,
    )
  }
  function trunk(x, y, c1, c2, shift = 0) {
    stroke('#db8662', 44, x + shift, y + 36, x, y + 112)
    form(
      c1,
      x - 87,
      y + 256,
      x - 86,
      y + 190,
      x - 124,
      y + 88,
      x - 33,
      y + 83,
      x - 17,
      y + 108,
      x + 15,
      y + 108,
      x + 31,
      y + 83,
      x + 118,
      y + 91,
      x + 88,
      y + 196,
      x + 92,
      y + 256,
    )
    arc(c2, 9, x - 39, y + 86, x, y + 137, x + 37, y + 86)
    for (let i = 0; i < 3; i++) el(x, y + 142 + i * 38, 4, 4, c2)
  }
  function arm(x, y, u, v, X, Y, c1, w = 33) {
    stroke(c1, w + 9, x, y, u, v)
    stroke(c1, w, u, v, X, Y)
    el(X, Y, w * 0.53, w * 0.55, skin, 0, shade, 1.2)
    el(X + 8, Y - 9, 8, 6, '#ffd09f', -0.32)
  }
  function paper(x, y, w = 186, h = 85) {
    rect(x - w / 2 + 4, y - h / 2 + 5, w, h, '#5a341b44', 3)
    rect(x - w / 2, y - h / 2, w, h, milk, 4)
    for (let i = -1; i < 3; i++)
      stroke('#92b4b480', 1.5, x - w * 0.4, y + i * h * 0.17, x + w * 0.4, y + i * h * 0.17)
  }
  function book(x, y, c1 = teal, s = 1) {
    place(
      x,
      y,
      0,
      () => {
        rect(-93, -8, 186, 33, '#833c28', 6)
        rect(-92, -8, 181, 28, milk, 5)
        rect(-95, -15, 186, 9, c1, 5)
        rect(-99, -13, 21, 36, c1, 4)
        rect(-96, 17, 190, 8, c1, 3)
      },
      s,
    )
  }
  function mug(x, y, k, c1 = teal) {
    place(
      x,
      y,
      0,
      () => {
        el(0, 0, 39, 7, '#70382433')
        el(32, -33, 17, 17, null, 0, c1, 10)
        rect(-32, -67, 63, 65, c1, 12)
        el(0, -64, 31, 8, '#fff9d9')
        el(0, -62, 26, 5, wood)
        rect(-24, -52, 8, 37, '#fff5d055', 4)
      },
      k,
    )
  }
  function scene(day, data, render) {
    register(day, {
      ...data,
      draw(ctx, t, v) {
        g = ctx
        g.save()
        render(t, v)
        g.restore()
      },
    })
  }

  function d2(t, v) {
    const peep = between(t, 1.7, 2.58, 3.07, 3.71),
      scan = sm(t, 0.35, 1.35),
      up = sm(t, 4.08, 4.9),
      touch = sm(t, 4.73, 5.76),
      slide = sm(t, 5.89, 6.88),
      release = sm(t, 6.95, 7.55)
    let X = 435 + 58 * peep - 22 * up,
      Y = 195 + 17 * scan + 25 * peep - 14 * up,
      hdir = 1 - 1.7 * up + slide * 0.82,
      k = 1
    if (v === 0) {
      k = 2.22
      camera(X + 48, Y + 91, k)
    }
    // B/C share the full frame. Only the opening reflection differs.
    wall()
    windowPane(31, 51, 226, 238)
    picture(722, 48, 147, 176)
    rect(20, 336, 920, 87, '#be8150', 6)
    plant(811, 338, 0.87)
    book(160, 322, coral, 0.8)
    book(152, 297, teal, 0.76)
    trunk(445, 195, '#268085', '#b0d7c6', X - 445)
    face(
      X,
      Y,
      1,
      t,
      1,
      hdir,
      slide > 0.78 ? 'smile' : touch > 0.82 ? 'oh' : 'worry',
      peep * 0.12,
      scan - up,
      () => {
        place(hdir * 12, -69 + 75 * slide, (1 - slide) * -0.08, () => {
          stroke('#a12929', 6, -12, 0, 12, 0)
          for (let side of [-1, 1]) {
            el(29 * side, 0, 24, 20, '#e9f8ff33', 0, '#ad2228', 7)
            el(29 * side, 0, 22, 18, null, 0, '#ff6350', 3)
            stroke('#ffebe099', 3, 29 * side - 8, -5, 29 * side, -11)
          }
          if ((v === 1 && t < 1.55) || (t > 5.65 && t < 6.24)) {
            let r = 8 + (9 * (1 + sin(7 * t))) / 2
            halo(-39, -15, 46, '#ffea898c')
            shape(
              '#ffffe8',
              -39 - r,
              -15,
              -42,
              -18,
              -39,
              -15 - r,
              -36,
              -18,
              -39 + r,
              -15,
              -36,
              -12,
              -39,
              -15 + r,
              -42,
              -12,
            )
          }
        })
      },
    )
    table(392)
    paper(381, 457, 152, 88)
    mug(149, 447, 1, coral)
    let bx = 649 + 42 * peep,
      by = 425 - 90 * peep
    el(653, 444, 127, 12, '#7f301633')
    arm(503, 327, 583, 335, bx - 64, by - 10, '#288388')
    place(bx, by, 0.17 * peep, () => book(0, 0, '#21536b', 1.14))
    el(bx - 84, by - 19, 16, 11, skin)
    let a = touch - release,
      wx = mix(315 + 75 * scan, X - 57, a),
      wy = mix(435, Y - 61 + 69 * slide, a)
    arm(389, 302, 292 - 12 * a, 383 - 127 * a, wx, wy, '#288388', 36)
  }
  function key(x, y, k, r) {
    place(
      x,
      y,
      r,
      () => {
        el(-36, 0, 22, 22, null, 0, '#72401e', 11)
        el(-36, 0, 22, 22, null, 0, '#ffe284', 7)
        stroke('#91572a', 18, -11, 0, 50, 0)
        stroke('#ffcf53', 12, -11, -2, 50, -2)
        for (let d of [31, 49]) stroke('#d98929', 12, d, 1, d, 14)
        stroke('#fff2b8', 3, -17, -6, 46, -6)
        rect(-74, -15, 25, 31, coral, 6)
        el(-61, 1, 4, 4, milk)
      },
      k,
    )
  }
  function d3(t, v) {
    let search = sm(t, 0.1, 0.86),
      lift = between(t, 0.87, 1.31, 1.63, 1.97),
      go = sm(t, 2.18, 3.77),
      uncover = sm(t, 3.78, 4.64),
      grab = sm(t, 4.95, 5.8),
      take = sm(t, 5.86, 7.28)
    let xx = 241 + 399 * go - 206 * uncover + 285 * grab - 92 * take,
      yy = 519 - 191 * search - 42 * lift + 12 * go - 14 * uncover - 35 * grab - 119 * take
    if (v === 1) camera(xx, yy - 40, 1.5)
    if (v === 2) {
      let k = sm(t, 4.24, 5.88)
      camera(480 + 231 * k - 65 * take, 270 - 26 * k - 47 * take, 1 + k * 1.23)
    }
    rect(0, 0, 960, 540, fade(0, 540, '#ffe2a9', '#df9b62'))
    for (let i = 0; i < 10; i++) {
      stroke('#a2593840', 2, 0, 67 * i - 20, 960, 67 * i + 8)
      for (let j = 0; j < 5; j++)
        stroke('#b5693919', 2, 126 * j, 67 * i + j * 7, 126 * j + 72, 67 * i + j * 7 + 3)
    }
    shape('#fff5ca78', 190, 0, 453, 0, 901, 540, 597, 540)
    for (let i = 0; i < 7; i++) place(3, 93, i * 0.69, () => el(34, 0, 69, 15, i % 2 ? leaf : '#7b9d57'))
    el(821, 93, 73, 72, '#7d36182b')
    el(874, 81, 32, 17, null, -0.25, teal, 11)
    el(811, 81, 59, 59, milk, 0, teal, 8)
    el(811, 81, 49, 49, '#884428')
    arc('#d88451', 5, 777, 79, 779, 48, 823, 41)
    place(240, 247, -0.08, () => {
      rect(-122, -141, 235, 295, '#7d3419', 8)
      rect(-114, -132, 218, 274, milk, 7)
      for (let i = 0; i < 12; i++) stroke('#d8bfa4', 2, -86, i * 19 - 90, 75, i * 19 - 90)
      let w = 211 * (1 - 1.63 * lift)
      shape('#bc4a32', -112, -138, -112 + w, -138 - 30 * lift, -112 + w, 129 - 38 * lift, -112, 135)
      if (w > 90) rect(-81, -103, 88, 29, pale, 4)
    })
    place(469, 98, 0.25, () => {
      stroke(ink, 14, -102, 0, 102, 0)
      stroke(gold, 8, 89, 0, 102, 0)
      shape('#91653f', -133, 0, -100, -7, -100, 7)
    })
    let KX = 724 - 92 * take,
      KY = 288 - 119 * take
    el(722, 296, 70, 16, '#9a532d55')
    if (take < 0.01) key(KX, KY, 1, -0.25)
    place(711 - 210 * uncover, 280 + 31 * uncover, -0.08 - 0.16 * uncover, () => {
      rect(-155, -96, 310, 206, '#68361f44', 7)
      rect(-155, -104, 310, 201, '#458d9b', 6)
      shape('#6bb2b4', -155, -104, 0, 19, 155, -104)
      stroke('#275969', 3, -155, -99, 0, 20, 155, -99)
      el(0, 15, 16, 16, '#edbd6b')
    })
    if (take >= 0.01) key(KX, KY, 1 + take * 0.21, -0.25 + 0.38 * take + 0.08 * sin(14 * t) * take)
    let front = xx - 20
    stroke('#3a606e', 79, xx - 106, 611, xx - 44, yy + 82)
    stroke('#abc5b7', 78, xx - 46, yy + 95, xx - 42, yy + 76)
    stroke(skin, 54, xx - 35, yy + 61, xx - 15, yy + 24)
    el(xx - 7, yy + 11, 37, 44, skin, 0.42)
    for (let i = 0; i < 4; i++)
      stroke(skin, 14, xx - 30 + i * 14, yy + 3, xx - 23 + i * 13, yy - 34 + 6 * abs(i - 1) - 2 * grab)
    stroke(skin, 19, xx + 8, yy + 20, xx + 29, yy - 3)
    if (grab > 0.93) {
      el(xx - 22, yy, 18, 15, '#f6ac7b')
      arc('#d88665', 2, xx - 22, yy + 4, xx - 8, yy + 9, xx + 7, yy)
    }
  }

  function duo(x1, x2, t, d1, d2, look1, look2, happy, tilt = 0, shake = 0, reverse = false) {
    wall()
    if (reverse) {
      // Schematic opposite view. Background looks toward the bookcase, seats exchange screen sides.
      rect(22, 22, 150, 322, '#30695e', 5)
      rect(35, 42, 124, 255, null, 4, '#1c5148', 3)
      rect(42, 180, 37, 8, gold, 3)
      rect(322, 42, 319, 272, '#8e5239', 6)
      rect(337, 55, 288, 248, '#5b392e', 4)
      for (let j = 0; j < 3; j++) {
        let y = 134 + j * 80,
          x = 341
        for (let i = 0; i < 12; i++) {
          let w = 18 + (i % 4) * 3,
            h = 52 + ((i * 11 + j * 3) % 22)
          rect(x, y - h, w - 2, h, ['#de7b53', '#68a394', '#f1b354', '#edcb9a', '#376477'][(i * 2 + j) % 5], 2)
          rect(x + 2, y - h + 9, w - 6, 3, '#fff8dcbb', 1)
          x += w
        }
        rect(324, y, 315, 9, '#cb8159')
      }
      picture(773, 69, 131, 150)
      rect(8, 309, 938, 130, '#b36d48', 8)
      plant(845, 310, 0.54)
      g.translate(960, 0)
      g.scale(-1, 1)
    } else {
      windowPane(336, 24, 283, 236)
      picture(51, 58, 119, 156)
      clock(806, 105, 0.78, t * 0.4)
      rect(8, 309, 938, 130, '#b36d48', 8)
      plant(84, 310, 0.58)
      mug(874, 310, 0.76, teal)
    }
    for (let i of [-1, 1]) rect((i < 0 ? 255 : 707) - 102, 219, 201, 213, i > 0 ? '#9e4c30' : '#895042', 44)
    trunk(x1, 183, '#215f78', '#78aaa6')
    face(x1, 181, 1.04, t, 0, d1, happy ? 'smile' : tilt ? 'worry' : 'calm', tilt, look1)
    trunk(x2, 183, '#ea913c', '#fbd188')
    face(x2 + shake, 181, 1.04, t, 1, d2, happy ? 'smile' : 'calm', shake * 0.014, look2)
    table(380)
  }
  function pen(x, y, a) {
    place(
      x,
      y,
      a,
      () => {
        rect(-66, -7, 128, 14, '#ac262a', 5)
        rect(-64, -6, 38, 12, '#fb6445', 3)
        stroke(milk, 3, -21, -5, -21, 5)
        shape('#b88449', 61, -7, 79, 0, 61, 7)
        el(77, 0, 3, 2, ink)
      },
      0.91,
    )
  }
  function palm(x, y, side) {
    place(
      x,
      y,
      0,
      () => {
        el(0, 0, 25, 16, skin)
        el(18, -10, 11, 5, skin, -0.5)
        for (let i = 0; i < 3; i++) stroke(skin, 7, 14, i * 7 - 5, 36 - i * 3, i * 7 - 7)
      },
      side,
      1,
    )
  }
  function d4(t, v) {
    let ask = between(t, 0.18, 0.8, 3.1, 3.64),
      send = sm(t, 3.53, 5.44),
      receive = sm(t, 4.72, 5.49),
      take = sm(t, 5.58, 6.71),
      ready = sm(t, 6.52, 6.98)
    let m = sm(t, 2.97, 3.26) - sm(t, 3.33, 3.78),
      meet = between(t, 1.49, 1.81, 2.96, 3.27)
    if (v < 2) {
      if (t < 1.83) camera(316, 249, 1.57)
      else if (t < 3.75) camera(v === 1 ? 278 : 682, 266, 1.5)
      else if (t > 6.57) camera(v === 1 ? 688 : 272, 266, 1.49)
    } else if (t >= 4.63 && t < 5.95) camera(480, 381, 2.13)
    const reversed = v === 1 && t >= 1.83
    let x1 = 234 + 38 * receive - 27 * take,
      x2 = 728 - 33 * send + 23 * take
    duo(
      x1,
      x2,
      t,
      1.3 - 1.12 * ready,
      -1 - 0.38 * meet + 0.62 * m,
      ready,
      m - 0.15 * meet,
      t > 6.35,
      ask * 0.09,
      sin(12 * t) * 8 * between(t, 1.89, 2.14, 2.67, 3),
      reversed,
    )
    paper(251, 439, 205, 85)
    paper(705, 439, 215, 85)
    mug(81, 437, 0.82, coral)
    for (let i = 0; i < 3; i++) stroke('#364665', 2, 634, 420 + i * 14, 689 + sin(i) * 32, 420 + i * 14)
    if (ready > 0.03) stroke(ink, 2.3, 196, 425, 196 + 96 * sm(t, 6.71, 8), 425 + sin(t * 6))
    let px = 686 + sin(t * 7) * 13 * m - 217 * send - 221 * take
    let py = 359 - 39 * send + 40 * take + sin(t * 19) * 3 * m
    let a = 1.83 * (1 - send) - 0.22 * send + 2.28 * take
    let leftX = 334 + 107 * ask + 103 * receive - 192 * take,
      leftY = 400 - 83 * ask - 82 * receive + 42 * take
    let rightX = 696 - 185 * send + 132 * take
    arm(x1 - 58, 296, x1 - 99, 371, 182, 418, '#215f78')
    arm(x1 + 54, 296, 338 + 25 * ask, 375 - 21 * ask, leftX, leftY, '#215f78', 37)
    if (!receive) palm(leftX, leftY, 1)
    arm(x2 + 54, 297, x2 + 78, 355, 773, 427, '#ea913c')
    arm(x2 - 54, 294, 599, 355, rightX, py + 8 + 37 * take, '#ea913c', 37)
    pen(px, py, a)
    let hold = take > 0.02 ? mix(437, px, take) : mix(px, rightX, send)
    if (t > 5.5) hold = leftX
    el(hold, py + 6, 16, 12, skin, -0.2)
  }
  function cookie(x, y, side, whole = false) {
    place(
      x,
      y,
      0,
      () => {
        g.beginPath()
        g.moveTo(0, -36)
        g.arc(0, 0, 37, -Math.PI / 2, Math.PI / 2)
        g.lineTo(5, 20)
        g.lineTo(-2, 9)
        g.lineTo(4, -10)
        g.lineTo(-1, -22)
        g.closePath()
        if (!whole) paint('#d7842e', '#8f4522', 3)
        for (let [a, b] of [
          [20, 1],
          [9, -16],
          [13, 21],
          [25, -12],
        ])
          el(a, b, 4.8, 4.4, '#6e3625')
      },
      side,
      1,
    )
  }
  function d6(t, v) {
    let a = v === 0 ? 2 : v === 1 ? 1.88 : 3.7,
      b = v === 0 ? 2 : v === 1 ? 3.7 : 1.88
    let go1 = sm(t, a - 0.82, a + 0.34),
      go2 = sm(t, b - 0.82, b + 0.34)
    let back = sm(t, 5.86, 7.41),
      split = sm(t, 4.8, 5.69)
    let yield1 = v === 1 ? between(t, 3.46, 4.11, 4.26, 5) : 0,
      yield2 = v === 2 ? between(t, 3.3, 3.96, 4.25, 5) : 0
    let x1 = 248 + 36 * go1 - 30 * back - 20 * yield1,
      x2 = 712 - 36 * go2 + 30 * back + 19 * yield2
    let look1 = 1 - sm(t, v === 2 ? 2.61 : 2.26, v === 2 ? 2.86 : 2.61) + sm(t, 4.38, 4.9),
      look2 = 1 - sm(t, v === 1 ? 2.61 : 2.26, v === 1 ? 2.86 : 2.61) + sm(t, 4.38, 4.9)
    duo(x1, x2, t, 0.61 + 0.39 * (1 - look1), -0.61 - 0.39 * (1 - look2), look1, look2, t > 5.5, 0.04 * yield1)
    mug(102, 447, 0.88, '#b64c30')
    mug(854, 447, 0.89, teal)
    el(480, 435, 117, 50, '#79383266')
    el(480, 429, 114, 48, milk)
    el(480, 429, 95, 37, '#f6e8c5', 0, '#7cb8ae', 4)
    for (let i = 0; i < 9; i++) el(484 + 68 * sin(i * 4.1), 429 + 23 * cos(i * 4.2), 2, 2, '#a7724c')
    for (let n of [-1, 1]) {
      let q = n < 0 ? go1 : go2,
        ret = n < 0 ? yield1 : yield2
      let x = n < 0 ? x1 : x2,
        col = n < 0 ? '#215f78' : '#ea913c'
      let X = 480 + n * (183 - 118 * q + 54 * ret - 26 * split + 128 * back),
        Y = 420 - 22 * q - 62 * split - 84 * back
      arm(x + 56 * n, 296, x + n * 82, 365, x + n * 57, 417, col)
      arm(x - 54 * n, 292, x - 67 * n, 382 - 46 * split - 48 * back, X, Y, col, 37)
      if (split < 0.75) palm(X, Y, -n)
    }
    let y = 416 - 76 * split - 85 * back
    if (t < 5.81) el(480, y, 37, 37, '#d7842e', 0, '#8f4522', 3)
    for (let n of [-1, 1]) {
      let X = 480 + n * (8 * sm(t, 5.81, 6.04) + 130 * back)
      cookie(X, y, n, t < 5.81)
      if (split > 0.73) el(X + n * 27, y + 14, 15, 9, skin, n * 0.4)
    }
  }

  function doorway(x, y, w, h, col) {
    rect(x - 7, y - 9, w + 14, h + 12, '#7b3b2e', 4)
    rect(x, y, w, h, ink, 3)
    rect(x + 6, y + 6, w - 12, h - 6, col, 2)
    rect(x + 19, y + 17, w - 38, h * 0.46, null, 5, '#16364277', 3)
    rect(x + 19, y + h * 0.58, w - 38, h * 0.37, null, 4, '#601c162e', 3)
    el(x + 27, y + h * 0.61, 8, 8, gold)
    stroke('#f3b753', 6, x + 27, y + h * 0.61, x + 52, y + h * 0.61)
  }
  function toast(x, y, k) {
    place(
      x,
      y,
      0,
      () => {
        el(0, 12, 69, 10, '#6f34152d')
        rect(-67, -4, 134, 15, wood, 6)
        rect(-66, -7, 132, 8, '#d78f46', 4)
        el(-17, -8, 39, 9, '#fff4df')
        rect(-46, -29, 61, 20, '#91441f', 6)
        rect(-43, -31, 56, 17, '#eea647', 7)
        el(-13, -32, 27, 7, milk)
        el(-13, -36, 10, 7, '#ffb22b')
        mug(38, -9, 0.59, coral)
      },
      k,
    )
  }
  function d5(t, v) {
    const cross = sm(t, 1.13, 3.57),
      turn = sm(t, 3.39, 4.84),
      home = sm(t, 4.64, 6.68),
      lift = sm(t, 0.79, 1.15),
      set = sm(t, 6.76, 7.23),
      walk = between(t, 1.1, 1.56, 6.31, 6.68)
    let x = 158 + 596 * cross - 452 * home,
      y = 204 + 287 * turn,
      h = sin((cross + turn + home) * Math.PI * 3.93) * walk
    let dir = 1 - 2 * turn,
      TX = x + 68 * dir,
      TY = y - 58 - 30 * lift + 31 * set
    if (v === 0) {
      if (t < 3.24) camera(x + 64, y - 48, 1.9)
      else if (t < 4.99) camera(TX, TY - 5, 3.86)
      else camera(x - 61, y - 101, 1.84)
    }
    if (v === 1) camera(x + dir * 87, y - 78, 1.16 + 0.31 * (1 - between(t, 2.6, 3.15, 4.97, 5.82)))
    rect(0, 0, 960, 540, fade(0, 540, '#fae7c2', '#ecc18f'))
    for (let i = 0; i < 9; i++) stroke('#b4704122', 2, 0, 122 + i * 51, 960, 122 + i * 51)
    for (let i = 0; i < 14; i++) stroke('#b470411a', 2, 15 + i * 76, 106, 15 + i * 76, 540)
    rect(0, 0, 960, 125, '#ffe3b0')
    rect(0, 114, 960, 12, '#ae643c')
    for (let i = 0; i < 3; i++) {
      rect(i * 84, 0, 81, 61, '#5d9d90', 4)
      rect(i * 84 + 31, 47, 20, 4, gold, 2)
    }
    rect(0, 71, 276, 62, '#cd734a')
    rect(0, 67, 283, 10, milk, 3)
    mug(47, 70, 0.58, teal)
    windowPane(308, 10, 169, 82)
    picture(560, 14, 82, 89)
    rect(647, 131, 276, 381, '#488376', 14)
    for (let i = 0; i < 9; i++) rect(666, 141 + i * 42, 239, 7, '#b2c28b', 4)
    rect(0, 232, 604, 158, '#d49964', 5)
    rect(0, 238, 591, 135, '#f1c588')
    rect(0, 230, 607, 15, milk, 6)
    rect(0, 372, 593, 18, '#af5e3c')
    for (let i = 0; i < 13; i++) rect(605, 241 + i * 10, 11, 5, '#d88d4a')
    picture(353, 259, 92, 94)
    clock(505, 308, 0.7, 0)
    plant(564, 382, 0.48)
    doorway(33, 281, 127, 180, teal)
    rect(52, 318, 79, 21, '#f6dca2', 4)
    text('201', 91, 329, 16, ink)
    rect(179, 428, 94, 62, wood, 5)
    rect(164, 425, 120, 12, '#f1a45e', 4)
    rect(188, 143, 101, 52, wood, 4)
    rect(171, 141, 128, 11, '#ffdda1', 6)
    el(x, y, 53, 9, '#67352748')
    place(x, y, 0, () => {
      for (let i of [-1, 1]) {
        let sx = i * (12 + 16 * h)
        stroke(ink, 15, 10 * i, -64, sx, -10)
        el(sx + dir * 6, -4, 14, 6, '#592e24')
      }
      rect(-31, -107 - abs(h) * 4, 62, 58, '#237377', 16)
      rect(-21, -101, 40, 41, '#b9d0b5', 4)
      stroke(ink, 10, 0, -119, 0, -105)
      face(0, -132 - abs(h) * 4, 0.408, t, 0, dir, t > 6.6 ? 'smile' : 'calm', 0.04 * h, 0.72)
      for (let i of [-1, 1]) {
        let wx = 68 * dir + i * 24,
          wy = TY - y + 4
        stroke('#2c767c', 14, i * 18, -95, wx * 0.5, -73, wx, wy)
        el(wx, wy, 8, 8, skin)
      }
    })
    toast(TX, TY, 0.83)
  }
  function bottle(x, y, r = 0) {
    place(
      x,
      y,
      r,
      () => {
        el(0, 55, 43, 7, '#582b212e')
        form(
          '#f7fbeb',
          -18,
          -78,
          -18,
          -44,
          -38,
          -51,
          -38,
          -17,
          -38,
          61,
          -39,
          59,
          0,
          59,
          39,
          59,
          38,
          61,
          38,
          -17,
          38,
          -51,
          18,
          -44,
          18,
          -78,
        )
        rect(-22, -84, 44, 15, '#1e7c95', 5, ink, 1.6)
        rect(-38, -16, 76, 57, '#379bb1', 3)
        el(-1, 12, 30, 22, milk)
        text('牛奶', 0, 14, 18, '#24536a', 800)
        rect(-31, -26, 6, 56, '#fff5ea66', 3)
      },
      0.94,
    )
  }
  function d7(t, v, edit = false) {
    let op = sm(t, 0.78, 1.77) - sm(t, 7.1, 7.66),
      toward = sm(t, 2.17, 3.31),
      lift = sm(t, 3.52, 4.4),
      out = sm(t, 4.09, 5.59),
      down = sm(t, 5.67, 6.53),
      letgo = sm(t, 6.58, 7.06)
    let X = 329 + 335 * out,
      Y = 253 - 69 * lift + 156 * down,
      hx = 690 - 96 * toward + 102 * out
    // Frame zero is the first frame. All timings, including the grip at F84, are shared.
    const cut = [80, 84, 88][v] / 24
    const view = edit ? v : t < 1.95 || t >= 6.83 ? -1 : t < cut ? 1 : 0
    if (view === 0) camera(530, 260, 1.1)
    if (view === 1) camera(327, 241, 1.99)
    if (view === 2) camera(X - 18, Y + 13, 2.22)
    wall()
    picture(787, 41, 114, 154)
    rect(38, 16, 441, 485, '#3f737e', 24)
    rect(54, 34, 407, 447, '#bed8ce', 19)
    rect(77, 58, 355, 389, fade(60, 388, '#c9fcf5', '#ecf8d9', '#aed7cd'), 9)
    rect(161, 65, 202, 13, milk, 6)
    halo(269, 127, 204, '#ffffd088')
    for (let y of [147, 309, 397]) {
      rect(68, y, 376, 14, '#669ea5', 5)
      rect(72, y, 371, 5, '#feffdf')
    }
    for (let i = 0; i < 4; i++) {
      el(146 + i * 51, 128, 24, 19, i % 2 ? '#85a443' : '#e57034')
      el(146 + i * 51, 109, 7, 6, leaf)
    }
    rect(106, 245, 127, 59, '#ffc46e', 10)
    rect(102, 241, 137, 10, wood, 5)
    for (let i = 0; i < 4; i++) {
      el(147 + 42 * i, 369, 28, 27, i % 2 ? '#4e8a52' : '#92b554')
    }
    if (out < 0.001) bottle(X, Y)
    let dw = 426 * (1 - op)
    if (dw > 1) {
      rect(36, 21, dw, 471, '#358590', 14)
      rect(45, 27, Math.max(2, dw - 16), 13, '#85beba', 4)
      if (dw > 54) {
        rect(36 + dw - 45, 171, 16, 173, '#143743', 9)
        rect(36 + dw - 42, 166, 8, 169, milk, 4)
      }
      if (dw > 224) {
        place(194, 149, 0.1, () => {
          rect(-61, -52, 122, 104, '#fff0c9')
          el(0, -38, 10, 10, coral)
          stroke('#c2875f', 4, -42, -11, 29, -11)
          stroke('#c2875f', 4, -42, 5, 21, 5)
        })
        el(98, 99, 17, 17, coral)
      }
    }
    trunk(hx, 191, '#c6613c', '#ffc687')
    face(hx, 173, 0.92, t, 0, -0.83, t > 6.5 ? 'smile' : 'calm', -0.09, 0.68)
    rect(473, 402, 490, 142, '#a65d42', 4)
    rect(465, 387, 501, 27, '#ecb36d', 6)
    rect(473, 386, 489, 7, pale)
    plant(883, 388, 0.83)
    let reach = between(t, 0.02, 0.75, 1.16, 1.9),
      grip = sm(t, 3.31, 3.5),
      open = between(t, 2.47, 2.91, 6.61, 6.93)
    let handX = mix(562 - 124 * reach, X + 72, toward) - 41 * grip + 63 * letgo,
      handY = mix(333 - 107 * reach, Y - 27, toward) + 19 * letgo
    let close = between(t, 6.92, 7.1, 7.66, 7.99)
    handX = mix(handX, 446, close)
    handY = mix(handY, 254, close)
    arm(hx + 67, 293, hx + 71, 330, hx + 73, 385, '#c6613c')
    arm(hx - 56, 288, mix(hx - 104, handX + 56, 0.49), handY + 47, handX, handY, '#c6613c')
    if (out >= 0.001) bottle(X, Y)
    if (open > 0) {
      el(handX, handY, 16 + 5 * open, 17, skin)
      for (let i = 0; i < 3; i++) {
        const y = handY + (i - 1) * 8
        stroke(skin, 7, handX, y, handX - (30 + 7 * grip - i * 3) * open, y + (i - 1) * 6 * (1 - grip))
      }
      stroke('#ec945f', 1.6, handX - 10 * open, handY - 4, handX - 30 * open, handY - 4 - 3 * (1 - grip))
      stroke('#ec945f', 1.6, handX - 10 * open, handY + 4, handX - 27 * open, handY + 4 + 3 * (1 - grip))
      stroke(skin, 11, handX, handY, handX - (18 + 4 * grip) * open, handY - (32 - 18 * grip) * open)
    }
  }

  function d8(t, v) {
    if (t < 2.1 || t >= 5.18) {
      let turn = sm(t, 0.72, 1.78)
      wall()
      windowPane(22, 36, 227, 297)
      picture(748, 72, 149, 185)
      rect(580, 375, 376, 89, wood, 7)
      plant(679, 375, 0.87)
      cameraFace()
      function cameraFace() {
        place(
          380,
          250,
          0,
          () => {
            trunk(0, 0, '#2f7772', '#abd7b6')
            face(0, -1, 1, t, 0, 0.15 + 0.85 * turn, 'calm', -0.018, 0.28 * turn)
          },
          1.88,
        )
      }
      return
    }
    if (v === 0) {
      wall()
      rect(0, 438, 960, 102, teal)
      plant(801, 440, 1.4)
      picture(48, 80, 148, 179)
      clock(467, 255, 3, t)
    } else {
      let open = sm(t, 2.12, 3.54),
        full = v === 1
      wall(310)
      rect(91, 2, 777, 311, '#4a3936', 7)
      rect(107, 0, 746, 287, fade(0, 259, '#d4a880', '#f8e2b9'))
      rect(90, 296, 786, 13, '#704332')
      rect(166, 300, 567, 184, '#a85533', 12)
      rect(179, 312, 541, 160, null, 11, '#f3924b', 5)
      for (let i = 0; i < 11; i++) stroke('#eb994f55', 4, 206 + i * 49, 333, 206 + i * 49, 448)
      el(491, 392, 171, 24, '#73341d45')
      if (full) {
        shape('#975131', 341, 187, 634, 187, 625, 398, 357, 387)
        rect(346, 179, 280, 197, '#ce8044', 8)
        rect(370, 197, 220, 187, '#fff0cd', 12)
        rect(371, 270, 220, 19, '#fa9a4f')
        rect(362, 158, 239, 47, '#fcdec0', 11)
        rect(358, 156, 248, 13, coral, 5)
        rect(563, 88, 67, 129, '#efa43f', 12)
        rect(557, 82, 79, 16, '#fff4db', 8)
        stroke(coral, 8, 591, 83, 606, 42)
        shape('#e69753', 336, 184, 649, 184, 635, 394, 355, 394)
        arc('#754434', 13, 417, 202, 467, 45, 551, 202)
        el(491, 295, 61, 62, milk)
        el(491, 299, 42, 20, '#efa24b')
        for (let i = 0; i < 3; i++) arc('#c86830', 5, 469 + 20 * i, 284, 481 + 20 * i, 268, 469 + 20 * i, 252)
      } else {
        shape('#915233', 291, 243, 665, 284, 626, 415, 301, 364)
        shape('#d48540', 294, 236, 675, 287, 681, 390, 288, 341)
        shape('#ffd297', 291, 239, 382, 168, 638, 209, 673, 286)
        shape('#72391f', 317, 232, 390, 187, 603, 217, 650, 271)
        shape('#bd6a38', 323, 230, 397, 206, 599, 233, 645, 270)
        arc('#88512d', 11, 375, 276, 449, 453, 541, 297)
        el(491, 311, 41, 32, milk)
        el(491, 316, 30, 14, '#efa24b')
      }
      let w = 800 * (1 - open)
      if (w > 1) {
        rect(82, 0, w, 436, '#265e60', 10)
        rect(86, 0, w * 0.94, 431, '#337677', 7)
        rect(88 + w * 0.92, 75, 12, 305, '#316967', 8)
        if (w > 150) {
          el(82 + w - 80, 194, 32, 32, '#f6c584')
          stroke(gold, 17, 82 + w - 80, 195, 82 + w - 148, 195)
        }
      }
    }
  }
  function sneaker(x, y, k, angle = 0, thread = 0) {
    place(
      x,
      y,
      angle,
      () => {
        rect(-47, -49, 76, 56, '#b94729', 15)
        el(10, -13, 64, 27, '#d94f2d')
        el(-2, -29, 45, 18, '#ea7540')
        el(-20, -45, 27, 9, '#732c26')
        rect(-53, -4, 131, 17, '#fff6db', 8, ink, 2)
        el(55, -12, 21, 10, '#fff2cf')
        for (let i = 0; i < 3; i++) stroke(milk, 4, 7 + i * 10, -39 + i * 3, 1 + i * 10, -24 + i * 3)
        arc(milk, 4, -1, -34, -12 - thread * 25, -53, -24 - thread * 39, -32 - thread * 31)
        arc(milk, 4, 5, -35, 19 + thread * 19, -69, 31 + thread * 45, -36 - thread * 27)
      },
      k,
    )
  }
  function d9(t, v) {
    let pull = sm(t, 0.67, 1.46),
      foot = sm(t, 1.55, 2.37),
      lace = between(t, 3.04, 3.66, 3.98, 4.24),
      up = sm(t, 4.31, 5.04),
      run = sm(t, 5.07, 7.11)
    let lean = between(t, 0.06, 0.68, 4, 4.78),
      stride = between(t, 5.05, 5.47, 6.79, 7.08)
    let dx = run * 434,
      X = 279 + 102 * up + dx,
      Y = 187 - 66 * up - abs(sin(run * TAU * 3)) * 16
    let sx = 597 - 149 * pull + dx + 68 * sin(run * TAU * 2) * stride,
      sy = 460 - 18 * sin(Math.PI * cl((t - 0.67) / 0.79)) - abs(sin(run * TAU * 2)) * 31 * stride
    if (v === 1) {
      if (t < 0.81) camera(368, 288, 1.21)
      else if (t < 3.13) camera(486, 416, 2.02)
      else if (t < 4.34) camera(448, 401, 2.47)
      else camera(558, 270, 1)
    } else if (v === 2) {
      if (t < 0.66) camera(317, 205, 1.84)
      else if (t < 1.24) camera(548, 420, 2.4)
      else if (t < 1.86) camera(332, 233, 1.8)
      else if (t < 2.73) camera(431, 414, 2.33)
      else if (t < 3.14) camera(813, 254, 1.83)
      else if (t < 3.94) camera(448, 419, 2.54)
      else if (t < 4.53) camera(345, 227, 1.65)
      else if (t < 5.28) camera(407, 248, 1.22)
      else if (t < 6.06) camera(X, 408, 1.8)
      else if (t < 6.68) camera(759, 268, 1.31)
    }
    wall(420)
    picture(50, 57, 124, 151)
    clock(542, 104, 0.9, t)
    rect(111, 331, 277, 101, '#985534', 6)
    rect(109, 317, 284, 25, '#e1975c', 8)
    rect(139, 352, 214, 60, '#68392b')
    sneaker(185, 393, 0.64)
    sneaker(291, 393, 0.64)
    rect(685, 25, 260, 416, '#423639', 4)
    rect(698, 36, 234, 400, fade(37, 405, '#95b7bb', '#f7d599'))
    rect(680, 435, 264, 17, wood)
    shape('#64a091', 673, 449, 941, 449, 953, 492, 645, 492)
    plant(87, 455, 0.69)
    let vanish = sm(t, 6.44, 7.12)
    g.save()
    g.translate(825, 465 - 42 * vanish)
    g.scale(1 - 0.18 * vanish, 1 - 0.18 * vanish)
    g.translate(-825, -465)
    el(X, 466, 141, 16, '#7341202b')
    let lx = 342 - 72 * sin(run * TAU * 2) * stride + dx,
      ly = 450 - 32 * stride * Math.max(0, -cos(run * TAU * 2))
    let R = Y + 132
    stroke('#234362', 48, X - 28, R, lx - 35, 365 - 25 * up, lx - 12, ly - 34)
    sneaker(lx, ly, 0.88, 0.13 * stride)
    stroke(
      '#325374',
      54,
      X + 23,
      R,
      410 + dx - 22 * up,
      329 - 14 * up,
      428 + dx + 68 * sin(run * TAU * 2) * stride,
      378 + 42 * foot,
    )
    el(437 + dx + 68 * sin(run * TAU * 2) * stride, 394 + 44 * foot - 14 * stride, 32, 19, milk)
    sneaker(sx, sy, 0.92, -0.05 * pull + 0.22 * stride, lace)
    let a = X + 36 * lean,
      b = Y - 21 + 47 * lean
    place(a, b, 0, () => trunk(0, 0, '#28847b', '#ffd594'), 0.69)
    face(a + 22 * lean, b, 0.77, t, 1, 1, up > 0.8 ? 'oh' : 'worry', 0.17 * lean, lean)
    let w = sm(t, 0, 0.64) - sm(t, 4.06, 4.74)
    for (let i of [-1, 1]) {
      let p = mix(a + 58 * i, sx + (-16 + i * 18) + i * lace * 37, w),
        q = mix(b + 160, sy - 39 - lace * 29, w)
      arm(a + i * 37, b + 80, mix(a, p, 0.48), q - 39, p, q, '#28847b', 26)
    }
    g.restore()
    let door = 31 + 36 * sm(t, 0.4, 5.3) + 176 * sm(t, 7.02, 7.77)
    rect(940 - door, 29, door, 414, '#285963', 5)
    rect(945 - door, 39, door - 10, 388, '#3e7a72', 4)
    rect(950 - door, 165, 12, 107, gold, 5)
  }

  scene(
    2,
    {
      scene: '眼镜去哪了',
      ask: '你在哪一秒发现她要找的东西？',
      names: ['紧跟表情', '先亮镜框', '书桌全景'],
      lens: [
        '开头把头顶留在画外，陪她一起找。',
        '与全景同构图，开头让镜框闪一下。',
        '去掉开头的反光，你先看镜框还是杯子？',
      ],
      term: '视觉重心',
      why: '画面里最抢眼的地方，会影响观众先接收哪条信息。',
      try: '固定机位和摆放，只换镜框边的亮光，再试第一眼。',
      beats: [
        [0.63, '扫视', '她的眼睛追着桌面。'],
        [2.54, '翻书底', '视线跟着抬起的书走。'],
        [5.76, '摸到镜框', '手停在额头，她才反应过来。'],
        [7.5, '戴好眼镜', '镜框落到鼻梁上，留到她笑出来。'],
      ],
      quiz: [
        [
          1,
          0.63,
          '目标是开场一秒就让人认出来。想让人先发现眼镜，保留哪里？',
          ['眼睛向上扫动的瞬间', '手摸到头发时的停顿', '头顶镜框边缘的亮点'],
          2,
          '亮点直接勾出镜框轮廓。视线和手势也能引导寻找，但要到动作发生时才起作用。',
        ],
        [
          0,
          2.36,
          '想让观众也找不到，什么应该留在画外？',
          ['头顶的镜框轮廓', '她抬起来的手指', '桌上的红色杯子'],
          0,
          '去掉最直接的答案，留下她寻找的动作。只藏手指仍可能从镜框认出眼镜。',
        ],
        [
          2,
          5.73,
          '想突出她刚发现眼镜的反应，在哪儿接脸部近景？',
          ['她刚开始环顾四周', '指尖刚触到镜框时', '已经取下眼镜之后'],
          1,
          '在触碰前后保留眼神变化，就能把发现和反应接起来。只给结果会错过转变。',
        ],
      ],
      goals: [
        [
          '让观众先知道',
          [
            [0, 1.68, 1, '开头先给镜框一次反光'],
            [1.95, 3.64, 2, '让人看她还在抬书找'],
            [6.53, 7.94, 0, '近看镜框滑下和她的笑'],
          ],
        ],
        [
          '陪她一起找',
          [
            [0, 4.5, 0, '先别让头顶入画'],
            [5.25, 6.61, 1, '跟着手找到镜框'],
            [6.91, 7.95, 2, '回到书桌看她放松'],
          ],
        ],
      ],
    },
    d2,
  )
  scene(
    3,
    {
      scene: '桌上翻钥匙',
      ask: '哪一秒你觉得可以停止找了？',
      names: ['固定全景', '跟着手走', '裁切放大'],
      lens: [
        '镜头不动，看清每样东西在哪里。',
        '画框跟着手从本子移向信封。',
        '钥匙露出再放大。二维裁切不改变透视。',
      ],
      term: '运镜动机',
      why: '先想清要跟谁、看什么。实拍向前推会改变透视。',
      try: '一前一后摆两只杯子，实拍推近和裁切放大各试一次。',
      beats: [
        [1.38, '翻开本子', '手先查左边。'],
        [3.58, '换个位置', '手指移到蓝信封上。'],
        [4.81, '露出钥匙', '看信封右侧多了什么。'],
        [7.26, '提起钥匙', '钥匙离开刚才的阴影。'],
      ],
      quiz: [
        [
          0,
          1.34,
          '想让人记住桌上的布局，先用哪种镜头？',
          ['先让整张书桌入画', '贴着手部横移跟拍', '依次切到物件近景'],
          0,
          '同时看见物件和桌沿，最容易建立相对位置。逐件特写更容易记住物品本身。',
        ],
        [
          1,
          3.45,
          '这次移动是跟着什么发生的？',
          ['信封角露出的钥匙', '开头静放的笔记本', '手从本子移向信封'],
          2,
          '看运动何时开始，手先换目标，取景随之移动。钥匙出现是稍后的发现。',
        ],
        [
          2,
          4.86,
          '这一版为什么等钥匙露出时再放大？',
          ['交代桌上各物距离', '跟住手此前的路线', '突出刚露出的线索'],
          2,
          '裁切放大让钥匙更容易辨认，会丢掉环境。试一版真推镜，看远处物体与前景的相对位置。',
        ],
      ],
      goals: [
        [
          '说清从哪里找到',
          [
            [0, 2.18, 0, '先让本子和信封同框'],
            [2.43, 4.71, 1, '跟着手换地方找'],
            [5.05, 7.62, 2, '放大认出钥匙'],
          ],
        ],
        [
          '让观众自己找',
          [
            [0, 3.55, 1, '先跟着翻找的手'],
            [3.82, 6.07, 0, '留全景让人自己发现'],
            [6.44, 7.9, 2, '最后确认拿对了'],
          ],
        ],
      ],
    },
    d3,
  )
  scene(
    4,
    {
      scene: '隔桌借支笔',
      ask: '笔从画面哪一边递过来？',
      names: ['同侧切换', '越轴示意', '同框确认'],
      lens: [
        '前后两镜，蓝衣人看右，黄衣人看左。',
        '换到书架背景，前后两镜都有人看右。',
        '同侧先看两人，再看交接。这里没有越轴。',
      ],
      term: '轴线与视线',
      why: '两人的连线是这场戏的轴线。机位跨线，画面左右通常会换。',
      try: '画一条线连两人，先同侧拍两张，再换侧拍一张比视线。',
      beats: [
        [0.97, '摊手', '蓝衣人向右伸手。'],
        [2.49, '抬眼摇头', '黄衣人也朝画面右边看，背景换成了书架。'],
        [5.46, '交接', '笔到了两只手中间。'],
        [7.3, '开写', '看最后是谁拿着笔。'],
      ],
      quiz: [
        [
          1,
          2.42,
          '上一镜蓝衣人看右，这一镜黄衣人也看右，容易产生什么错觉？',
          ['两人像隔着桌子对视', '两人像朝同一方向看', '两人像背对背看别处'],
          1,
          '在这组正反打里，两人都朝画右，容易读成并排望向一侧。之前的全景也可能帮助纠正。',
        ],
        [
          0,
          0.9,
          '沿用原机位关系，蓝衣人望向画面右边。想让观众看出两人在对视，下一镜黄衣人该看哪边？',
          ['望向画面左边', '望向画面右边', '直视镜头中央'],
          0,
          '同侧拍摄时，蓝衣人向右，黄衣人向左有助于建立对视。还要核对视线的高度。',
        ],
        [
          2,
          5.37,
          '若想确认笔到底传给谁，下个镜头留什么？',
          ['笔离开桌面时的手部特写', '递笔人的眼神和伸手方向', '接笔人的正脸和接笔的手'],
          2,
          '接收方和动作同框，能把手和人对应起来。只看递出方向仍要靠观众猜。',
        ],
      ],
      goals: [
        [
          '让人始终认得座位',
          [
            [0, 1.57, 2, '先看两人隔桌的位置'],
            [1.98, 3.45, 0, '让黄衣人朝左回应'],
            [4.24, 6.25, 0, '同侧看清笔的移动'],
          ],
        ],
        [
          '试一次方向错觉',
          [
            [0, 1.57, 0, '先记住借笔人看右'],
            [1.97, 3.47, 1, '切到同样看右的人'],
            [4.12, 6.27, 2, '回到起初一侧，同框重新认人，再看手'],
          ],
        ],
      ],
    },
    d4,
  )
  scene(
    5,
    {
      scene: '送早餐到门口',
      ask: '你能指出他在哪儿拐弯吗？',
      names: ['近看托盘', '跟过转角', '整条路线'],
      lens: ['拐弯时切近托盘，试着指出墙角在哪里。', '跟着端早餐的人绕过矮墙。', '同框保留厨房、过道和门牌。'],
      term: '空间连续性',
      why: '转弯过程或前后重复的路标，都能帮观众把路线接起来。',
      try: '走一遍家里转角，两次拍摄只改变拐弯处是否入画。',
      beats: [
        [0.68, '厨房出发', '看他在哪张台子前停着。'],
        [2.73, '向右走', '托盘带着人往右边移动。'],
        [4.2, '绕过墙', '脚下的绿地毯交代转角。'],
        [7.57, '送到门口', '看门牌和托盘的位置。'],
      ],
      quiz: [
        [
          0,
          4.05,
          '只看这份早餐，哪条信息最容易丢？',
          ['他在哪个位置转弯', '端盘时手握在哪里', '托盘里的早餐种类'],
          0,
          '局部保住托盘和手，画外的转角缺少参照。改拍一镜同时带到脚下的路。',
        ],
        [
          1,
          4.3,
          '什么可以帮你接上前后两段路？',
          ['转角矮墙旁的绿地毯', '托盘前后相同的摆法', '过弯前后相似的步速'],
          0,
          '重复出现的地标能定位转角。道具和步速匹配能接动作，却不能单独交代路怎么拐。',
        ],
        [
          2,
          7.49,
          '让初看的人复述路线，问哪句最合适？',
          ['哪一段走得快让你有点着急', '他到门口前走过了哪些地方', '他是不是从矮墙旁拐了过去'],
          1,
          '开放问法能听出观众如何重建路线。直接报出矮墙属于提示，快慢则是节奏问题。',
        ],
      ],
      goals: [
        [
          '第一次就能画路线',
          [
            [0, 1.65, 2, '让厨房和门口同时出现'],
            [3.16, 4.92, 1, '留住转向和脚下的地毯'],
            [6.53, 7.9, 2, '回到全景确认终点'],
          ],
        ],
        [
          '先跟早餐走',
          [
            [0.32, 2.66, 1, '先跟着托盘离开厨房'],
            [3.45, 4.77, 0, '把走廊藏在食物细节外'],
            [5.34, 7.91, 1, '让门牌交代去向'],
          ],
        ],
      ],
    },
    d5,
  )

  scene(
    6,
    {
      scene: '最后一块饼干',
      ask: '你什么时候开始转去看另一个人？',
      names: ['同时伸手', '左边先停', '右边先停'],
      lens: [
        '两个动作撞在一起，看看先注意到谁。',
        '左边的人停手抬眼，右边才伸手。',
        '右边的人先动，再看她何时缩手。',
      ],
      term: '场面调度',
      why: '调度能引导目光。一个人停手抬眼，可能带你去看另一个人。',
      try: '两人同时拿一支笔，再让其中一人晚一秒，比较目光。',
      beats: [
        [0.74, '还没动', '盘子里只剩一块。'],
        [2.29, '先伸手', '留意左边的手离饼干还有多远。'],
        [4.13, '犹豫', '右边伸过来，左边往回缩。'],
        [7.38, '一人一半', '两人手里各有半块。'],
      ],
      quiz: [
        [
          0,
          2.13,
          '两只手一起动时，怎样让左边更突出？',
          ['让右边先伸手再把盘子推近', '让两个人同一时刻加快动作', '让右边等左边动完以后再伸手'],
          2,
          '错开动作让左边先获得注意。同步加速保留竞争，右边先动可能把目光先引过去。',
        ],
        [
          1,
          2.77,
          '想顺着左边人的目光转移注意，接着看哪儿？',
          ['左边人物收回手时的表情', '右边同伴接到目光的反应', '盘子里饼干还剩下的数量'],
          1,
          '先明确视线的落点。饼干能解释争什么，但此处视线指向的是另一个人。',
        ],
        [
          2,
          4.03,
          '想让人觉得右边在礼让，留下什么？',
          ['对方已经拿走，她才伸手', '对方还没伸手，她先停下', '对方刚伸手，她就往后让'],
          2,
          '把后撤接在对方伸手之后，礼让才有可见的诱因。停顿本身也可能只是犹豫。',
        ],
      ],
      goals: [
        [
          '让左边的人先动心',
          [
            [0.2, 2.48, 1, '左边先靠近盘子'],
            [2.62, 4.55, 1, '等他停住再让右边的人伸手'],
            [5.16, 7.85, 0, '用两人一起掰开饼干收尾'],
          ],
        ],
        [
          '让右边的人先退让',
          [
            [0.15, 2.18, 2, '右边先伸手'],
            [2.51, 4.68, 2, '左边的人伸手后，她先缩手'],
            [5.22, 7.94, 1, '最后一起分享'],
          ],
        ],
      ],
    },
    d6,
  )
  scene(
    7,
    {
      scene: '冰箱里拿牛奶',
      ask: '你在哪一刻看清手握稳了瓶子？',
      names: ['早四帧切', '握稳就切', '晚四帧切'],
      lens: [
        '3.33 秒切到中景，手指还在靠近。',
        '3.50 秒切到中景，手指刚收拢。',
        '3.67 秒切到同一中景，近景多留四帧。',
      ],
      term: '动作匹配剪辑',
      why: '把两镜中的同一动作接成一次。这里每秒24帧，只改切点。',
      try: '对齐握稳的一帧。前镜用到上一帧，后镜从这帧开始。',
      beats: [
        [0.28, '准备开门', '手先移向冰箱把手。'],
        [2.34, '找牛奶', '瓶子还停在冰箱隔板上。'],
        [4.23, '提起来', '手握住瓶子离开隔板。'],
        [6.76, '放下', '瓶底落到右边的台面。'],
      ],
      quiz: [
        [
          0,
          3.34,
          '早四帧切到中景，哪处细节更难看清？',
          ['手臂离开冰箱的方向', '手指逐渐合拢的过程', '牛奶在冰箱里的位置'],
          1,
          '提前切走近景，变小的是指尖和瓶身的接触。中景仍能交代位置和移动方向。',
        ],
        [
          1,
          3.5,
          '试剪时如果手又伸了一次，先查什么？',
          ['切换前后瓶子是否位于画面中央', '两镜是否都保留了同一段伸手', '两镜背景的明暗是否完全一致'],
          1,
          '逐帧比对手到瓶子的距离。切后退回较早的姿势，动作容易像做了两遍。',
        ],
        [
          2,
          3.58,
          '想只比较晚四帧的作用，切过去后该看哪一镜？',
          ['改成同一方向的跟拍中景', '与前两版相同的固定中景', '换用更贴近手指的固定近景'],
          1,
          '保持景别、机位和声音，才容易判断晚切的代价。四帧只是这组素材的试值。',
        ],
      ],
      goals: [
        [
          '早一点看清去向',
          [
            [3.33, 3.5, 0, '握稳之前就能看到人物和台面'],
            [3.5, 3.67, 0, '继续留中景'],
          ],
        ],
        [
          '多看手指合拢',
          [
            [3.33, 3.5, 2, '近看手指靠上瓶身'],
            [3.5, 3.67, 2, '多等四帧再切到中景'],
          ],
        ],
      ],
      editNames: ['固定中景', '瓶身近景', '跟住瓶子'],
      editGoals: [
        [
          '握稳前四帧切远',
          [
            [1.96, 3.33, 1, '先看手靠近瓶身'],
            [3.33, 3.67, 0, '第80帧切到中景，帧号从0起'],
            [3.67, 6.83, 0, '留在中景看瓶子落桌'],
          ],
        ],
        [
          '握稳后四帧切远',
          [
            [1.96, 3.33, 1, '和上一版用相同近景'],
            [3.33, 3.67, 1, '保留握稳前后各四帧'],
            [3.67, 6.83, 0, '第88帧切回同一中景。比较后再试跟拍'],
          ],
        ],
      ],
      editDraw(ctx, t, v) {
        g = ctx
        g.save()
        try {
          d7(t, v, true)
        } finally {
          g.restore()
        }
      },
    },
    d7,
  )
  scene(
    8,
    {
      scene: '门口的外卖',
      ask: '你觉得他最后在想什么？',
      names: ['墙上时钟', '满袋外卖', '空纸袋'],
      lens: [
        '平静的脸接时钟，像在等什么？',
        '先看装满的餐袋，再看他的表情。',
        '换成瘪下去的空袋，还像刚才吗？',
      ],
      term: '库里肖夫效应',
      why: '相邻的画面变了，同一段平静表情也可能被读出不同情绪。',
      try: '用同一张自拍分别接上饭菜和空碗，请朋友猜心情。',
      beats: [
        [1.33, '朝右看', '记住眼睛朝哪边。'],
        [2.68, '门开一道缝', '注意门后刚露出来的东西。'],
        [4.36, '看清餐袋', '杯子和餐盒露在袋口。'],
        [6.03, '回到脸上', '现在再猜一次他的心情。'],
      ],
      quiz: [
        [
          1,
          4.38,
          '想让人猜他终于等到饭，靠什么？',
          ['袋口露出的餐盒和饮料', '墙上时钟显示的等待时间', '他低头望向袋子的动作'],
          0,
          '餐盒提供饭送到的线索。时钟支持等得久，视线支持他在看，均未交代袋中内容。',
        ],
        [
          2,
          6.52,
          '为什么同一张脸可能被读成失望？',
          ['脸前刚接了空袋的画面', '表情本身换成了皱眉头', '脸前刚接了装满的纸袋'],
          0,
          '这里沿用了同一段脸。空袋会给观众一种解释，也有人会读成困惑或释然。',
        ],
        [
          0,
          3.26,
          '这次只检验插入镜的影响。想公平比较两种感受，应该固定什么？',
          ['固定纸袋内容，只换脸部表演', '固定脸部片段、声音和时长', '固定镜头顺序，同时换掉音乐'],
          1,
          '只换插入镜，保留脸和时间、声音。初看者若说不出差别，也要如实记录。',
        ],
      ],
      goals: [
        [
          '让人觉得终于能吃饭',
          [
            [2.1, 3.54, 1, '顺着视线接上开门的过程'],
            [3.54, 5.18, 1, '给人时间认出餐袋和饮料'],
          ],
        ],
        [
          '让人觉得白等了一场',
          [
            [2.1, 3.54, 2, '保持相同视线和开门时长'],
            [3.54, 5.18, 2, '只换成空袋，听听观众会怎么想'],
          ],
        ],
      ],
    },
    d8,
  )
  scene(
    9,
    {
      scene: '赶着穿好鞋',
      ask: '哪一刻你觉得快来不及了？',
      names: ['全程不切', '只切关键', '每步都切'],
      lens: [
        '从鞋到门都在画里，能看清完整动作。',
        '把鞋、鞋带和起身分别交代。',
        '在脸、鞋和门之间快切，哪里最急？',
      ],
      term: '剪辑节奏',
      why: '镜头时长和镜内动作都影响节奏。切得多未必更急。',
      try: '用同一段穿鞋出门的画面剪两版，比一比三刀和十刀。',
      beats: [
        [0.41, '伸手够鞋', '鞋还在脚的右边。'],
        [2.44, '脚踩进去', '鞋已经移到脚下。'],
        [3.7, '拉紧鞋带', '两只手向两边分开。'],
        [6.19, '奔向门口', '保留鞋和门的位置关系。'],
      ],
      quiz: [
        [
          0,
          1.23,
          '想先弄清鞋和门的距离，用哪一镜？',
          ['脚步和门把之间的交替切', '鞋和门同时入画的固定全景', '跟着鞋带移动的俯拍近景'],
          1,
          '同框可估远近。交替剪能催促观众，却可能压缩或拉长主观距离。',
        ],
        [
          1,
          3.68,
          '想让人看清穿鞋的最后一步，哪一下要留足？',
          ['鞋带绳结最后被拉紧', '脚尖已经迈出了门槛', '脚跟刚刚滑进鞋子里'],
          0,
          '拉紧是系好鞋带的结果。迈出门能说明已经穿完，但看不到怎样完成。',
        ],
        [
          2,
          4.2,
          '觉得刚才太碎，先试哪一个改法？',
          ['把末尾跨门槛那一镜再延长', '让收紧鞋带的动作一气呵成', '在打结中间补一个时钟近景'],
          1,
          '先把被切碎的动作接回去。加长末镜能缓和节奏，却修不好前面动作的断裂。',
        ],
      ],
      goals: [
        [
          '急也要看懂',
          [
            [0.02, 0.76, 0, '先交代鞋和门的位置'],
            [1.19, 4.21, 1, '看清穿进去和拉鞋带'],
            [4.61, 7.89, 0, '留住起身走到门口的路径'],
          ],
        ],
        [
          '把着急放在前面',
          [
            [0.05, 2.86, 2, '开头在手脚和表情之间换'],
            [3.23, 3.88, 1, '拉紧时看清手的动作'],
            [4.04, 6.79, 2, '切回人和越来越窄的门'],
          ],
        ],
      ],
    },
    d9,
  )
})()
;(() => {
  // Shared drawing vocabulary for everyday actions, local stage coordinates 960 × 540.
  let C
  const D = Math.PI,
    TAU = D * 2
  const mix = (a, b, t) => a + (b - a) * t
  function step(t, a, b) {
    let s = Math.max(0, Math.min(1, (t - a) / (b - a)))
    return s * s * (3 - 2 * s)
  }
  const pulse = (t, a, b, c, d) => step(t, a, b) - step(t, c, d)
  function group(x, y, rot = 0, s = 1, r = s) {
    C.save()
    C.translate(x, y)
    C.rotate(rot)
    C.scale(s, r)
  }
  function pop() {
    C.restore()
  }
  function fill(p, c, o, w = 1) {
    if (c) {
      C.fillStyle = c
      C.fill(p)
    }
    if (o) {
      C.strokeStyle = o
      C.lineWidth = w
      C.stroke(p)
    }
  }
  function path(d, c, o, w = 1) {
    fill(new Path2D(d), c, o, w)
  }
  function rect(x, y, w, h, c, r = 0, o, l = 1) {
    let p = new Path2D()
    p.roundRect(x, y, w, h, r)
    fill(p, c, o, l)
  }
  function oval(x, y, a, b, c, o, w = 1, r = 0) {
    let p = new Path2D()
    p.ellipse(x, y, Math.max(0.001, a), Math.max(0.001, b), r, 0, TAU)
    fill(p, c, o, w)
  }
  function line(x, y, X, Y, c, w = 2) {
    let p = new Path2D()
    p.moveTo(x, y)
    p.lineTo(X, Y)
    fill(p, null, c, w)
  }
  function grd(y, z, a, b, x = 0, q = x) {
    let g = C.createLinearGradient(x, y, q, z)
    g.addColorStop(0, a)
    g.addColorStop(1, b)
    return g
  }
  function tell(s, x, y, size, c, weight = 600) {
    C.fillStyle = c
    C.font = weight + ' ' + size + 'px -apple-system,BlinkMacSystemFont,sans-serif'
    C.textAlign = 'center'
    C.textBaseline = 'middle'
    C.fillText(s, x, y)
  }
  function bun(x, y, r = 0, u = 1) {
    group(x, y, r, u)
    oval(2, 11, 39, 7, '#6f382936')
    oval(0, 0, 39, 15, grd(-14, 16, '#ffeaa2', '#b76837'), '#b26a42', 1.8)
    for (let i = -2; i <= 2; i++) {
      line(i * 11 - 3, -10, i * 11 + 3, -3, '#bf6537', 3)
      line(i * 11 - 1, -11, i * 11 + 3, -7, '#fff2b5', 2)
    }
    pop()
  }
  function lamp(x, y) {
    line(x, -35, x, y, '#4e5550', 4)
    rect(x - 9, y - 29, 18, 27, '#445049', 5)
    oval(x, y + 6, 21, 23, '#ffe699')
    path('M' + (x - 49) + ' ' + (y + 4) + ' q42 -76 98 0 Z', '#344f4a')
    oval(x, y + 4, 49, 5, '#ffdba2')
    oval(x, y + 13, 45, 8, '#ffeda72a')
  }
  function plant(x, y, s = 1) {
    group(x, y, 0, s)
    for (let i = 0; i < 7; i++) {
      group(0, 0, (i - 3) * 0.36)
      let a = 70 + (i % 3) * 22
      path('M0 5 Q-29 -40 0 -' + a + ' Q35 -47 0 5', i % 2 ? '#537c60' : '#2f675a')
      line(0, 2, 0, -a * 0.72, '#afcb933d', 2)
      pop()
    }
    path('M-34 -6H34L26 47H-26Z', '#c17b54')
    rect(-36, -9, 72, 12, '#f1b577', 3)
    pop()
  }
  function bakery() {
    rect(0, 0, 960, 540, grd(0, 530, '#c89a74', '#ffe9bb'))
    for (let i = 0; i < 11; i++) rect(i * 96, 0, 4, 440, '#78412818')
    for (let x of [55, 756]) {
      rect(x - 18, 64, 168, 301, '#785142', 7)
      rect(x - 9, 76, 150, 282, grd(76, 340, '#573b38', '#af6840'), 4)
      for (let j = 0; j < 3; j++) {
        for (let k = 0; k < 2; k++) bun(x + 32 + 68 * k, 131 + j * 88, -0.1, 0.83)
        rect(x - 19, 145 + j * 88, 168, 13, '#d08b58', 3)
        rect(x - 20, 145 + j * 88, 169, 3, '#ffe4a280')
      }
    }
    rect(355, 50, 250, 142, '#85553d', 6)
    rect(361, 56, 238, 130, '#354942', 5, '#f3c184', 2)
    tell('今日烘焙', 480, 90, 22, '#fff0bd')
    bun(480, 135, -0.12, 1.5)
    for (let x of [295, 670]) lamp(x, 54)
    plant(53, 353, 0.9)
  }
  function cafe() {
    rect(0, 0, 960, 540, grd(40, 480, '#eee0d8', '#c89b85'))
    rect(275, 0, 414, 339, grd(0, 330, '#85c7cd', '#f0f3ce'))
    for (let i = 0; i < 6; i++) {
      let x = 275 + i * 69,
        y = 150 + ((i * 58) % 85)
      rect(x, y, 65, 215, i % 2 ? '#cba795' : '#c6c8ae')
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 3; k++)
          rect(x + 8 + j * 18, y + 10 + k * 33, 12, 19, k === 2 ? '#bfa189' : '#eee4cc')
    }
    for (let x of [270, 470, 678]) rect(x, 0, 13, 331, '#675046')
    rect(270, 72, 421, 11, '#675046')
    rect(251, 325, 451, 17, '#936850', 4)
    for (let i = 0; i < 8; i++) rect(265 + i * 53, 0, 53, 52, i % 2 ? '#ffedcc' : '#c96251', [0, 0, 27, 27])
    for (let x of [62, 860]) {
      rect(x, 86, 70, 106, '#765241', 3)
      rect(x + 6, 92, 58, 94, '#fbebc9')
      oval(x + 35, 137, 22, 23, '#c48649')
    }
    plant(102, 324, 1.4)
    plant(908, 344, 1.3)
    rect(0, 360, 960, 200, '#4b6967')
    for (let x = 0; x < 960; x += 54) rect(x, 366, 50, 170, '#537875', 10)
  }
  function sky(t) {
    rect(0, 0, 960, 540, grd(0, 480, '#405471', '#91b0bc'))
    for (let j = 0; j < 12; j++) {
      let x = j * 90 - 30,
        y = 40 + ((j * 79) % 148)
      rect(x, y, 88, 400, j % 2 ? '#47597a' : '#344967')
      for (let p = 0; p < 3; p++)
        for (let r = 0; r < 7; r++)
          rect(
            x + 7 + p * 26,
            y + 10 + r * 34,
            17,
            21,
            (j + 2 * p + r * 2) % 5 < 2 ? '#ffd28f99' : '#c0dfef20',
            2,
          )
    }
    rect(0, 145, 960, 270, grd(145, 413, '#7ac5d000', '#477289'))
    rect(0, 415, 960, 125, '#405976')
    for (let i = 0; i < 32; i++)
      rect((i * 437) % 960, 420 + ((i * 31) % 118), 63 + (i % 7) * 13, 3, '#fac57750', 2)
    for (let x of [94, 887]) {
      rect(x, 50, 9, 386, '#253d54', 4)
      line(x + 4, 50, x + 50, 50, '#263a53', 9)
      oval(x + 50, 62, 21, 13, '#ffe4b4')
      const glow = C.createRadialGradient(x + 50, 66, 12, x + 50, 66, 78)
      glow.addColorStop(0, '#ffca766c')
      glow.addColorStop(1, '#ffcc7800')
      oval(x + 50, 66, 78, 78, glow)
    }
    for (let i = 0; i < 115; i++) {
      const y = ((i * 419 + t * 570) % 590) - 25,
        x = ((i * 1297 - y * 0.14 + 150) % 1200) - 90
      line(x, y, x - 3, y + 22, '#bbddf383', 1.65)
    }
  }
  function table(h, c) {
    rect(0, h, 960, 540 - h, grd(h, 540, c ? '#f5d3ad' : '#edb779', c ? '#be805d' : '#d0834b'))
    for (let i = 0; i < 5; i++) {
      line(i * 300 - 146, h, i * 346 - 184, 540, '#61372620', 2)
      for (let j = 0; j < 3; j++) oval(i * 233 + 40, h + 25 + j * 48, 80 + j * 26, 0.75, '#f7dbac49')
    }
    rect(0, h, 960, 5, '#fff0dc75')
  }
  const person = [
    ['#ffca9c', '#de895e', '#704138', '#252635', '#35334a', '#38617e', '#1f3b55', '#edf2e5'],
    ['#ffd2ab', '#e49977', '#794236', '#583327', '#7d4934', '#fbf0da', '#c5b69c', '#21796d'],
    ['#edb18d', '#c8775c', '#66362c', '#3f2728', '#643439', '#c15346', '#8b3436', '#fff2d5'],
    ['#fccea4', '#df925b', '#5f382f', '#372824', '#5f3f2b', '#41776c', '#284c4e', '#eed9a7'],
    ['#efae88', '#c5795b', '#59312d', '#17202f', '#344059', '#d99b4b', '#a05c35', '#e5edf6'],
    ['#ffcea7', '#cc856e', '#734239', '#412f3c', '#65445a', '#8a5c78', '#54394e', '#f3bd8c'],
  ]
  function actor(i, x, y, dir, t, mouth, gaze = 0, tilt = 0, lean = 0, w = 0) {
    let [skin, low, lip, hair, hi, shirt, shade, accent] = person[i],
      woman = [1, 2, 5].includes(i)
    let breath = Math.sin(t * 2.65 + i) * 1.35
    group(x, y, 0, dir, 1)
    if (woman) {
      group(lean * 0.45, breath, tilt)
      path('M-64 48Q-97 -88 -10 -91Q74 -93 67 14L76 118Q20 158 -82 103Z', hair)
      if (i !== 2) oval(-58, -60, 38, 36, grd(-94, -24, hi, hair))
      pop()
    }
    group(0, breath * 0.31)
    path('M-92 331L-93 154Q-91 101 -58 91L-19 75H28L67 92Q99 99 97 146L97 322Z', grd(80, 290, shirt, shade))
    path('M-91 297L-82 135L-60 199L-63 310Z', shade)
    path('M-24 52L24 51L27 90Q4 127 -24 88Z', grd(52, 95, low, skin))
    if (i === 1) {
      line(-38, 91, -49, 176, accent, 14)
      line(36, 89, 48, 176, accent, 14)
      rect(-66, 138, 127, 127, accent, 12)
      rect(-56, 150, 47, 20, '#f5d8a4', 4)
      oval(-45, 160, 5, 5, '#b45b4b')
      line(-34, 160, -16, 160, '#95745c', 3)
    } else {
      path('M-56 89L-23 76L-1 101L-30 140Z M41 82L23 77L-1 101L17 133Z', accent)
      line(0, 103, 0, 266, shade, 2)
      for (let j = 0; j < 3; j++) oval(7, 150 + j * 34, 3.8, 3.8, accent)
    }
    if (i === 4) {
      path('M-88 119Q-74 89 -48 88L-23 122L-64 134L-38 167L-86 218Z', '#f5b450')
      path('M52 88Q76 94 84 115L43 140L54 160L17 186Z', '#f2ad4e')
      group(0, 0)
      C.globalAlpha = w
      path(
        'M-96 127Q-92 101 -58 91L-42 108Q-57 117 -60 128Q-68 136 -71 129Q-74 158 -84 151Q-93 151 -94 136Z',
        grd(90, 159, '#b37544', '#8a5638'),
      )
      for (let j = 0; j < 4; j++) oval(-83 + 10 * j, 137 + ((j * 17) % 16), 2, 3, '#9b6136')
      pop()
    }
    if (i === 5) {
      path('M-53 80Q-5 129 48 79L61 106Q0 155 -59 110Z', '#f4c398')
      path('M-16 116L14 114L-1 220L-40 202Z', '#f5bb87')
    }
    pop()
    group(lean, breath + Math.abs(tilt) * 18, tilt)
    oval(-8, -7, 67, 78, hair)
    oval(-55, 12, 15, 21, skin)
    oval(-55, 12, 8, 12, low)
    path(
      'M-50 -24Q-51 -66 10 -59Q65 -50 59 7L62 29Q60 61 28 76Q15 84 -17 69Q-47 54 -49 23Z',
      grd(-19, 80, skin, skin),
      low,
      1.25,
    )
    path('M-47 -29Q-52 21 -37 45Q-27 61 -6 70Q-20 50 -21 25L-28 -32Z', '#d66f5129')
    if (woman) {
      path('M-58 30L-67 -37Q-60 -87 4 -84Q61 -86 71 -8Q47 -13 24 -46Q11 -23 -34 -18Q-27 3 -51 42L-47 14Z', hair)
      path('M-56 -32Q-25 -81 25 -68Q-7 -61 -56 -32', hi)
      oval(-46, 30, 6, 7, '#ffc85e')
      oval(-45, 29, 2, 2, '#fff4ce')
    } else {
      path(
        'M-48 19Q-73 -5 -67 -39L-74 -50L-58 -48Q-44 -88 2 -84Q30 -90 59 -70L78 -70Q83 -40 50 -25Q9 -14 -16 -38L-37 -27L-40 9Z',
        hair,
      )
      path('M-42 -56Q-15 -84 54 -62Q5 -67 -42 -44Z', hi)
    }
    oval(28, 33, 9, 3, low)
    let blink = 1 - pulse((t + i * 0.63) % 3.73, 1.03, 1.1, 1.13, 1.21)
    for (let p of [-11, 39]) {
      let yy = 10 - (mouth < -0.6 ? 3 : 0)
      oval(p, yy, 10, 11 * blink, '#fff3dc')
      oval(p + 2.5, yy + gaze * 4, 6.5, (mouth < -0.6 ? 10 : 8.5) * blink, '#302739')
      oval(p + 4, yy + gaze * 4 - 3, 1.8, 2.2 * blink, '#fff')
      path('M' + (p - 10) + ' ' + yy + ' q9 ' + -12 * blink + ' 20 -1', null, hair, 2.2)
      let r = mouth < 0 ? -7 : 0
      path('M' + (p - 11) + ' ' + (-11 + r) + ' q10 -5 20 -1', null, hair, 4)
    }
    if (i === 0 || i === 3) {
      for (let p of [-11, 39]) rect(p - 18, -7, 36, 31, '#cbe8ee22', 12, hair, 3)
      line(7, 4, 21, 4, hair, 3)
      line(-28, 4, -48, -3, hair, 3)
    }
    oval(-15, 33, 14, 5, '#e775624d')
    oval(46, 31, 11, 5, '#e7756240')
    if (mouth < -0.58) oval(20, 51, 8, 7, lip)
    else path('M5 49q13 ' + mouth * 20 + ' 28 -1', null, lip, 3.6)
    if (!woman && i === 4)
      for (let j = 0; j < 8; j++)
        line(-9 + j * 7, 62 + Math.sin(j * 0.43) * 7, -8 + j * 7, 65 + Math.sin(j * 0.43) * 7, '#632e244b', 1.6)
    pop()
    pop()
  }
  function arm(i, sx, sy, wx, wy, dir, pose = 0, angle = 0) {
    const [skin, low, , , hi, shirt, shade, accent] = person[i]
    const ex = sx + (wx - sx) * 0.2 - dir * 5,
      ey = Math.max(sy + 65, wy - 4)
    line(sx, sy, ex, ey, shade, 52)
    line(sx - 1, sy - 3, ex - 1, ey - 5, shirt, 46)
    const cx = mix(ex, wx, 0.77),
      cy = mix(ey, wy, 0.77)
    line(cx, cy, wx, wy, low, 28)
    line(cx, cy - 2, wx, wy - 2, skin, 25)
    line(ex, ey, cx, cy, shade, 49)
    line(ex, ey - 3, cx, cy - 3, shirt, 42)
    line(mix(ex, cx, 0.91), mix(ey, cy, 0.91), cx, cy, accent, 43)
    group(wx, wy, 0, dir, 1)
    C.rotate(angle)
    if (pose === 0) {
      oval(15, 0, 26, 17, skin, low, 1)
      for (let j = 0; j < 4; j++) {
        line(17, -11 + j * 7, 45 - Math.abs(j - 1) * 4, -10 + j * 7, skin, 7)
        if (j > 0) line(31, -14 + j * 7, 42 - Math.abs(j - 1) * 4, -14 + j * 7, low, 0.6)
      }
      line(1, -8, 15, -21, skin, 11)
    } else if (pose === 1) {
      oval(16, 1, 26, 17, skin, low, 1)
      line(9, -7, 52, -12, skin, 10)
      for (let j = 0; j < 3; j++) line(21, -1 + j * 7, 35 - j * 2, -1 + j * 7, skin, 7)
    } else {
      oval(12, 0, 21, 18, skin, low, 1)
      for (let j = 0; j < 4; j++) {
        oval(25, -11 + j * 7, 13, 5, skin, low, 0.7)
      }
    }
    pop()
  }
  function breadscene(t, v) {
    bakery()
    const fail = pulse(t, 1.65, 1.85, 3.45, 3.65),
      flip = step(t, 3.65, 4.68),
      ok = step(t, 5.94, 6.12)
    const lean = pulse(t, 1.1, 2.2, 5.55, 6.55),
      point = pulse(t, 2.1, 2.86, 3.6, 4.65)
    const hide = pulse(t, 1.92, 2.33, 3.27, 3.7),
      hurry = pulse(t, 0.2, 0.55, 6.6, 7.05)
    actor(
      0,
      236,
      161,
      1,
      t,
      0.22 - 0.92 * fail + 0.61 * ok + (v === 1 ? 0.94 * hide : 0),
      1 - ok - (v === 1 ? hide * 1.32 : 0),
      0.12 + lean * 0.12 - 0.19 * ok - 0.23 * hide + (v === 0 ? 0.055 * Math.sin(13 * t) * hurry : 0),
      lean * 12 + hide * 10,
    )
    if (v === 1 && hide > 0.05) {
      group(174, 124, 0, hide)
      path('M0 -8 Q-20 20 0 22 Q18 20 0 -8', '#8eddf0', '#25799b', 2)
      pop()
    }
    actor(
      1,
      742,
      164,
      -1,
      t,
      0.33 - 0.68 * fail + 0.44 * ok,
      0.7 - 0.6 * ok,
      0.03 + point * 0.15 + 0.05 * Math.sin(t * 8) * ok,
      point * 8,
    )
    table(369, false)
    oval(799, 451, 102, 19, '#81412a45')
    path('M711 307L738 285L771 312L789 289L840 312L861 290L880 314L888 451H708Z', '#c58045')
    for (let j = 0; j < 3; j++) bun(757 + j * 43, 283 + j * 7, 1.3, 1.32)
    path(
      'M706 325L718 314L736 326L749 313L764 326L778 314L796 326L811 314L829 326L842 313L861 326L878 313L892 322L884 449H715Z',
      grd(310, 450, '#f7d6a0', '#e8a05f'),
    )
    oval(800, 377, 38, 36, '#c06340')
    bun(800, 377, -0.4, 0.72)
    const reach = pulse(t, 0.32, 1.56, 2.92, 3.7) + pulse(t, 4.96, 5.84, 6.76, 7.65)
    const x = 352 + 155 * reach + 63 * pulse(t, 3.32, 3.8, 4.7, 5.55),
      y = 339 + 38 * reach - 8 * Math.sin(t * 0.98) + (v === 0 ? 5 * fail * Math.sin(t * 28) : 0)
    const handx = x - 71,
      handy = y + 4
    arm(0, 302, 272, handx, handy, 1, 2)
    group(x, y, 0, 1, Math.max(0.07, Math.abs(Math.cos(flip * D))))
    rect(-61, -38, 122, 76, grd(-38, 39, '#3a91b8', '#15476f'), 7, '#133451', 1.4)
    if (flip < 0.5) {
      rect(-61, -25, 122, 19, '#1a2233')
      rect(-48, 7, 81, 12, '#f2efd8', 1)
      line(-44, 12, 9, 12, '#abbbc6', 1.3)
    } else {
      rect(7, -22, 30, 26, '#ffdb73', 4, '#a97726', 0.9)
      rect(15, -14, 14, 10, '#e5ac40', 2, '#90651f', 0.85)
      for (let i = 0; i < 3; i++) line(7, -14 + i * 5, 15, -14 + i * 5, '#a97726', 0.8)
      for (let i = 0; i < 3; i++) rect(-34 + i * 22, 19, 17, 3, '#dcecf1', 1)
      path('M45 -9L54 0L45 9Z', '#fffbda')
    }
    pop()
    oval(handx + 10, y + 1, 18, 9, person[0][0], person[0][1], 0.9, -0.32)
    oval(588, 432, 100, 14, '#6c3a2740')
    rect(535, 330, 126, 105, '#223342', 8)
    rect(545, 323, 119, 106, grd(320, 430, '#556370', '#364255'), 10)
    rect(532, 339, 10, 75, '#182736', 2)
    rect(556, 332, 97, 58, '#182d34', 7)
    for (let j = 0; j < 5; j++) rect(557 + j * 20, 397, 15, 18, j === 4 ? '#79c69e' : '#91a5b7', 3)
    if (fail > 0.15) {
      oval(603, 361, 22, 22, '#e45142')
      line(594, 352, 612, 370, 'white', 5)
      line(594, 370, 612, 352, 'white', 5)
    } else if (ok > 0.15) {
      oval(603, 361, 22, 22, '#3bb483')
      path('M590 360l10 11 17 -20', null, '#fff', 5)
    } else {
      path('M583 361H622M607 347L622 361L607 375', null, '#95d4ce', 4)
    }
    arm(1, 671, 269, 718 - 140 * point, 376 - 74 * point, -1, point > 0.24 ? 1 : 0, 0.43 * point - 0.07)
  }
  function umbrella(t) {
    sky(t)
    const enter = step(t, 0.27, 2.4),
      see = step(t, 2, 2.8),
      move = step(t, 3.09, 4.79),
      wet = step(t, 4.4, 6.15),
      grin = step(t, 4.82, 5.71)
    const x = 395 + 141 * move,
      z = 846 - 141 * enter
    actor(4, 314, 241, 1, t, 0.2 + 0.42 * grin, 0.4 - 0.63 * see, 0.055 + 0.125 * see, see * 13, wet)
    actor(
      5,
      z,
      255 + 13 * (1 - enter) + 2.3 * Math.sin(11 * t) * (1 - enter),
      -1,
      t,
      -0.38 + 0.98 * grin,
      0.92 - 0.87 * grin,
      0.22 - 0.26 * grin,
      grin * 13,
    )
    path('M' + x + ' 101v285q0 33 22 33q22 0 22 -26', null, '#172b3e', 12)
    line(x - 2, 114, x - 2, 369, '#b6c7c2', 4)
    arm(4, 390, 344, x - 20, 365 + 10 * Math.sin(move * D), 1, 2)
    arm(5, z - 60, 342, z - 42, 386 - 178 * (1 - grin), -1, 0, 0.58 * (1 - grin) - 0.32 * grin)
    group(x, 0)
    line(0, 23, 0, 56, '#394345', 8)
    path(
      'M-246 164Q-150 127 -123 165Q-55 133 0 164Q68 130 124 164Q180 129 246 164Q179 30 0 32Q-173 32 -246 164Z',
      '#c04441',
    )
    path('M-246 164Q-158 133 -123 164Q-99 56 0 32Q-178 32 -246 164Z', '#e0634e')
    path('M-123 164Q-58 130 0 164L0 32Q-100 58 -123 164Z', '#ffb063')
    path('M0 164Q65 130 124 164Q102 61 0 32Z', '#ef7450')
    path('M124 164Q180 127 246 164Q178 39 0 32Q105 61 124 164Z', '#ad4140')
    for (let i = -2; i <= 2; i++) oval(i * 123, 164, 5, 5, '#573538')
    pop()
    for (let i = 0; i < 96; i++) {
      const y = ((i * 311 + t * 517) % 586) - 40,
        h = ((i * 673 - y * 0.13 + 100) % 1070) - 60
      if (y > 118 && h > x - 249 && h < x + 249) continue
      line(h, y, h - 4, y + 27, '#dbf9ffcf', 2)
    }
    for (let i = 0; i < 5; i++) {
      let j = (t * 2.9 + i * 0.68) % 1,
        h = x - 247 - 38 * j,
        l = 170 + 161 * j * j
      oval(h, l, 2.4, 6, '#aff0ff')
    }
    if (move > 0.53)
      for (let i = 0; i < 5; i++) {
        let j = (t * 3 + i * 0.45) % 1,
          h = 237 + i * 6
        line(h, 329, h + j * 8, 329 - 10 * Math.sin(j * D), '#caeeff', 2)
      }
  }

  const P = Math.PI,
    sin = Math.sin,
    cos = Math.cos
  const ink = '#243043',
    wood = '#ac563a',
    dark = '#1f293a',
    skin = '#f3ae80',
    orange = '#d15434',
    cream = '#fff1d4'
  function morning(g, T, lens) {
    const t = T
    const cl = (v) => Math.min(1, Math.max(0, v)),
      sm = (a, b) => {
        let v = cl((t - a) / (b - a))
        return v * v * (3 - 2 * v)
      },
      fade = (a, b, c, d) => sm(a, b) - sm(c, d)
    function paint(c, s, w = 1) {
      if (c) {
        g.fillStyle = c
        g.fill()
      }
      if (s) {
        g.strokeStyle = s
        g.lineWidth = w
        g.stroke()
      }
    }
    function box(x, y, w, h, c, r = 0, s = null, l = 1) {
      g.beginPath()
      g.roundRect(x, y, w, h, r)
      paint(c, s, l)
    }
    function el(x, y, a, b, c, r = 0, s = null, l = 1) {
      g.beginPath()
      g.ellipse(x, y, a, b, r, 0, 2 * P)
      paint(c, s, l)
    }
    function path(c, s, w, ...a) {
      g.beginPath()
      for (let q of a) {
        if (q.length == 2) g.lineTo(...q)
        else if (q.length == 4) g.quadraticCurveTo(...q)
        else g.bezierCurveTo(...q)
      }
      paint(c, s, w)
    }
    function line(c, w, ...a) {
      path(null, c, w, ...a)
    }
    function at(x, y, r, cb, sx = 1, sy = 1) {
      g.save()
      g.translate(x, y)
      g.rotate(r)
      g.scale(sx, sy)
      cb()
      g.restore()
    }
    function txt(v, x, y, z, c, align = 'center') {
      g.textBaseline = 'middle'
      g.textAlign = align
      g.fillStyle = c
      g.font = '600 ' + z + 'px "Avenir Next","PingFang SC",sans-serif'
      g.fillText(v, x, y)
    }
    function grad(x, y, X, Y, a, b) {
      let f = g.createLinearGradient(x, y, X, Y)
      f.addColorStop(0, a)
      f.addColorStop(1, b)
      return f
    }
    g.save()
    g.scale(0.75, 0.75)
    g.lineJoin = g.lineCap = 'round'
    const leave = sm(1.64, 5.04),
      back = sm(8.33, 11.42),
      faceRight = sm(1.4, 2.04) - sm(7.23, 7.86),
      loose = fade(4.98, 5.47, 7.35, 7.88)
    const walking = fade(1.68, 2.13, 4.48, 5.03) + fade(8.32, 8.75, 11.03, 11.43)
    const phase = (leave + back) * P * 6,
      x = 518 + 393 * (leave - back),
      bob = -walking * 8 * Math.abs(sin(phase))
    const reach = fade(0.24, 0.88, 1.27, 1.99),
      reachPhone = fade(11.04, 11.78, 12.03, 12.87)
    const lean = -31 * reach - 60 * reachPhone + walking * (faceRight - 0.5) * 15
    const headX = x + lean + 8 * (faceRight - 0.5),
      headY =
        167 +
        bob +
        1.6 * sin(3 * t) +
        16 * reach +
        34 * reachPhone +
        14 * fade(5.22, 5.53, 6.95, 7.21) -
        10 * fade(7, 7.26, 7.48, 7.88)
    const cx = x + lean * 0.25
    const keyTaken = sm(0.98, 1.025),
      got = sm(11.86, 11.95),
      pat = fade(4.98, 5.35, 7.58, 8)
    const ax = x - 71 - 53 * reach + walking * sin(phase) * 41,
      ay = 428 + bob - 35 * reach - 22 * walking * Math.abs(sin(phase))
    const bx = x + 71 + walking * sin(phase + P) * 43,
      by = 429 + bob - 24 * walking * Math.abs(sin(phase))
    let px = bx + (x + 62 + 11 * sin(11 * t) - bx) * pat,
      py = by + (404 + 10 * sin(10 * t) - by) * pat
    px = px * (1 - reachPhone) + 306 * reachPhone
    py = py * (1 - reachPhone) + 396 * reachPhone
    if (t > 11.9) {
      px += sm(11.9, 12.84) * -92
      py -= sm(11.9, 12.84) * 135
    }
    const view = [
      [640, 360, 1],
      [Math.min(931, x + 32), 278 + bob * 0.45, 1.6],
      [headX + (-1 + 2 * faceRight) * 48, headY + 8, 3.08],
      [313, 395, 3.39],
      [x + 33, 390 + bob, 4.0],
      [Math.min(940, x + 80), 279 + bob * 0.4, 2.43],
    ][lens]
    g.translate(640, 360)
    g.scale(view[2], view[2])
    g.translate(-view[0], -view[1])
    // 晨光，玄关，窗与地板
    box(-180, -120, 1640, 1000, grad(0, 0, 1150, 590, '#f9ebcd', '#d9bd9b'))
    for (let j = 0; j < 11; j++) box(j * 120, 0, 1, 596, '#905f3a0b')
    box(-50, 555, 1480, 60, '#ba8465')
    box(-50, 560, 1480, 36, '#f2d6b4')
    box(-30, 598, 1450, 258, grad(0, 610, 0, 830, '#c17b51', '#f3b477'))
    for (let j = 0; j < 18; j++) {
      line('#75412b42', 2, [j * 86, 600], [j * 106 - 158, 770])
      for (let u = 0; u < 5; u++) line('#efa972', 1.7, [j * 86 + 12 * u, 601], [j * 90 + 12 * u - 55, 680])
    }
    box(0, 662, 1280, 3, '#85513330')
    path('#ffedbe77', null, 0, [0, 117], [841, 595], [1268, 720], [0, 720])
    path('#ffefc931', null, 0, [0, 10], [877, 517], [877, 579], [0, 67])
    box(-18, -8, 151, 368, '#d8a273', 5)
    box(-7, -5, 125, 341, '#f5f1d4', 3)
    box(-3, -20, 103, 336, grad(0, 0, 33, 335, '#91c4d1', '#e0ece0'))
    box(0, 100, 110, 11, cream)
    box(0, 247, 110, 12, cream)
    box(18, 0, 10, 323, cream)
    box(-19, 323, 167, 24, '#c27c57', 4)
    box(0, 322, 145, 12, cream, 3)
    // 画与钟
    box(220, 70, 202, 211, '#6f442f25', 5)
    box(210, 62, 200, 210, '#905342', 4)
    box(217, 69, 186, 196, cream, 3)
    box(234, 85, 152, 162, '#ebbd85')
    el(315, 149, 40, 40, '#da6240')
    path('#638e80', null, 0, [234, 173], [273, 130, 350, 194], [386, 185], [386, 247], [234, 247])
    path('#285358', null, 0, [234, 220], [315, 201, 386, 155], [386, 247], [234, 247])
    line('#f6d698', 4, [236, 204], [288, 166, 342, 218], [385, 227])
    el(700, 117, 65, 65, '#75452437')
    el(694, 112, 65, 65, '#273d45')
    el(694, 112, 56, 56, cream)
    for (let j = 0; j < 12; j++) {
      let r = (j * P) / 6
      el(694 + 46 * sin(r), 112 + 46 * cos(r), 2, 2, '#c48e5c')
    }
    line(ink, 5, [669, 124], [694, 112], [719, 80])
    el(694, 112, 5, 5, orange)
    line(orange, 1.7, [694, 112], [694 + 41 * sin(((t + 33) * P) / 30), 112 - 41 * cos(((t + 33) * P) / 30)])
    // 门
    box(899, 4, 362, 604, '#4826234c', 3)
    box(896, -10, 350, 614, '#92563c', 4)
    box(912, 6, 319, 593, '#503934', 4)
    box(919, 10, 305, 581, '#275358', 3)
    box(933, 27, 278, 546, '#3e7373', 2)
    for (let j = 0; j < 3; j++) {
      box(949, 46 + j * 171, 245, 155, '#21474d', 4)
      box(955, 51 + j * 171, 236, 149, '#376263', 4)
      box(963, 59 + j * 171, 222, 133, '#39706e', 4)
    }
    el(1077, 219, 8, 8, '#17383b')
    el(1076, 218, 6, 6, '#e8bf72')
    el(1075, 219, 3, 3, ink)
    box(998, 344, 30, 75, '#254342', 8)
    box(1001, 341, 28, 75, '#e5aa60', 7)
    box(1008, 350, 71, 14, '#8d673b', 7)
    box(1008, 348, 72, 12, '#ffd683', 6)
    el(1015, 393, 5, 7, '#624530')
    path('#7c4840', null, 0, [815, 603], [1236, 603], [1295, 683], [767, 683])
    path('#bb6d4d', null, 0, [825, 610], [1230, 610], [1271, 674], [781, 674])
    for (let j = 0; j < 13; j++) line('#efb06f', 3, [824 + j * 33, 610], [796 + j * 38, 672])
    // 玄关柜
    el(276, 625, 240, 26, '#492f242a')
    for (let a of [109, 396]) {
      path('#713d2b', null, 0, [a, 530], [a + 31, 530], [a + 24, 624], [a + 8, 624])
      box(a + 6, 613, 20, 12, '#f0ba73', 3)
    }
    box(79, 410, 366, 159, '#7c3f29', 7)
    box(79, 413, 355, 149, '#a95631', 6)
    for (let j = 0; j < 2; j++) {
      let y = 422 + j * 69
      box(88, y, 336, 63, '#783420', 5)
      box(89, y, 334, 60, grad(89, y, 410, y + 53, '#df8050', '#c86b3f'), 4)
      box(226, y + 24, 61, 11, '#87402c', 6)
      box(226, y + 22, 61, 9, '#ffcb75', 4)
    }
    box(65, 381, 391, 44, '#8a4931', 8)
    box(65, 373, 391, 42, '#e18b53', 7)
    path('#ffcc8b', null, 0, [68, 410], [91, 366], [437, 366], [453, 410])
    // 花瓶、枝叶
    el(143, 388, 57, 8, '#8e4d3266')
    for (let i = 0; i < 6; i++) {
      let r = i * 1.195,
        X = 140 + cos(r) * 66,
        Y = 280 + sin(r) * 47
      line('#516d4b', 3, [141, 348], [115 + cos(r) * 55, 304], [X, Y])
      el(X, Y, 32, 14, i % 2 ? '#375f51' : '#6e9160', r + 0.34)
    }
    el(138, 358, 32, 32, '#c44933')
    box(122, 306, 32, 49, '#c44933', 4)
    el(138, 307, 17, 4, '#89322a')
    line('#ee825b', 5, [118, 352], [117, 373, 132, 377])
    // 人物、腿和外套
    el(x, 644, 126 + walking * 28, 19, '#39272440')
    for (let i of [1, -1]) {
      let hip = [x + i * 24, 410 + bob],
        foot = [x + i * (28 + sin(phase) * 63 * walking), 626 - 39 * Math.max(0, i * cos(phase)) * walking],
        knee = [(foot[0] + hip[0]) / 2 + walking * 18 * (2 * faceRight - 1), 522 + bob]
      let col = i === 1 ? '#24334d' : '#344866'
      line(dark, 54, hip, knee, foot)
      line(col, 48, hip, knee, foot)
      at(
        foot[0],
        foot[1],
        0,
        () => {
          box(-26, -18, 52, 18, '#c7d2c7', 5)
          box(-24, -11, 82, 27, '#fff0cb', 12)
          box(-22, -9, 65, 17, '#bb5138', 9)
          line('#fff3d2', 3, [2, -7], [6, 1])
          line('#fff3d2', 3, [12, -7], [16, 1])
          box(-25, 9, 84, 8, '#284044', 4)
        },
        faceRight > 0.5 ? 1 : -1,
        1,
      )
    }
    const arm = (sx, sy, hx, hy, left = false) => {
      let ex = (sx + hx) / 2 + (left ? -25 : 22),
        ey = Math.min(387, (sy + hy) / 2 + 23)
      line('#8b4329', 49, [sx, sy], [ex, ey], [hx, hy - 12])
      line(left ? '#d48435' : '#f0a848', 43, [sx, sy], [ex, ey], [hx, hy - 12])
      at(hx, hy - 11, Math.atan2(hy - 11 - ey, hx - ex) - P / 2, () => {
        box(-21, -16, 42, 20, '#b65c2c', 5)
        box(-20, 0, 40, 7, '#ffd590', 4)
      })
    }
    arm(x + lean - 50, 266 + bob, ax, ay, true)
    at(x + lean * 0.4, 0, 0, () => {
      box(-59, 365 + bob, 118, 89, '#283b57', 20)
      path(
        orange,
        '#994721',
        2,
        [-63, 407 + bob],
        [-72 + lean * 0.6, 270 + bob],
        [-75 + lean * 0.6, 236 + bob, lean * 0.6, 224 + bob],
        [74 + lean * 0.6, 236 + bob, 72 + lean * 0.6, 273 + bob],
        [65, 403 + bob],
        [1, 422 + bob],
        [-63, 407 + bob],
      )
      path(
        '#efa53f',
        null,
        0,
        [-65, 405 + bob],
        [-68 + lean * 0.6, 264 + bob],
        [-51 + lean * 0.6, 228 + bob, lean * 0.6, 232 + bob],
        [72 + lean * 0.6, 237 + bob, 70 + lean * 0.6, 279 + bob],
        [63, 402 + bob],
        [12, 415 + bob],
        [-50, 410 + bob],
      )
      box(lean * 0.6 - 22, 206 + bob, 44, 45, '#d88863', 12)
      path(
        cream,
        null,
        0,
        [lean * 0.6 - 28, 237 + bob],
        [lean * 0.6, 252 + bob],
        [lean * 0.6 + 29, 236 + bob],
        [8, 354 + bob],
      )
      line('#ba642f', 3, [2, 344 + bob], [1, 402 + bob])
      for (let j = 0; j < 3; j++) el(10, 350 + bob + j * 18, 3, 3, '#86452b')
      line('#9f5224', 4, [-45, 377 + bob], [-22, 364 + bob])
      line('#914e2d', 5, [21, 371 + bob], [53, 387 + bob])
      line('#23374a', 10, [-46 + lean * 0.5, 247 + bob], [70, 397 + bob])
    })
    // 侧袋
    box(x + 36, 368 + bob, 59, 86, '#38545b', 14, dark, 3)
    box(x + 36, 371 + bob, 59, 32, '#466b68', 8)
    el(x + 65, 397 + bob, 4, 4, '#f8bb72')
    // 脸
    let dir = faceRight * 2 - 1,
      blink =
        fade(0.33, 0.39, 0.46, 0.54) +
        fade(3.61, 3.66, 3.75, 3.81) +
        fade(5.05, 5.11, 5.18, 5.27) +
        fade(10.44, 10.51, 10.58, 10.66),
      surprise = fade(6.5, 7.18, 8.05, 8.72),
      smile = sm(12, 12.6)
    at(headX, headY, 0.13 * reachPhone * dir + 0.085 * reach * dir - 0.09 * surprise, () => {
      el(-dir * 14, -5, 78, 88, '#172934')
      el(-dir * 51, -57, 36, 36, '#172934')
      el(-dir * 47, -75, 21, 11, '#294354', -0.2)
      el(0, 2, 67, 74, skin)
      for (let i of [-1, 1]) el(i * 61, 8, 11, 16, '#df835e')
      el(4, 21, 54, 50, '#ffbd8d')
      path(
        '#192d3d',
        null,
        0,
        [-70, -3],
        [-75, -88, -31, -89],
        [61, -107, 68, -17],
        [57, -21],
        [26, -26, 14, -52],
        [-6, -16, -43, -13],
        [-61, 23],
        [-72, 13],
      )
      line('#38515c', 6, [-52, -44], [-41, -66, -8, -70])
      for (let e of [-1, 1]) {
        let xx = e * 26 + dir * 16,
          yy = 9 + 8 * (reach + reachPhone + loose)
        at(xx, yy, 0, () => {
          el(0, 0, 11, 12 * (1 - blink) + 0.2, '#fff3ce')
          el(
            dir * 4,
            (reach + reachPhone + loose) * 3,
            6.8,
            Math.max(1.1, (10 + surprise * 2) * (1 - blink)),
            ink,
          )
          if (blink < 0.5) el(dir * 4 + 1, -3, 2, 2, '#fff')
          line('#392d30', 4, [-10, -17 - surprise * 7], [0, -21 - surprise * 9, 9, -18 - surprise * 6])
          el(e * 8, 14, 11, 4, '#f28e70')
        })
      }
      if (surprise > 0.3) el(17 * dir, 40, 5, 6 * surprise, '#883d32')
      else line('#834337', 3, [-10 + dir * 16, 41], [dir * 16, 43 + smile * 11, 10 + dir * 16, 40])
      line('#d4865e', 2, [dir * 18, 20], [dir * 22, 27], [dir * 17, 28])
    })
    // 桌面线索和接触
    function phone(x, y, angle) {
      at(x, y, angle, () => {
        box(-48, -19, 96, 43, dark, 9)
        box(-48, -22, 96, 41, '#12847d', 9, ink, 2)
        box(-44, -19, 88, 34, '#163c4a', 6)
        box(-42, -9, 5, 14, '#081326', 2)
        box(-9, 10, 20, 1.7, cream, 1)
        box(29, -16, 9, 4, cream, 1)
        box(38, -15, 1, 2, cream)
        txt('5G', 21, -14, 5, cream)
        box(-43, -21, 17, 3, '#158a7e', 1)
        txt('08:16', 5, -2, 15, '#bfede1')
        path('#d0f4e62e', null, 0, [-30, -19], [4, -19], [-15, 15], [-42, 15])
      })
    }
    if (!got) {
      el(279, 402, 53, 8, '#7a46282e')
      phone(277, 388, 0.021)
    }
    function keys(a, b, r, flat) {
      at(
        a,
        b,
        r,
        () => {
          el(0, 0, 12, 12, null, 0, '#4b3728', 5)
          el(0, 0, 12, 12, null, 0, '#f9d174', 3)
          for (let j = 0; j < 2; j++)
            at(0, 7, j ? -0.58 : 0.16, () => {
              box(-5, 0, 10, 34, '#f7d075', 3, '#6d492b', 1.7)
              box(1, 23, 10, 6, '#895733', 1)
              el(0, 6, 8, 7, j ? '#e1663b' : '#dfbf7d', 0, '#703827', 1)
            })
        },
        1,
        flat,
      )
    }
    if (!keyTaken) keys(394, 393, 1.3, 0.68)
    else keys(ax, ay + 2, 0.2 + sin(t * 11) * 0.6 * walking, 0.95)
    el(ax, ay - 1, 17, 16, skin, 0.13, '#ab5c42', 1.4)
    el(ax + 8, ay - 8, 9, 6, '#fbc191', -0.38)
    arm(x + lean + 50, 267 + bob, px, py)
    if (got) phone(px - 26, py + 9, -0.06 - 0.65 * sm(12, 12.7))
    el(px, py + 1, 17, 16, skin, 0.23, '#a05a3c', 1.6)
    el(px - 11, py, 8, 6, '#ffbf91', 0.6)
    if (pat > 0.3)
      for (let j = 0; j < 3; j++) line('#ad6144', 1.4, [px + j * 4, py + 5], [px + j * 4 - 1, py + 11])
    if (surprise > 0.6)
      for (let j = 0; j < 3; j++)
        at(headX + 94, headY - 33, -0.45 + j * 0.43, () => line('#f7e199', 6, [0, 0], [16, 0]))
    g.restore()
  }

  // Portrait and prop blocking
  function zoom(x, y, z) {
    if (z <= 1) return
    C.translate(480, 270)
    C.scale(z, z)
    C.translate(-clampX(x, 480 / z, 960 - 480 / z), -clampX(y, 270 / z, 540 - 270 / z))
  }
  function clampX(n, lo, hi) {
    return Math.max(lo, Math.min(n, hi))
  }
  function softArm(who, x, y, tx, ty, bend = 25, fist = true) {
    const [skin, low, , , hi, shirt, shade, trim] = person[who]
    const d = Math.hypot(tx - x, ty - y),
      ex = (x + tx) / 2 + bend,
      ey = Math.max(y, ty) + Math.max(15, 70 - d * 0.25)
    const cx = tx + (ex - tx) * 0.19,
      cy = ty + (ey - ty) * 0.19
    line(x, y, ex, ey, shade, 47)
    line(x, y - 1, ex, ey - 2, shirt, 42)
    line(ex, ey, cx, cy, shade, 43)
    line(ex, ey - 3, cx, cy - 3, shirt, 39)
    line(cx, cy, tx, ty, skin, 26)
    line(mix(ex, cx, 0.86), mix(ey, cy, 0.86), cx, cy, trim, 37)
    if (fist) grip(who, tx, ty)
  }
  function grip(i, x, y, r = 0) {
    group(x, y, r)
    oval(0, 0, 20, 17, person[i][0], person[i][1], 1.1)
    for (let a = 0; a < 3; a++) line(-7 + a * 6, 5, -6 + a * 6, 13, person[i][1], 1.5)
    oval(-9, -6, 14, 7, person[i][0], person[i][1], 0.8, -0.3)
    pop()
  }
  function bubble(txt, x, y) {
    group(x, y)
    let a = txt.length * 15 + 20
    path('M-23 16L-28 41L-6 20', '#fffbee')
    rect(-a, -25, a * 2, 52, '#fffbee', 23)
    tell(txt, 0, 0, 27, '#253d4a', 650)
    pop()
  }
  function glitter(x, y, amp, r = 0) {
    if (amp <= 0) return
    group(x, y, r, amp)
    for (let j = 0; j < 3; j++) {
      group(0, 0, (j - 1) * 0.64)
      line(20, 0, 40, 0, '#ab5737', 8)
      line(20, 0, 40, 0, '#fff69e', 4.5)
      pop()
    }
    pop()
  }
  function house(time = 0, shade = false) {
    rect(0, 0, 960, 540, grd(0, 540, shade ? '#cbc4b8' : '#fbe9c5', shade ? '#9b9c9a' : '#e6be91', 0, 830))
    for (let k = 0; k < 18; k++) line(k * 72, 0, k * 72, 500, '#71362408', 2)
    rect(0, 456, 960, 84, grd(456, 540, '#b27051', '#ebbf83'))
    rect(0, 436, 960, 20, '#f4d39c')
    for (let k = 0; k < 18; k++) line(k * 72, 456, k * 86 - 91, 540, '#8c433625', 2)
    rect(34, 21, 237, 248, '#955e3c', 5)
    rect(41, 28, 223, 236, '#fff6dc', 2)
    rect(51, 36, 203, 220, grd(36, 232, shade ? '#516e85' : '#8eced9', shade ? '#c1dbe1' : '#f8f7ca'))
    for (let j = 0; j < 6; j++) {
      rect(52 + j * 34, 152 + ((j * 59) % 56), 30, 105, j % 2 ? '#90a49c' : '#6d9a97')
      for (let k = 0; k < 4; k++) rect(58 + j * 34, 157 + ((j * 59) % 56) + k * 19, 13, 10, '#fdf9d1a8')
    }
    for (let y of [108, 228]) rect(44, y, 210, 8, '#fff7e0')
    rect(147, 38, 10, 218, '#fff7e0')
    rect(25, 254, 252, 21, '#fff3dc', 4)
    rect(25, 270, 252, 6, '#c17a50')
    plant(97, 219, 0.82)
    rect(748, 67, 141, 181, '#644639', 5)
    rect(755, 74, 127, 167, '#fff4de')
    rect(765, 85, 107, 146, '#d6b784')
    oval(834, 137, 28, 28, '#d75a42')
    path('M765 159Q812 129 872 165V231H765Z', '#6d9674')
    path('M765 188Q839 201 872 173V231H765Z', '#276567')
    if (!shade) path('M0 158L547 443L738 540H349L0 307Z', '#fff8d035')
  }
  function hat(x, y, rot = 0) {
    group(x, y, rot)
    oval(0, -66, 16, 16, '#fff7c9', '#d89967', 2)
    path('M-45 6Q-48 -51 0 -59Q44 -56 45 6Z', grd(-55, 6, '#ff8960', '#b93434'))
    for (let i = -3; i < 4; i++) line(i * 9, -38 + Math.abs(i) * 5, i * 12, -4, '#ef7357', 3)
    rect(-51, -12, 102, 22, '#aa3332', 9)
    for (let i = -5; i <= 5; i++) line(i * 9, -6, i * 9, 5, '#df5842', 3)
    pop()
  }
  function gift(t, v) {
    const open = step(t, 0.24, 0.89),
      up = step(t, 1.15, 3.28),
      offerBack = v === 2 ? step(t, 6.16, 7.39) : 0,
      release = v === 2 ? step(t, 7.39, 7.93) : 0
    let smile = step(t, 3.82, 4.42) - (v === 0 ? 0 : step(t, 6.16, 6.89)),
      look = pulse(t, 3.24, 3.72, 6, 6.65)
    const r = step(t, 3.17, 3.54)
    let hx = 460 - 167 * up + 167 * offerBack,
      hy = 347 - 230 * up - 49 * Math.sin(up * D) + 234 * offerBack
    if (v !== 2 && t > 2.79) zoom(340, 186, 1.51)
    house()
    actor(5, 735, 173, -1, t, 0.7 - 0.51 * offerBack, 0.49 + 0.22 * (1 - up), -0.05 + 0.11 * smile, 5)
    actor(
      0,
      290,
      188,
      1,
      t,
      0.5 - r * 1.05 + smile * 1.39,
      1 - up * 1.4 + look * 0.6,
      0.085 - 0.17 * up + 0.23 * offerBack,
      4 * r,
    )
    table(376, true)
    const move = step(t, 0.54, 1.17)
    softArm(5, 675, 282, 556 + 89 * move, 292 + 23 * move - 119 * Math.sin(move * D), 21)
    group(503 + 121 * move, 307 + 43 * move - 102 * Math.sin(move * D), 0.31 * move)
    rect(-94, -20, 188, 38, '#308e80', 5)
    rect(-12, -20, 24, 38, '#fed570')
    oval(-20, -29, 24, 12, null, '#e68f39', 7, 0.3)
    oval(20, -29, 24, 12, null, '#e68f39', 7, -0.3)
    pop()
    if (open > 0.49) {
      const wristX = hx + 51 - 182 * release,
        wristY = hy + 3 - 93 * Math.sin(release * D) - 28 * release
      softArm(0, 360, 289, wristX, wristY, 77, false)
      hat(hx, hy, 0.12 - 0.22 * up + 0.35 * offerBack)
      grip(0, wristX, wristY)
    }
    rect(381, 318, 179, 124, '#17766a', 6)
    rect(391, 319, 158, 109, '#42b098', 4)
    rect(455, 318, 28, 124, '#ffd06a')
    if (t >= 4.47 && t < 6.16) bubble('真合适', 471, 122)
    glitter(hx - 66, hy - 29, pulse(t, 3.21, 3.48, 3.79, 4.06), 3.41)
  }
  function photoGroup(t, v) {
    let together = v === 0
    const ready = step(t, 1.28, 2.1),
      second = step(t, together ? 1.28 : 2.64, together ? 2.1 : 3.38),
      late = step(t, together ? 1.28 : 4.12, together ? 2.1 : 5.57)
    let take = Math.min(5, t),
      z = step(take, together ? 1.28 : 4.12, together ? 2.1 : 5.57)
    let x = 842 - 165 * z
    const warn = pulse(take, 2.42, 3.12, 3.91, 4.43) * (together ? 0 : 1)
    if (v === 2) zoom(749, 207, 1.48)
    cafe()
    actor(
      2,
      249 + 42 * ready,
      187,
      1,
      take,
      0.12 + ready * 0.72,
      0.7 - 0.85 * ready,
      0.15 - 0.3 * ready,
      ready * 15,
    )
    actor(
      3,
      478,
      165 + second * 10,
      1,
      take,
      0.1 + second * 0.67 - warn * 0.96,
      0.83 - second,
      0.14 - 0.23 * second,
      warn * 18,
    )
    actor(
      1,
      x,
      199 + Math.sin(13 * take) * z * (1 - z) * 22,
      -1,
      take,
      0.67 * z - 0.68 * (1 - z),
      0.66 - z,
      0.35 - z * 0.55,
      z * 11,
    )
    table(399, true)
    for (let i = 0; i < 4; i++) {
      let a = 207 + i * 180
      oval(a, 455, 61, 19, '#86634849')
      oval(a, 448, 62, 19, '#fff1d0', '#c5a072', 2)
      bun(a, 440, 0.11, 0.83)
    }
    softArm(2, 184 + 42 * ready, 291, 146 + 37 * ready, 385 - 209 * ready, -42, false)
    let px = 146 + 37 * ready,
      py = 385 - 209 * ready
    if (ready > 0.55) {
      line(px, py, px - 15, py - 44, '#eab189', 11)
      line(px, py, px + 11, py - 46, '#eab189', 11)
    }
    grip(2, px, py)
    softArm(3, 545, 270, 589 + 91 * warn, 372 - 142 * warn, 12)
    if (warn > 0.2) glitter(674 + 34 * warn, 193, warn, -0.24)
    softArm(1, x - 65, 306, x - 111, 392 - 100 * z, 13)
    if (t < 5) {
      group(0, 0)
      rect(64, 40, 832, 435, null, 16, '#fffbddb0', 3)
      let n = 5 - Math.floor(t)
      oval(480, 52, 33, 33, '#162838e8')
      tell(String(n), 480, 52, 38, '#fff')
      const rem = t < 2 ? t * 0.5 : t % 1
      C.beginPath()
      C.arc(480, 52, 31, -D / 2, TAU * rem - D / 2)
      C.strokeStyle = '#ffb74c'
      C.lineWidth = 5
      C.stroke()
      pop()
    } else {
      const f = step(t, 5, 5.36)
      rect(0, 0, 960, 540, 'rgba(255,255,245,' + (1 - f) + ')')
      rect(11, 11, 938, 518, null, 4, '#fff5de', 22)
    }
  }
  function jam(t, v) {
    let slow = v !== 0,
      eff = pulse(t, 1.25, 2.99, 3.25, 3.59)
    const lift = step(t, 3.23, 3.64),
      down = step(t, 3.84, 4.52),
      free = step(t, 6.08, 7.1)
    const shock = step(t, slow ? 4.44 : 3.3, slow ? 4.8 : 3.59),
      smile = step(t, 6.22, 7.47)
    if (v === 2) zoom(550, 274, 1.54)
    else if (t > 1.73 && t < 5.89) zoom(493, 250, 1.46)
    house()
    const rx = 500 + 109 * lift + 66 * free,
      ry = 317 - 157 * lift + 52 * down + 144 * free
    if (v !== 2)
      actor(
        3,
        412,
        166,
        1,
        t,
        0.32 - 0.73 * eff - 1.2 * shock + 1.53 * smile,
        0.86 - 0.78 * lift,
        0.1 * eff - 0.18 * lift,
        21 * eff - 15 * lift,
      )
    table(378, false)
    softArm(3, v === 2 ? 186 : 344, v === 2 ? 351 : 267, 440, 379, -24)
    oval(500, 447, 76, 12, '#6d321e4b')
    rect(438, 315, 120, 130, '#f6d996', 17, '#8e5346', 4)
    rect(442, 322, 112, 119, grd(317, 439, '#aa273e', '#692337'), 16)
    rect(443, 345, 111, 68, '#fff2cf', 5)
    path('M500 400Q457 354 500 365Q543 354 500 400Z', '#d94154')
    path('M498 368L481 359L494 359L500 350L506 359L516 354L503 370Z', '#3e7b47')
    line(451, 326, 451, 366, '#fff1d597', 6)
    grip(3, 445, 386)
    softArm(3, v === 2 ? 211 : 481, v === 2 ? 186 : 269, rx + 25, ry - 15, v === 2 ? -63 : 65, false)
    group(rx + Math.sin(t * 32) * eff, ry - 6, 0.28 * lift + 0.043 * eff * Math.sin(11 * t))
    rect(-69, -17, 138, 33, '#216260', 10)
    rect(-69, -14, 138, 21, '#4ead97', 6)
    for (let j = 0; j < 11; j++) line(-59 + 12 * j, -11, -59 + 12 * j, 3, '#317768', 2)
    pop()
    grip(3, rx + 26, ry - 17)
    glitter(555, 259, pulse(t, 3.29, 3.46, 3.82, 4.24), -0.38)
    if (v !== 2 && eff > 0.3)
      for (let k = 0; k < 3; k++) line(298 - 9 * k, 118 + 18 * k, 313 - 10 * k, 132 + 18 * k, '#d45534', 5)
  }
  function cup(x, y, col, dir = 1) {
    group(x, y, 0, dir, 1)
    oval(28, -9, 16, 16, null, col, 8)
    rect(-27, -31, 55, 62, col, 10)
    oval(0, -29, 27.5, 10, '#fff2d7', col, 4)
    oval(0, -29, 22, 6, '#9d613a')
    line(-18, -8, -18, 14, '#ffffff69', 5)
    pop()
  }
  function twoCups(t, v) {
    let fun = v === 0,
      tense = v === 1
    let xshift = fun ? step(t, 2.29, 3.47) : step(t, 2.62, 3.78),
      back = step(t, 5.22, 6.6),
      door = step(t, 3.69, 4.38)
    let walk = xshift - back,
      look = step(t, 4.31, 4.97),
      ask = pulse(t, 1.96, 2.19, 4.11, 4.84)
    let px = 411 + 182 * walk,
      py =
        188 -
        (fun ? 16 : 6) * Math.abs(Math.sin(walk * D * 3)) -
        (fun ? 22 * pulse(t, 4.43, 4.56, 4.68, 4.83) : 0),
      put = step(t, 0.15, 0.9),
      take = step(t, 6.93, v === 2 ? 7.94 : 7.54)
    let mx = 346 + 45 * (1 - put) + (fun ? 4 : -72) * take,
      my = 367 - 105 * (1 - put) - (fun ? 75 : 91) * take
    if (tense && t >= 2.44 && t < 3.21) zoom(693, 253, 1.48)
    if (tense && t >= 3.65 && t < 5.27) zoom(758, 234, 1.69)
    if (fun && t >= 4.42 && t < 5.25) zoom(599, 192, 1.56)
    if (fun && t >= 6.53) zoom(407, 214, 1.37)
    if (v === 2 && t > 6.35) zoom(328, 339, 1.43)
    house(t, tense)
    rect(651, 14, 267, 443, '#674332', 5)
    rect(663, 27, 242, 430, tense ? '#253547' : '#cba87c')
    rect(664, 397, 240, 60, tense ? '#665442' : '#a97954')
    for (let r = 0; r < 6; r++) line(664, 398 + r * 11, 903, 398 + r * 11, '#fce8b648', 2)
    lamp(775, 100)
    oval(780, 371, 61, 9, '#16183232')
    group(906, 27, 0, -(1 - 0.91 * door), 1)
    rect(0, 0, 242, 430, tense ? '#1f4548' : '#44756c', 3)
    for (let y of [28, 235]) rect(15, y, 205, 163, null, 4, '#264d45', 6)
    oval(119, 116, 5, 5, '#ffce7a')
    rect(196, 210, 18, 48, '#c9894d', 8)
    rect(158, 214, 53, 9, '#ffdc85', 4)
    pop()
    if (t >= 2 && t < 2.62) glitter(687, 172, 1 - step(t % 0.32, 0.11, 0.3), 3.4)
    rect(px - 63, 437, 126, 115, '#263347', 8)
    actor(
      0,
      px,
      py,
      1,
      t,
      0.49 + (fun ? 0.3 : -1.1) * ask - (fun ? 1.28 : 0.93) * look + (fun ? 1.58 * step(t, 6.5, 7.23) : 0),
      0.85 - ask - 0.8 * walk,
      0.15 - 0.23 * ask - 0.17 * walk + 0.27 * back,
      walk * 15,
    )
    let handle = walk * (1 - step(t, 4.1, 4.72))
    softArm(0, px + 66, py + 105, px + 81 + 118 * door * handle, 383 - 142 * handle, 35)
    if (fun && t > 4.38 && t < 5.14) glitter(px + 80, py - 65, pulse(t, 4.38, 4.48, 4.81, 5.14), -0.23)
    rect(0, 369, 484, 171, grd(369, 532, '#f7cc89', '#ae5d35'), 7)
    rect(0, 402, 484, 14, '#954b2d')
    oval(194, 397, 47, 7, '#6b352824')
    oval(351, 397, 47, 7, '#6b352824')
    cup(198, 366, '#d55d3b', -1)
    let reach = 1 - pulse(t, 1.06, 1.6, 6.57, 6.97)
    let hx = mix(px - 98, mx - 38, reach),
      hy = mix(378, my - 8, reach)
    softArm(0, px - 69, py + 106, hx, hy, -29, false)
    cup(mx, my, '#117775', -1)
    grip(0, hx, hy)
    if (tense) rect(0, 0, 960, 540, '#1025402a')
    if (v === 2) rect(0, 0, 960, 540, '#61435229')
  }

  function book(x, y, ang = 0) {
    group(x, y, ang)
    rect(-98, -53, 196, 125, '#29586a', 7)
    rect(-97, -53, 190, 117, '#f1debf', 7)
    rect(-98, -64, 196, 118, '#377b83', 7)
    rect(-82, -60, 6, 104, '#224d59')
    rect(-32, -47, 91, 43, '#f4dfb2', 4)
    for (let k = 0; k < 2; k++) rect(-22, -36 + 13 * k, 70 - 19 * k, 4, '#93654c', 2)
    pop()
  }
  function key(x, y, a) {
    group(x, y, a)
    oval(0, 0, 17, 17, null, '#793e2b', 10)
    oval(0, 0, 17, 17, null, '#ffd265', 6.3)
    line(0, 16, 0, 74, '#75412c', 15)
    line(0, 16, 0, 74, '#ffcd52', 9)
    line(7, 53, 17, 53, '#ffd860', 9)
    line(6, 69, 20, 69, '#ffcf5a', 10)
    rect(-16, 18, 32, 21, '#da523d', 8)
    pop()
  }
  function lost(t, v) {
    const start = pulse(t, 0.17, 0.78, 2.17, 2.86),
      push = step(t, 3.37, 4.26),
      take = step(t, 6.11, 7.11)
    const knows = step(t, 4.2, 4.58)
    if (v === 0 && t < 1.67) zoom(354, 383, 2.42)
    if (v === 0 && t >= 4.63) zoom(401, 273, 1.36)
    if (v === 1 && t < 3.62) zoom(451, 174, 1.55)
    if (v === 1 && t >= 3.62 && t < 5.17) zoom(365, 365, 1.81)
    if (v === 2 && t < 2.28) zoom(782, 215, 1.65)
    house()
    const left = 337 - 146 * push
    actor(
      3,
      474,
      156,
      1,
      t,
      -0.34 + 0.94 * knows,
      0.95 - 0.58 * take,
      0.22 - 0.37 * push + Math.sin(t * 11) * start * 0.08,
      -22 * push,
    )
    table(350, false)
    let kx = 391 + 89 * take,
      ky = 406 - 160 * take
    let hx = left + 8 - 12 * start,
      hy = 327 - 8 * start + 12 * push
    softArm(3, 404, 264, hx, hy, -51, false)
    let r = pulse(t, 0.11, 0.72, 1.38, 2.28),
      seekKey = step(t, 5.1, 6.24)
    let rx = mix(637 + 46 * r, kx, seekKey),
      ry = mix(405 - 118 * r, ky, seekKey)
    softArm(3, 541, 266, rx, ry, 28, false)
    oval(734, 433, 138, 21, '#412d3333')
    rect(641, 255 - 29 * r, 193, 169, '#7c4335', 18)
    rect(684, 201 - 29 * r, 92, 113, null, 26, '#77352d', 13)
    rect(641, 262 - 29 * r, 193, 104, '#c47043', 16)
    rect(654, 293 - 29 * r, 167, 54, '#ae5d33', 15)
    rect(721, 331 - 29 * r, 30, 48, '#edd187', 7)
    grip(3, rx, ry)
    if (!take) oval(404, 403, 61, 12, '#83462533')
    key(kx, ky, -1.32 + 1.05 * take)
    book(left, 385, -0.08 - 0.17 * start)
    grip(3, hx, hy)
    if (seekKey > 0.94) grip(3, rx, ry)
    glitter(kx + 24, ky - 17, pulse(t, 4.24, 4.53, 4.99, 5.37), -0.5)
  }
  function borrow(t, v) {
    const ask = pulse(t, 0.4, 1.21, 4.33, 5.87),
      fork = step(t, 1.52, 2.41),
      rain = step(t, 3.13, 3.68),
      realize = step(t, 3.83, 4.33),
      refuse = step(t, 4.66, 6.45)
    const ux = 337 + 146 * fork - 167 * refuse,
      uy = 290 - 74 * fork + 109 * refuse
    if (v === 0 && t > 2.01 && t < 2.94) zoom(397, 199, 1.54)
    if (v === 0 && t >= 2.94 && t < 4.63) zoom(216, 177, 2.18)
    if (v === 1 && t >= 2.94 && t < 4.25) zoom(490, 166, 1.93)
    if (v === 1 && t >= 4.25 && t < 5.21) zoom(273, 197, 1.56)
    if (v === 2) zoom(466, 343, 2.14)
    rect(0, 0, 960, 540, grd(0, 540, '#edd8b3', '#ce9273'))
    rect(324, 27, 320, 395, '#724635', 4)
    rect(336, 38, 296, 371, '#ffe3aa', 3)
    rect(345, 47, 278, 352, grd(47, 399, '#8fb9d0', '#f7eddb'))
    for (let j = 0; j < 6; j++) {
      let u = 235 + ((j * 37) % 76)
      rect(345 + j * 46, u, 44, 400 - u, '#617a88')
      for (let k = 0; k < 3; k++) rect(355 + j * 46, u + 15 + 31 * k, 22, 19, '#ebb465')
    }
    C.save()
    C.beginPath()
    C.rect(345, 47, 278, 350)
    C.clip()
    rect(345, 47, 278, 350, 'rgba(18,40,77,' + rain * 0.6 + ')')
    C.globalAlpha = rain
    for (let j = 0; j < 90; j++) {
      let y = (t * 483 + j * 317) % 451,
        x = 350 + ((j * 73 + t * 29) % 355) - 0.19 * y
      line(x, y, x - 5, y + 27, '#d5edf5be', 2.7)
    }
    C.restore()
    rect(479, 40, 12, 360, '#fcdbad')
    rect(335, 150, 288, 9, '#ffdfb1')
    rect(310, 398, 351, 23, '#774537', 4)
    plant(75, 403, 1.5)
    plant(880, 375, 1.2)
    rect(0, 454, 960, 86, '#a86848')
    rect(196, 397, 129, 157, '#293d55', 8)
    rect(651, 400, 132, 150, '#514456', 8)
    actor(
      0,
      263,
      171,
      1,
      t,
      0.18 + 0.49 * fork - 1.1 * realize,
      0.43 - 0.89 * rain + 0.93 * refuse,
      0.09 - 0.31 * rain + 0.4 * refuse,
      22 * fork - 38 * refuse,
    )
    actor(2, 716, 171, -1, t, 0.51 - 0.83 * refuse, 0.2 + 0.81 * refuse, -0.19 + 0.34 * refuse, ask * 11)
    const take = step(t, 1.45, 2.71) - step(t, 4.47, 5.74)
    softArm(2, 652, 272, 626 - 106 * take, 352 - 95 * ask, 39)
    softArm(0, 308, 276, ux - 4, uy + 38, -23, false)
    group(ux, uy, -0.27 * fork + 0.31 * refuse)
    path('M-18 -31Q-20 -58 0 -58Q21 -58 19 -35V15', null, '#433a40', 12)
    line(9, 15, 9, 168, '#373644', 7)
    path('M7 -4L-28 139Q7 161 44 139Z', '#265477')
    path('M7 -4L1 145H33Z', '#5383a2')
    rect(-18, 75, 55, 16, '#d85f3c', 5)
    pop()
    grip(0, ux, uy + 37)
    if (t > 0.32 && t < 1.64) bubble('借下伞？', 642, 68)
    if (t >= 1.67 && t < 2.89) bubble('好啊', 318, 59)
  }
  function oldPhoto(t, v) {
    let open = step(t, 0.15, 0.86),
      reach = step(t, 1.61, 2.55),
      lift = step(t, 2.44, 3.64),
      hold = step(t, 4.03, 5.01),
      hide = step(t, 5.39, 6.28),
      close = step(t, 6.68, 7.65)
    let keep = v === 0
    let x = 521 - 54 * lift + 60 * hide,
      y = 405 - 85 * (1 - open) - 164 * lift + 160 * hide - close * 90
    if (v === 0 && t > 3.46 && t < 5.8) zoom(389, 209, 1.62)
    if (v === 1 && t > 1.93 && t < 3.31) zoom(501, 351, 1.7)
    if (v === 1 && t > 5.16 && t < 6.31) zoom(469, 308, 1.52)
    if (v === 2) zoom(434, 332, 1.39)
    house()
    actor(
      2,
      322,
      151,
      1,
      t,
      0.1 + (keep ? 0.61 : -0.57) * hold,
      0.83 + 0.15 * lift,
      0.15 + 0.12 * lift - 0.16 * close,
      19 * lift,
    )
    table(331, false)
    let off = -90 * (1 - open + close)
    rect(292, 282, 465, 174, '#8a4e36', 6)
    rect(305, 292, 440, 150, '#432936', 6)
    rect(301, 313 + off, 448, 170, '#8f5238', 6)
    rect(314, 322 + off, 423, 142, '#d7aa77', 6)
    for (let j = 0; j < 3; j++) {
      rect(329 + j * 12, 346 + j * 9 + off, 104, 85, '#fbecc6', 3, '#d3b180', 2)
      line(340 + j * 12, 374 + j * 9 + off, 400 + j * 12, 374 + j * 9 + off, '#be9471', 2)
    }
    for (let j = 0; j < 3; j++)
      line(628 + j * 14, 340 + off, 677 + j * 14, 439 + off, ['#316659', '#ca4d36', '#386490'][j], 9)
    const bx = mix(665, x + 75, reach - close),
      by = mix(380, y + 21, reach - close)
    softArm(2, 392, 259, bx, by, 43, false)
    group(
      x,
      y,
      0.04 - 0.18 * lift + 0.24 * hide,
      Math.max(0.065, Math.abs(Math.cos(D * hide * (keep ? 0 : 1)))),
      1,
    )
    rect(-80, -62, 160, 124, '#fffaea', 3, '#967358', 1.5)
    if (keep || hide < 0.5) {
      rect(-71, -53, 142, 94, grd(-53, 42, '#e3a768', '#f1deab'))
      oval(28, -29, 15, 15, '#fff1c5')
      for (let j = 0; j < 2; j++) {
        group(-32 + j * 53, 0, 0, 0.8)
        rect(-26, 13, 58, 38, j ? '#2f6563' : '#b14030', 12)
        oval(0, -5, 24, 29, j ? '#552d2b' : '#313745')
        oval(3, 1, 20, 22, '#fed1a0')
        path('M-16 -9 Q4 -30 22 -6L18 -23L-14 -24Z', '#463238')
        for (let h of [-4, 11]) oval(h, 2, 2, 2, '#333')
        path('M-4 10Q4 18 12 10', null, '#924735', 2)
        pop()
      }
    } else {
      for (let i = 0; i < 3; i++) line(-32, -13 + 12 * i, 30, -13 + 12 * i, '#bba78d', 2)
    }
    pop()
    grip(2, bx, by)
    if (open < 0.99 || close > 0) rect(286, 215, 481, 161 * (1 - open + close), '#894e37', 7)
    if (close > 0 || open < 1) rect(291, 221, 469, 147 * (1 - open + close), '#ae6842', 4)
    rect(285, 456 + off, 483, 79, '#aa5a34', 5)
    rect(295, 462 + off, 462, 62, '#d0834b', 4)
    rect(464, 474 + off, 119, 14, '#734636', 7)
    rect(464, 470 + off, 119, 11, '#ffcb79', 6)
    softArm(2, 245, 251, 381, 486 + off, -28)
  }
  function stage(g, t, v, day) {
    C = g
    C.save()
    C.lineCap = 'round'
    C.lineJoin = 'round'
    switch (day) {
      case 10:
        gift(t, v)
        break
      case 11:
        if (v === 2) zoom(470, 348, 2.04)
        if (v === 1 && t > 2.13 && t < 3.37) zoom(254, 178, 1.72)
        if (v === 1 && t >= 3.37 && t < 5.77) zoom(466, 348, 1.86)
        if (v === 0 && t > 1.07 && t < 5.87) zoom(458, 331, 1.51)
        breadscene(t, v)
        break
      case 12:
        photoGroup(t, v)
        break
      case 13:
        morning(
          g,
          t * 1.69,
          v === 2
            ? 0
            : v === 0
              ? t < 2.84
                ? 5
                : t < 4.03
                  ? 4
                  : t < 4.53
                    ? 2
                    : t < 5.25
                      ? 3
                      : t < 6.4
                        ? 0
                        : t < 7.22
                          ? 3
                          : 1
              : t < 1.31
                ? 3
                : t < 3.27
                  ? 0
                  : t < 4.52
                    ? 2
                    : t < 6.93
                      ? 0
                      : 1,
        )
        break
      case 14:
        jam(t, v)
        break
      case 15:
        twoCups(t, v)
        break
      case 16:
        lost(t, v)
        break
      case 17:
        borrow(t, v)
        break
      case 18:
        oldPhoto(t, v)
        break
      case 19:
        if (v === 0 && t < 4.68) zoom(320, 251, 1.83)
        if (v === 0 && t >= 4.68) zoom(315, 280, 1.44)
        if (v === 1 && t < 2.54) zoom(718, 259, 1.77)
        if (v === 1 && t >= 5.65) zoom(677, 241, 1.92)
        umbrella(t)
        break
    }
    C.restore()
  }

  // A lesson compares two ways of staging the same event. The third view can be cut in.
  function day(d, scene, ask, names, lens, term, why, experiment, beats, quiz, goals) {
    register(d, {
      scene,
      ask,
      names,
      lens,
      term,
      why,
      try: experiment,
      beats,
      quiz,
      goals,
      draw(g, t, v) {
        stage(g, t, v, d)
      },
    })
  }
  day(
    10,
    '试戴一顶新帽子',
    '你觉得他喜欢这件礼物吗？',
    ['笑到最后', '笑容掉下', '放回盒子'],
    ['同一句“真合适”，说完仍然在笑。', '说完“真合适”，等笑容退下去。', '两个人一起看，注意帽子最后在哪。'],
    '潜台词',
    '话说给别人听，表情和手势可能泄露真正的想法。',
    '说完“真合适”，试着保持微笑，再试着慢慢收起笑容。',
    [
      [1.23, '开盒', '留意盒子里露出的毛球。'],
      [3.68, '试戴', '看到帽檐卡在什么地方。'],
      [5.23, '说合适', '说这句夸奖时，他想让谁放心？'],
      [7.39, '笑容收住', '别急着切，等嘴角停下来。'],
    ],
    [
      [
        1,
        3.64,
        '想让人怀疑他在客气，下一步看什么？',
        ['开口以前仔细看包装的动作', '说完以后继续对着镜子试戴', '说完以后嘴角松下来的变化'],
        2,
        '口头夸奖和随后的表情可能不一致。试着只听对白，再静音看动作，比较解释有没有改变。',
      ],
      [
        2,
        7.51,
        '哪一个动作能让婉拒更明确？',
        ['把帽子扶正后再转头问同伴', '把帽子取下对着镜子理头发', '把试过的帽子轻轻放回盒里'],
        2,
        '放回礼盒给出终止试戴的信号。理头发也可能是准备再戴，仍需结合对方反应判断。',
      ],
      [
        0,
        5.2,
        '希望这句夸奖显得真诚，可以怎么演？',
        ['夸完转头赶紧把帽子装回去', '夸完仍主动调整帽檐继续戴', '夸完先去看送礼人的脸色'],
        1,
        '说完仍自发试戴能延续喜欢的行动。先看脸色则更容易读成照顾对方感受。',
      ],
    ],
    [
      [
        '让人信他真喜欢',
        [
          [0, 1.5, 2, '先看礼物从谁手里来'],
          [4.6, 7.8, 0, '话说完后再留住笑脸'],
        ],
      ],
      [
        '让人怀疑他在客气',
        [
          [2.9, 4.3, 1, '看清小帽子卡在头顶'],
          [4.6, 5.9, 0, '给那句礼貌的回答'],
          [6.12, 7.95, 2, '退回盒子给出另一层意思'],
        ],
      ],
    ],
  )
  day(
    11,
    '面包店递卡',
    '他什么时候开始觉得不自在？',
    ['急着结账', '装作镇定', '只看卡片'],
    ['眼睛跟着机器，手在读卡器旁来回动。', '红叉亮了，先看他怎么瞥店员。', '看清黑磁条怎样翻成金色芯片。'],
    '可执行的动作',
    '先让演员知道要改变对方什么，再让他根据回应换策略。',
    '别让店员接手。对方一直盯着卡，你怎么办？',
    [
      [1.58, '插卡', '留意向上的黑色磁条。'],
      [2.7, '偷瞥', '出错后，他先看谁？'],
      [4.97, '翻过来', '卡片的哪一面露出来了？'],
      [6.51, '绿勾亮起', '停住，等他松口气。'],
    ],
    [
      [
        0,
        1.77,
        '要让观众看懂第一次没成功，先留什么？',
        ['机器显示红叉的那一下', '店员靠近柜台时的表情', '他第二次伸出手的动作'],
        0,
        '红叉是失败的可见信号。再看他有没有接收到信号，才好交代下一步为什么改变。',
      ],
      [
        1,
        2.54,
        '客人怕丢脸，不想让店员接手。哪条指令更能帮他自己解决？',
        ['问店员袋子多少钱，趁他转身翻卡', '请店员看看这张卡的芯片有没有磨损', '把卡递给店员，请他帮忙再试一次'],
        0,
        '他要自己处理失误，转移注意是一种策略。另两种都把处理权交给了店员。再演一遍，让店员一直看着卡。',
      ],
      [
        2,
        4.81,
        '怎样交代他重试时改了什么？',
        ['让两次递卡的正反面都可见', '第一次留红叉，第二次留绿勾', '让两次递卡的速度形成反差'],
        0,
        '黑条和芯片的对照说明他翻过了卡。红绿信号只证明结果变了。',
      ],
    ],
    [
      [
        '急着把事情办完',
        [
          [1, 2.5, 0, '失败后注意力还在卡上'],
          [3.7, 5.1, 2, '把翻卡的动作给足'],
        ],
      ],
      [
        '不想被人看出尴尬',
        [
          [1.3, 2.13, 2, '红叉亮起后停一会儿'],
          [2.14, 3.36, 1, '等他瞥店员，再回到卡片'],
          [6.03, 7.82, 0, '用同框看事情过去了'],
        ],
      ],
    ],
  )
  day(
    12,
    '饭后拍合照',
    '你最担心谁赶不上快门？',
    ['一起摆好', '慢了半拍', '盯紧右边'],
    ['三个人同时靠近，准备好了再拍。', '从左边的手势一路看向右边。', '收紧画面，看一人提醒另一人。'],
    '群戏调度',
    '让几个人错开动作和眼神，观众更容易按顺序看过去。',
    '三个人轮流最后入画，谁最让你替他着急？',
    [
      [0.65, '还没靠拢', '三个人之间还隔着空位。'],
      [2.31, '先摆姿势', '谁最早举起了手？'],
      [3.47, '提醒同伴', '沿中间人的手看向右边。'],
      [5.6, '相片定格', '留意右边的人是否已经靠近。'],
    ],
    [
      [
        0,
        3.88,
        '如果想突出一位赶不上，先改什么？',
        ['让三个同伴一起向内靠拢', '让倒数声响时大家同时停', '让同伴已摆好时他才靠拢'],
        2,
        '群体动作相同，迟到的人就很难突出。给观众一个已经就位的参照。',
      ],
      [
        1,
        3.27,
        '观众会顺着什么找到最右边的人？',
        ['倒计时数字的连续变化', '中间人指向右边的手势', '左边人看向镜头的视线'],
        1,
        '指向把中间和右侧连起来。倒数提供时间压力，仍要靠动作交代谁没跟上。',
      ],
      [
        2,
        4.72,
        '这版放大了右边两人，牺牲了什么？',
        ['左边同伴早早摆好姿势的对照', '右边同伴终于赶上快门的动作', '中间同伴向着右边发出的提醒'],
        0,
        '放大两人更容易看清彼此反应，却牺牲了画外那个早就准备好的人。',
      ],
    ],
    [
      [
        '把合照拍得轻松整齐',
        [
          [0.1, 1.1, 1, '开始时保留三人的间距'],
          [1.33, 4.88, 0, '动作一齐落定后再等快门'],
        ],
      ],
      [
        '让观众替迟到的人着急',
        [
          [1.2, 2.6, 1, '先给同桌人的对照'],
          [2.75, 4.32, 2, '收紧到提醒和被提醒的人'],
          [4.61, 7.95, 1, '留给观众看定格结果'],
        ],
      ],
    ],
  )
  day(
    13,
    '走到门口又折返',
    '你哪一秒最想喊住她？',
    ['跟她发现', '先给观众', '留住全屋'],
    ['先看她摸挎包、回头，再看桌面。', '让手机先入画，再等她走远。', '把人和桌子放在同一空间里。'],
    '信息差',
    '观众比人物早知道一件事，可能会等着对方发现。',
    '同一条出门戏，把桌面镜头前移三秒再看。',
    [
      [0.22, '桌上两件东西', '先记下她要拿什么。'],
      [2.54, '走向门口', '看人和桌子拉开多远。'],
      [4.45, '突然回头', '她现在才意识到什么？'],
      [7.77, '拿回手机', '留到手机真正离开桌面。'],
    ],
    [
      [
        1,
        0.31,
        '想让人一路替她担心，开头怎么拍？',
        ['让观众先看她着急的表情', '把手机留到她回头才出现', '让观众先看清留下的手机'],
        2,
        '手机先出现，观众有机会比她早发现遗漏。她越走越远，有人担心，也有人觉得她故意没拿。',
      ],
      [
        0,
        3.64,
        '想和她一起发现问题，这时先看什么？',
        ['观众已看清的桌面全景', '桌上还亮着的手机屏幕', '她伸手摸向挎包的动作'],
        2,
        '先保留摸包，观众可以跟她一起怀疑。摄影机仍在外面观察她，未必是光学主观镜头。',
      ],
      [
        2,
        5.66,
        '为什么折返时可以留在全景？',
        ['看清她摸包时指尖的停顿', '看清她从门走回哪张桌子', '看清她刚意识到时的眼神'],
        1,
        '全景把起点和终点连起来。若空间已经明确，改切近景也能保住细微反应。',
      ],
    ],
    [
      [
        '让人先替她着急',
        [
          [0.05, 1.23, 1, '手机在前，出门在后'],
          [1.65, 3.02, 2, '保持桌子和门的距离'],
        ],
      ],
      [
        '和她同一刻想起来',
        [
          [0.14, 3.61, 0, '拿钥匙时先藏手机'],
          [3.7, 4.48, 1, '贴近她愣住和回头的反应'],
          [4.57, 5.13, 0, '给出桌上的答案'],
        ],
      ],
    ],
  )
  day(
    14,
    '拧开果酱瓶',
    '哪一秒你觉得他的反应有趣？',
    ['立刻愣住', '慢半拍', '盯住瓶盖'],
    ['盖子刚离开，脸上就有反应。', '同一机位，看看他晚多久才张嘴。', '对准瓶口，找到盖子离开的瞬间。'],
    '反应时机',
    '事情发生到人物明白之间的空隙，能改变包袱的节奏。',
    '固定开盖声，分别马上停住和多用力半秒。',
    [
      [0.54, '握好瓶子', '看手和盖子接触的位置。'],
      [2.78, '使劲', '肩膀和眉毛都在准备。'],
      [3.88, '瓶盖离开', '盖子已经起来，他还没露出惊讶。'],
      [5.52, '愣住', '等他发现自己用力过头。'],
    ],
    [
      [
        2,
        3.65,
        '要核对瓶盖什么时候打开，哪处最可靠？',
        ['瓶口与盖子第一次有了间隙', '他第一次因意外而睁大的眼', '他第一次用力拧动瓶盖的手'],
        0,
        '用力是尝试，睁眼是反应。能看到分离，才有直接的开盖证据。',
      ],
      [
        1,
        4.12,
        '希望观众比角色早笑出来，怎样处理？',
        ['先给他吃惊的脸，再揭开瓶口', '让瓶盖飞开和他愣住同时发生', '先看见瓶盖打开，他再愣住'],
        2,
        '让观众有时间先发现意外，只是给笑声创造机会。再找人试映，没笑也有效。',
      ],
      [
        0,
        3.7,
        '想让观众跟他同时一愣，该照顾什么？',
        ['让瓶口打开与表情变化靠近', '先看瓶口打开再等他继续拧', '先让人物变脸再给瓶口近景'],
        0,
        '把开盖和可见反应靠近，缩短信息差。24 帧下半秒是 12 帧，和 8 帧的试法不同。',
      ],
    ],
    [
      [
        '和他同时一愣',
        [
          [1.25, 2.71, 2, '交代手抓紧瓶盖'],
          [3.25, 4.16, 0, '开盖就看他的表情'],
        ],
      ],
      [
        '观众先笑，他后懂',
        [
          [2.47, 3.07, 0, '先看他使足力气'],
          [3.21, 3.94, 2, '盖子起来，先让观众知道'],
          [4.05, 5.78, 1, '等他慢半拍才反应'],
        ],
      ],
    ],
  )

  day(
    15,
    '两只杯子和敲门声',
    '敲门以后，你在等着看什么？',
    ['喜剧', '悬疑', '悲伤'],
    ['他急着去开门，扑空后又笑起来。', '敲门后先看门，等门缝慢慢变宽。', '让空位多留一会儿，再慢慢收杯。'],
    '情绪设计',
    '同一件事，取景、停顿和表演都能改变观看感受。',
    '用两只杯子演同一件事，固定敲门声，只改收杯速度。',
    [
      [1.28, '摆好两杯', '看清桌上原来有几个杯子。'],
      [2.78, '朝门看去', '留意他听到声音后先看哪里。'],
      [5.06, '门外没人', '给空走廊留出辨认时间。'],
      [7.81, '收起一杯', '看看桌边只剩下什么。'],
    ],
    [
      [
        0,
        4.61,
        '想把扑空变成笑点，应该强调什么？',
        ['他离开后空走廊持续的寂静', '他回来以后慢慢收杯的动作', '他匆忙迎接却突然愣住的反差'],
        2,
        '先建立期待，再突然落空。若一直留在空走廊，注意力可能转向门外还有谁。',
      ],
      [
        1,
        3.91,
        '想让人担心门外的动静，怎么留时间？',
        ['门刚拉开就切到走廊的全景', '门还没开就切回屋里的杯子', '沿着慢慢拉开的门缝多等一拍'],
        2,
        '门缝逐步放出信息，给观众等待的时间。切全景会更早确认走廊有没有人。',
      ],
      [
        2,
        7.77,
        '想突出没有等到人的失落，结尾留什么？',
        ['收走一杯后桌上独留的另一杯', '门关上后他匆匆离开的背影', '门打开时走廊忽明忽暗的光影'],
        0,
        '两杯变一杯让期待落空有了物件依据。光色也会影响感受，另做一次只换动作的比较。',
      ],
    ],
    [
      [
        '想让人笑一下',
        [
          [1.91, 3.56, 0, '迎接时手脚快一点'],
          [4.47, 5.11, 0, '等扑空的表情出来'],
          [5.25, 6.36, 2, '拉回同框，看他走回两只杯子旁'],
        ],
      ],
      [
        '让人担心门外有事',
        [
          [0, 1.45, 2, '把两只杯子交代清楚'],
          [2.47, 3.18, 1, '等在门边看他靠近'],
          [3.75, 5.17, 1, '看门缝变宽，再看空走廊'],
        ],
      ],
    ],
  )
  day(
    16,
    '出门前找钥匙',
    '你什么时候猜到钥匙藏在哪儿？',
    ['先露一角', '跟着他找', '先看提包'],
    ['书边的金属小角让人想提醒他。', '先跟着他的判断，移书后才给答案。', '问自己，提包真的和钥匙有关吗？'],
    '叙事主线',
    '先找出人物要解决的问题，留下推动他寻找和选择的动作。',
    '只许拍三个动作，让人先找错地方再找到钥匙。',
    [
      [1.22, '先找提包', '看看他往哪边伸手。'],
      [3.07, '换个地方', '没找到，手转向桌上的书。'],
      [4.61, '书底露出钥匙', '等书和钥匙分开。'],
      [7.34, '拿起钥匙', '给观众确认东西找回来了。'],
    ],
    [
      [
        0,
        0.84,
        '书边的小块金色有什么作用？',
        ['交代钥匙为何会被遗忘', '给观众一个可追查的方向', '证实他已经找到了钥匙'],
        1,
        '露出一角能引出猜测。还没有人物察觉的证据，也不能解释钥匙怎么到这里。',
      ],
      [
        1,
        3.1,
        '哪一个动作让下一镜找到钥匙有原因？',
        ['他移开了挡住视线的那本书', '他回头确认了一次出门时间', '他停下来再次摸了一遍衣袋'],
        0,
        '移开遮挡才改变可见信息。看时间能强调着急，但不能解释钥匙为何出现。',
      ],
      [
        2,
        1.14,
        '这次要让人看懂他已经排除了包。若要维持找钥匙这条线，提包该拍到哪？',
        ['查完袋口，手离开时切走', '找完后再停下整理好提带', '手刚靠近包还没翻找就切'],
        0,
        '保留查过却没找到的结果，再转下一处。若整理提带另有情绪意义，可以另作处理。',
      ],
    ],
    [
      [
        '观众先知道',
        [
          [0, 1.44, 0, '让钥匙的一角进入画面'],
          [3.89, 4.98, 1, '移书时核实早先的猜测'],
        ],
      ],
      [
        '跟着他找错一回',
        [
          [0, 1.32, 2, '先把目光吸引到包上'],
          [2.04, 4.83, 1, '跟着移书动作发现钥匙'],
          [6.35, 7.73, 0, '看清手里拿回了什么'],
        ],
      ],
    ],
  )
  day(
    17,
    '室友来借一把伞',
    '哪一刻你觉得他有些犹豫了？',
    ['先看改口的人', '先看窗外', '只看两双手'],
    ['同样的雨声，先看递伞人怎样抬眼。', '同样的雨声，先看窗外再看人。', '看两只手如何靠近，再分开。'],
    '场景转折',
    '一件新情况出现，让人物改变原来的决定。',
    '让两人先传递东西，听到动静再收手，全程不说话。',
    [
      [0.76, '开口借伞', '哪只手先伸出来？'],
      [2.53, '把伞递过去', '看伞到了两个人之间。'],
      [3.92, '窗外落雨', '窗外有什么新情况？'],
      [7.04, '收回伞', '最后是谁握着伞？'],
    ],
    [
      [
        1,
        2.43,
        '观众从什么地方看出他答应了？',
        ['低头检查折叠的伞骨', '把伞从门旁的架子取下', '把伞向借伞的人递出去'],
        2,
        '递向对方更像同意。取下伞也可能是自己要用，伸出还不代表交接完成。',
      ],
      [
        1,
        3.96,
        '想让人理解为什么反悔，先保留哪一镜？',
        ['他伸手把伞收回身边的瞬间', '他看向突然变大的窗外雨势', '对方发现他没松手时的表情'],
        1,
        '先交代新情况，再看改变。另补他自己也要出门的证据，才能更好解释雨为何重要。',
      ],
      [
        2,
        6.68,
        '只看手能确定什么？',
        ['他因担心淋雨改变主意', '他决定永远不把伞借出', '伞柄仍在原来那人手里'],
        2,
        '手能证明当前归属。动机和之后会不会借，还需要前后镜支持。',
      ],
    ],
    [
      [
        '让观众先明白原因',
        [
          [1.78, 2.64, 0, '先看伞递出去'],
          [3.17, 4.12, 1, '看窗外雨势变化'],
          [5.45, 6.63, 2, '手里的伞退回来'],
        ],
      ],
      [
        '同样听见雨，先看人',
        [
          [0.41, 2.5, 1, '确认两个人说好了'],
          [2.95, 4.58, 0, '听着雨声，看递伞人抬眼、皱眉'],
          [4.85, 6.81, 2, '让两只手的距离说明结果'],
        ],
      ],
    ],
  )
  day(
    18,
    '抽屉里的一张旧照',
    '她拿到照片后，哪个动作让你在意？',
    ['舍不得丢', '不愿再看', '跟着照片'],
    ['她笑了，放下时让照片正面朝上。', '她把照片翻过去，再把抽屉合上。', '追着手看，先别给人物下结论。'],
    '动作外化',
    '把看不见的想法，换成手上有选择的动作。',
    '用同一张照片，分别慢慢抚平、翻过去，再比较。',
    [
      [1.32, '拉开抽屉', '注意照片原来的朝向。'],
      [2.97, '拿起旧照', '看她的手停在哪。'],
      [4.82, '盯着照片', '留一拍看她有没有笑。'],
      [6.48, '照片朝下', '看得见的选择是什么？'],
    ],
    [
      [
        0,
        4.98,
        '想让人觉得她愿意再看照片。哪个动作和微笑相互印证？',
        ['把照片正面朝上轻轻放回', '翻过照片后用书压住背面', '捏紧照片后塞进抽屉深处'],
        0,
        '正面朝上让照片继续可见，和微笑共同支持留恋。人物也可能只是把东西归位。',
      ],
      [
        1,
        6.42,
        '不说「我不想看了」，能怎么演？',
        ['把照片举到眼前靠近细看', '抹去表面灰尘后立在桌边', '看了一会把照片翻面扣下'],
        2,
        '把图像藏起来可以表达回避，也可能为了保护隐私。试在前一镜加上有人走近。',
      ],
      [
        2,
        5.91,
        '怎样确认她主动翻了照片？',
        ['连拍手指带动照片翻面的过程', '只拍她收回手后桌上的照片', '把照片正面和背面分两镜拍'],
        0,
        '动作全程把手和结果连起来。分镜也能接上，但单看两个静止状态无法确认由谁翻动。',
      ],
    ],
    [
      [
        '把珍惜拍出来',
        [
          [1.23, 2.18, 2, '先看见照片里有两个人'],
          [3.85, 5.41, 0, '把笑容留在画面里'],
          [5.54, 6.61, 0, '确认仍然正面朝上'],
        ],
      ],
      [
        '把回避拍出来',
        [
          [1.06, 2.3, 0, '交代她整理东西时发现了什么'],
          [3.68, 4.98, 1, '保留她的迟疑'],
          [5.43, 6.59, 2, '让翻面动作完整发生'],
        ],
      ],
    ],
  )
  day(
    19,
    '下雨时共用一把伞',
    '你先担心谁被雨淋到了？',
    ['跟撑伞人', '跟躲雨人', '两人同框'],
    ['看他伸手，再看自己衣服上的湿痕。', '先跟着躲雨的人，等伞移到她头顶。', '伞从谁那边移到了谁那边？'],
    '叙事视点',
    '镜头跟着谁发现、谁反应，会影响观众先知道什么、关心谁。',
    '两人共撑一把伞，分别跟着其中一人看完整个过程。',
    [
      [0.38, '用手遮雨', '她的手为什么抬起来？'],
      [2.87, '走到伞边', '两个人和伞离得多远？'],
      [4.59, '把伞移过去', '看手伸向哪里。'],
      [6.71, '放下手', '看她脸上的变化。'],
    ],
    [
      [
        0,
        6.04,
        '想强调这次帮忙付出了什么，看哪里？',
        ['伞面上雨点落下时溅起的水花', '对方靠近后脸上放松的表情', '伞移走后他外侧肩膀的湿痕'],
        2,
        '湿肩把让伞对他的影响具体化。笑脸偏向受助者的收获，雨点交代环境。',
      ],
      [
        1,
        1.73,
        '为什么从遮雨的手开始？',
        ['先交代她正需要一个遮挡', '先让人发现他已淋湿肩膀', '先交代两个人站位的全貌'],
        0,
        '先从她的困难进入，再看到伞移来。跟着她获得信息，机位仍可以在人物外面。',
      ],
      [
        2,
        4.35,
        '两人同框多交代了什么？',
        ['伞移向谁，谁又露在雨里', '谁更早发现对方需要帮助', '谁先听见雨声并决定出门'],
        0,
        '同框能对照遮挡与露出的变化。内心决定要看行为和前后镜，难凭站位断定。',
      ],
    ],
    [
      [
        '让观众牵挂撑伞人',
        [
          [0, 2.79, 0, '先看他抬眼注意到画外的人'],
          [2.9, 4.79, 2, '把移动的方向说清楚'],
          [5.18, 7.84, 0, '回来读湿痕和笑容'],
        ],
      ],
      [
        '跟着被帮助的人',
        [
          [0, 2.35, 1, '开头只跟她躲雨'],
          [3.26, 5.4, 2, '交代伞移动的方向'],
          [5.74, 7.97, 1, '回到她放下手之后的脸'],
        ],
      ],
    ],
  )
})()
;(() => {
  'use strict'
  // Shared palette and vector tools. Each shot can be evaluated at any fractional time.
  let g, t, day, v
  const T = Math.PI * 2,
    I = '#1d3643',
    K = '#7c452e',
    L = '#fff4d8',
    S = '#ffc28c',
    P = '#ffe0aa',
    Q = '#2e736f',
    R = '#bf4c33'
  const cloth = ['#da7133', '#277a77', '#946394'],
    rim = ['#8d452d', '#1c4a52', '#5b3e63']
  const sat = (z) => Math.min(1, Math.max(0, z)),
    f = (a, b, x = t) => {
      let h = sat((x - a) / (b - a))
      return h * h * (3 - 2 * h)
    },
    wave = (a, b, c, d) => f(a, b) - f(c, d)
  function push(x = 0, y = 0, z = 1, a = 0) {
    g.save()
    g.translate(x, y)
    g.scale(z, z)
    g.rotate(a)
  }
  function pop() {
    g.restore()
  }
  function cam(z, x, y) {
    g.translate(
      Math.min(0, Math.max(960 - 960 * z, 480 - x * z)),
      Math.min(0, Math.max(540 - 540 * z, 270 - y * z)),
    )
    g.scale(z, z)
  }
  function G(x, y, a, b, ...s) {
    let d = g.createLinearGradient(x, y, a, b)
    s.forEach((c, i) => d.addColorStop(i / (s.length - 1), c))
    return d
  }
  function H(x, y, r, c) {
    let a = g.createRadialGradient(x, y, 0, x, y, r)
    a.addColorStop(0, c)
    a.addColorStop(1, c.slice(0, 7) + '00')
    return a
  }
  function fill(p, c, b, w = 1) {
    if (c) {
      g.fillStyle = c
      g.fill(p)
    }
    if (b) {
      g.strokeStyle = b
      g.lineWidth = w
      g.stroke(p)
    }
  }
  function e(x, y, a, h, c, b, w, r = 0) {
    let p = new Path2D()
    p.ellipse(x, y, a, h, r, 0, T)
    fill(p, c, b, w)
  }
  function r(x, y, a, h, c, s = 0, b, w) {
    let p = new Path2D()
    p.roundRect(x, y, a, h, s)
    fill(p, c, b, w)
  }
  function p(d, c, b, w) {
    fill(new Path2D(d), c, b, w)
  }
  function l(x, y, a, h, c, w) {
    p('M' + x + ' ' + y + 'L' + a + ' ' + h, null, c, w)
  }
  function word(x, y, s, n, c) {
    g.fillStyle = c
    g.font = 'bold ' + n + 'px "PingFang SC",sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(s, x, y)
  }
  function sprigs(x, y, z = 1) {
    push(x, y, z)
    e(12, 0, 76, 10, '#6b3d2540')
    for (let j = 0; j < 7; j++) {
      push(0, -47, 1, (j - 3) * 0.29)
      let a = 75 + (j % 3) * 35
      p('M0 0Q17 -41 0 -' + a, null, '#395d44', 4)
      e(1, -a - 13, 18, 38, ['#5e8759', '#315e4d', '#7ca36a'][j % 3], null, 0, 0.53)
      l(-5, -a + 4, 6, -a - 23, '#a3be84', 2)
      pop()
    }
    p(
      'M-29 -83H29Q15 -66 41 -38Q54 -1 20 0H-20Q-54 -1 -41 -38Q-15 -66 -29 -83',
      G(-46, -50, 46, -50, '#ef8e5f', '#bc4936', '#9e412e'),
      K,
      2,
    )
    r(-30, -87, 60, 12, '#e88051', 5)
    l(-27, -45, -23, -27, '#ffd7a777', 5)
    pop()
  }
  function clock(x, y, z = 1) {
    push(x, y, z)
    e(2, 6, 55, 55, '#65452c38')
    e(0, 0, 53, 53, L, I, 6)
    for (let i = 0; i < 12; i++) {
      l(0, -41, 0, -46, K, 3)
      g.rotate(T / 12)
    }
    l(0, 0, -24, -8, I, 5)
    l(0, 0, 17, -34, I, 4)
    g.rotate(0.7 + t * 0.105)
    l(0, 8, 0, -42, R, 2)
    e(0, 0, 5, 5, R)
    pop()
  }
  function windowpanes(x, y, w, h, mode = 0) {
    let sky =
      mode === 1
        ? ['#83b6c2', '#4b788c']
        : mode === 2
          ? ['#f7c572', '#dd765b']
          : mode === 3
            ? ['#25395a', '#6985a2']
            : ['#96ced3', '#f7e6b3']
    r(x - 9, y - 9, w + 18, h + 18, '#996446', 3)
    r(x, y, w, h, G(0, y, 0, y + h, ...sky))
    push()
    let mask = new Path2D()
    mask.rect(x, y, w, h)
    g.clip(mask)
    for (let j = 0; j < 14; j++) {
      let a = x + j * 78,
        b = y + h - 65 - 48 * Math.cos(j * 8)
      r(a, b, 77, h, '#38586650')
      for (let i = 0; i < 4; i++)
        r(a + 12 + (i % 2) * 34, b + 10 + (i >> 1) * 32, 14, 20, mode === 3 ? '#ffdc8d' : '#fff3bc77', 2)
    }
    if (mode === 1)
      for (let i = 0; i < 85; i++) {
        let a = x + ((((i * 134.19 - t * 114) % w) + w) % w),
          b = y + ((i * 76.57 + t * 726) % h)
        l(a, b, a + 5, b - 29, '#ebfdffc5', 2)
      }
    if (mode === 2) e(x + w * 0.8, y + h * 0.28, 36, 36, '#fff5b2')
    for (let j = 1; j < 4; j++) r(x + (w * j) / 4 - 5, y, 10, h, '#f7edd7')
    r(x, y + h * 0.48, w, 9, '#f7edd7')
    pop()
    r(x - 18, y + h, w + 36, 16, '#fff1d5', 3, K, 2)
  }
  function room(mode = 0) {
    r(0, 0, 960, 540, G(0, 0, 830, 420, '#ebcba0', '#fae7be', '#d2ad84'))
    r(0, 393, 960, 148, G(0, 390, 0, 540, '#c88c59', '#f2bc7e'))
    r(0, 374, 960, 19, '#a16643')
    for (let i = 0; i < 11; i++) l(i * 96, 396, i * 127 - 129, 540, '#8955394a', 2)
    windowpanes(22, 16, 522, 278, mode)
    p('M12 16H104Q94 120 51 192L78 330L0 332Z', '#417a72')
    p('M12 16Q14 191 64 191L50 204H10Z', '#2a5855')
    p('M559 28L960 241V414L558 205Z', '#8b60411c')
    if (day !== 23) {
      clock(817, 113, 0.97)
      sprigs(855, 357, 0.73)
    }
  }
  function tabletop(y = 355) {
    r(0, y, 960, 565 - y, G(0, y, 640, 565, '#efbb75', '#ffd292', '#da975d'), 1, '#87533a', 3)
    for (let i = 0; i < 64; i++) {
      let a = ((i * 193.7) % 1070) - 180,
        b = y + ((i * 117.31) % (540 - y))
      p('M' + a + ' ' + b + 'q32 4 146 0t98 0', null, i % 2 ? '#a8572820' : '#fff9bf44', 2)
    }
    r(0, 509, 960, 31, '#af663c')
    l(0, 510, 960, 510, '#ffe1a7', 5)
  }
  function flash(x, y, z = 1) {
    push(x, y, z)
    for (let a of [-0.5, 0, 0.5]) {
      push(0, 0, 1, a)
      l(12, 0, 32, 0, '#fff9c9', 8)
      pop()
    }
    pop()
  }
  function legs(x, y, z = 1, move = 0) {
    push(x, y, z)
    e(0, 352, 105, 12, '#57351535')
    for (let j of [-1, 1]) {
      let a = j * (36 + move * 54),
        b = 334 - (j * move > 0 ? Math.abs(move * 16) : 0)
      l(j * 32, 193, a, b, I, 54)
      l(j * 32, 205, a, b, '#315166', 45)
      r(a - 28, b - 6, 75, 24, '#9a452c', 9, K, 3)
      r(a - 29, b + 12, 78, 8, L, 4, K)
      for (let i = 0; i < 2; i++) l(a + 7 + i * 9, b - 3, a + 1 + i * 9, b + 3, L, 3)
    }
    pop()
  }
  function person(x, y, k = 0, gaze = 0, mood = 0, angle = 0, z = 1) {
    // eye level is y. Positive mood smiles, negative mood purses the lips.
    push(x, y, z)
    if (k === 0) e(-32, -62, 50, 51, I)
    p(
      'M-88 246L-76 126Q-72 90 -31 85H31Q74 90 79 128L88 246Z',
      G(-81, 148, 77, 218, cloth[k], cloth[k], rim[k]),
      rim[k],
      4,
    )
    p('M-38 86Q0 143 38 86L24 76H-24Z', L)
    r(-19, 46, 38, 54, '#dc875e', 12, K, 2)
    for (let j = 0; j < 3; j++) e(0, 139 + j * 35, 5, 5, '#ffda98', K, 2)
    if (k === 1) {
      p('M40 132H75V165Q53 183 40 165Z', '#368a84', rim[k], 2)
      l(39, 135, 74, 135, L, 3)
    }
    let studying = day === 23 && k === 0 ? 1 - f(2.65, 2.96) : 0
    push(0, 2 * Math.sin(2.3 * t + 0.6 * x) + studying * 15, 1, angle - studying * 0.18)
    let hair = k === 1 ? '#65382e' : I
    e(-gaze * 9, -6, 84, 88, hair)
    e(gaze * 9, 3, 74, 74, G(-25, -42, 27, 69, '#ffdaa7', '#f5ab78'), K, 2.5)
    e(-gaze * 62, 16, 14, 20, '#ef9a70', K, 2)
    if (k === 1) {
      p(
        'M-81 12Q-118 -55 -48 -78L-58 -97Q-28 -101 -13 -84Q27 -118 33 -92Q85 -85 85 -6L59 -28Q18 -34 8 -57Q-7 -31 -59 -29L-72 7Z',
        hair,
      )
      p('M-54 -52Q-40 -60 -27 -60', null, '#98563c', 6)
    } else {
      p('M-70 22Q-100 -49 -52 -75Q36 -124 80 -30L76 -8Q41 -24 23 -50Q-2 -17 -58 -14Z', hair)
      p('M-52 -45Q-37 -64 -9 -65', null, '#3c5361', 7)
      if (k === 2) {
        e(-49, -59, 18, 16, '#ec8368')
        e(-30, -61, 14, 13, '#fff5cf')
      }
    }
    let blink = (t * 1.1 + k * 0.67) % 3.85 > 3.71
    for (let j of [-1, 1]) {
      let a = j * 28 + gaze * 14
      e(a + j * 10, 25, 15, 6, '#ee8869bd')
      p(
        'M' + (a - 10) + ' -14q11 ' + (-6 - 5 * Math.abs(mood)) + ' 23 ' + j * (mood < 0 ? 6 : 0),
        null,
        hair,
        4.5,
      )
      if (!blink) {
        let pupil = 6 + studying * 6
        e(a, 6, 12, 16, '#fffae7')
        e(a + gaze * 5, pupil, 8.5, 13 - studying * 4, I)
        e(a + gaze * 5 + 2, pupil - 5, 3, 3, 'white')
      } else l(a - 8, 6, a + 8, 6, hair, 4)
      if (k === 2) e(a, 6, 23, 24, null, I, 3)
    }
    if (k === 2) l(-5 + gaze * 14, 4, 5 + gaze * 14, 4, I, 3)
    let cx = gaze * 14
    p('M' + cx + ' 12l4 9h-5', null, '#b86a49', 2)
    if (mood < -0.5) e(cx, 41, 8, 11, '#843a32')
    else p('M' + (cx - 13) + ' 40q13 ' + (2 + mood * 16) + ' 26 0', null, '#7e392a', 4.5)
    pop()
    pop()
  }
  function hand(x, y, a = 0, z = 1) {
    push(x, y, z, a)
    e(0, 0, 24, 23, S, K, 2.5)
    e(1, -9, 15, 12, '#ffcf95')
    for (let i = -1; i < 2; i++) l(i * 7 - 1, 10, i * 7 - 2, 16, '#bc6647', 1.7)
    pop()
  }
  function arm(x, y, hx, hy, k, side, z = 1) {
    let ax = x + side * 62 * z,
      ay = y + 122 * z,
      ex = (ax + hx) / 2 + side * 19 * z,
      ey = (ay + hy) / 2 + 31 * z
    let d = 'M' + ax + ' ' + ay + 'Q' + ex + ' ' + ey + ' ' + hx + ' ' + hy
    p(d, null, rim[k], 53 * z)
    p(d, null, cloth[k], 46 * z)
    let a = Math.atan2(hy - ey, hx - ex)
    push(hx, hy, z, a)
    r(-44, -23, 26, 46, rim[k], 6)
    l(-35, -20, -35, 20, '#fff2ce77', 3)
    pop()
    hand(hx, hy, a - 1.57, z)
  }
  function platter(x, y, z = 1, c = Q) {
    push(x, y, z)
    e(8, 9, 142, 51, '#6e3a273b')
    e(0, 4, 139, 50, '#bfa87c', K, 2.5)
    e(0, 0, 142, 51, '#fffae6', c, 4)
    e(0, 0, 121, 40, '#f3deba', c, 2.5)
    e(0, 0, 111, 33, '#fff0d6')
    pop()
  }
  function dish(x, y) {
    push(x, y)
    e(3, 10, 65, 16, '#68351d31')
    p('M-68 -49Q-56 3 -23 7H23Q56 3 68 -49Z', G(-63, 0, 62, 0, '#fff7dd', '#f9e9c5', '#b5a183'), K, 2)
    e(0, -47, 68, 17, '#fff3dc', Q, 3)
    e(0, -47, 56, 11, '#c2a67e')
    p('M-56 -27Q0 4 56 -27', null, Q, 4)
    pop()
  }
  function umbrella() {
    let reach = f(0.7, 1.92),
      pull = f(2.05, 2.75),
      offer = f(2.24, 4.71),
      receive = f(3.03, 4.65),
      leave = f(4.78, 5.65),
      lift = f(5.1, 6.52),
      open = f(6.08, 6.83)
    let x = 301 + 234 * offer + 105 * lift,
      y = 371 - 66 * pull - 61 * lift
    let ax = 182 + 147 * wave(2.24, 4.52, 4.93, 6.1),
      bx = 757 - 61 * wave(3.18, 4.54, 4.96, 6.28)
    if (v === 1 && t >= 1.42 && t < 5.25) cam(1.72, x, 288)
    if (v === 1 && t >= 5.25) cam(1.1, 598, 230)
    if (v === 2) cam(1.34, 597, 246)
    room(1)
    r(537, 0, 423, 431, '#385c64')
    windowpanes(559, 5, 385, 409, 1)
    r(548, 414, 412, 28, '#425c57')
    r(705, 0, 17, 425, '#4e584a')
    for (let i = 0; i < 45; i++) {
      let a = 562 + ((i * 83.3) % 375),
        b = 452 + ((i * 39) % 76)
      e(a, b, 15 + (i % 4) * 10, 3, '#fff6d070')
    }
    for (let a of [ax, bx]) legs(a, 156, 0.94)
    r(267, 399, 82, 18, K, 5)
    r(276, 410, 65, 91, Q, 12, K, 3)
    r(288, 420, 7, 66, '#70aba3', 4)
    person(ax, 155, 0, 0.82, 0.17 + leave * 0.7, offer * 0.09, 0.95)
    person(bx, 156, 1, -0.92, -0.7 + 0.5 * receive + lift, 0.11 - 0.17 * receive, 0.94)
    arm(ax, 155, ax - 61, 380, 0, -1, 0.95)
    arm(bx, 156, bx + 65, 382, 1, 1, 0.94)
    let handA = 216 + reach * 91 + 208 * offer - 248 * leave,
      holdY = 342 + 29 * reach - 66 * pull + 36 * leave
    arm(ax, 155, handA, holdY, 0, 1, 0.95)
    arm(bx, 156, 670 - 111 * receive + 81 * lift, 359 - 54 * receive - 61 * lift, 1, -1, 0.94)
    push(x, y)
    p('M-17 15q-2 28 19 21q13 -2 12 -27V-22', null, K, 13)
    p('M-17 15q-2 28 19 21q13 -2 12 -27V-22', null, '#e1ab53', 7)
    l(12, 2, 12, -221, I, 8)
    let width = 24 + 204 * open,
      height = 157 - 69 * open
    push(12, -205)
    for (let j = 0; j < 4; j++) {
      let a = -width + (j * width) / 2,
        b = a + width / 2
      p(
        'M0 0Q' +
          a * 0.95 +
          ' 12 ' +
          a +
          ' ' +
          height +
          'Q' +
          (a + b) / 2 +
          ' ' +
          (height - 29 * open) +
          ' ' +
          b +
          ' ' +
          height +
          'Q' +
          b * 0.9 +
          ' 17 0 0',
        j % 2 ? '#cb4837' : '#e95b42',
        '#883830',
        2,
      )
    }
    pop()
    pop()
    if (t < 5.2) hand(handA, holdY, 0, 0.92)
    if (t > 4.06) hand(670 - 111 * receive + 81 * lift, 359 - 54 * receive - 61 * lift, 0, 0.92)
    if (t > 6.8) flash(886, 98, 0.82)
  }
  function earbud(x, y, s = 1) {
    push(x, y, s)
    r(-8, -4, 15, 37, '#fffef2', 6, I, 2)
    e(0, -8, 15, 13, '#fffdf6', I, 2)
    e(5, -8, 6, 7, I)
    pop()
  }
  function headphones() {
    let reach = f(0.48, 1.95),
      slide = f(2.04, 3.83),
      back = f(3.95, 5.21),
      open = f(5.25, 5.87),
      pick = f(5.94, 7.34)
    let x = 458,
      y = 175,
      bx = 602 - 311 * slide,
      px = 624 - pick * 84,
      py = 395 - pick * 210
    if (v === 0 && t < 3.72) cam(1.86, 423, 182)
    if (v === 0 && t >= 3.72) cam(1.5, 542, 305)
    if (v === 1 && t < 1.65) cam(1.32, 523, 266)
    if (v === 1 && t >= 1.65 && t < 6.06) cam(2.08, 541, 401)
    if (v === 1 && t >= 6.06) cam(1.6, 495, 248)
    room()
    person(x, y, 0, -0.85 + 1.53 * reach - 0.34 * pick, -0.68 + 1.63 * pick, 0.08 - 0.19 * reach + 0.12 * pick)
    tabletop(349)
    arm(x, y, 349 - 115 * slide, 389, 0, -1)
    e(605, 455, 89, 15, '#502d1e45')
    r(543, 393, 130, 56, '#f9fcf3', 23, I, 3)
    r(544, 376 - open * 44, 128, 36 + open * 18, L, 19, I, 3)
    if (open > 0.2) {
      r(557, 382 - open * 44, 101, 35, '#b3c8bf', 16)
      e(606, 394, 53, 15, '#9daaa7')
      earbud(584, 393, 0.85)
      if (pick <= 0.04) earbud(px, py)
    }
    e(610, 432, 4, 4, Q)
    push(bx, 416, 1, -0.07)
    r(-133, -68, 272, 149, '#7c3e31', 9)
    r(-126, -69, 259, 140, '#ffe7bd', 8)
    r(-133, -80, 271, 137, '#ca493b', 7, K, 3)
    r(-111, -79, 10, 136, '#a0352f')
    e(-2, -19, 37, 37, '#ffb862')
    p('M-49 22L-13 -15L8 6L22 -14L58 22Z', Q)
    pop()
    let handx = 539 + reach * 123 - slide * 309 + back * 293 - pick * 87,
      handy = 304 + 95 * reach - open * 30 - pick * 180
    arm(x, y, handx, handy, 0, 1)
    if (pick > 0.04) earbud(px, py)
    if (t > 7.27) flash(559, 132, 0.9)
  }
  function evening() {
    let a = f(1.25, 2.44),
      b = f(2.98, 4.18),
      leave = f(4.77, 6.29),
      chair = f(6.36, 7.33)
    if (v === 2) cam(1.48, 585, 335)
    room(v === 0 ? 2 : 3)
    let x = 198 + 135 * f(0.7, 2.2) + 106 * wave(2.55, 3.03, 3.29, 3.94) + 795 * leave,
      y = 156
    let u = 704 - 101 * chair,
      h = 234 - 14 * chair
    r(u - 106, h, 212, 308, '#844735', 23, K, 3)
    r(u - 95, h + 11, 190, 303, '#b96e43', 18)
    for (let i = -2; i < 3; i++) r(u - 9 + i * 31, h + 62, 18, 161, '#784430', 8)
    l(u - 87, h + 41, u + 88, h + 41, '#e8a760', 6)
    person(x, y, 1, 0.7, -0.06, 0.1)
    tabletop(365)
    r(39, 386, 872, 103, '#bd785e', 8)
    for (let j = 0; j < 12; j++) l(45 + j * 73, 386, 44 + j * 73, 489, '#fff4d649', 6)
    let bx = 366 + 795 * leave,
      by = 448 - 94 * leave
    let xx = 536 - 170 * a + 795 * leave,
      yy = 448 - 26 * a - 53 * Math.sin(a * 3.14) - 94 * leave
    let xxx = 677 - 311 * b + 795 * leave,
      yyy = 448 - 51 * b - 64 * Math.sin(b * 3.14) - 94 * leave
    arm(x, y, 301 + 795 * leave, 435 - 94 * leave, 1, -1)
    let lift = f(0.5, 1.3),
      reach = f(2.42, 3.13)
    arm(
      x,
      y,
      325 + (xx + 45 - 325) * lift * (1 - reach) + (xxx + 46 - 325) * reach,
      334 + (yy - 26 - 334) * lift * (1 - reach) + (yyy - 26 - 334) * reach,
      1,
      1,
    )
    dish(bx, by)
    dish(xx, yy)
    dish(xxx, yyy)
    if (t > 6.3 && t < 7.86) {
      let q = wave(6.3, 6.7, 7.19, 7.86)
      let f1 = 1016 - q * (1016 - u - 86)
      l(989, 237, f1, 254, rim[1], 46)
      l(989, 237, f1, 254, cloth[1], 40)
      hand(f1, 255)
    }
    if (v === 0) {
      r(0, 0, 960, 540, '#ffaf4022')
      r(0, 0, 960, 540, H(426, 228, 523, '#fffcd64c'))
    }
    if (v === 1) {
      r(0, 0, 960, 540, '#12294b85')
      p('M552 -12L838 -12L868 505H334Z', G(685, 0, 685, 504, '#ffe9a078', '#ffd79429'))
      r(0, 0, 960, 540, H(651, 329, 219, '#ffe5aa5e'))
    }
    if (v === 2) r(0, 0, 960, 540, G(160, 0, 860, 0, '#222f4670', '#fff1af3e'))
  }
  function waiting() {
    let look = f(2.65, 2.96),
      turn = f(3.17, 3.59),
      rise = f(3.89, 4.46),
      walk = f(4.14, 5.49),
      unlock = f(5.39, 5.81),
      open = f(6.54, 7.28)
    let x = 309 + 256 * walk,
      y = 247 - 104 * rise + 5 * Math.sin(20 * t) * Math.sin(Math.PI * walk)
    room(3)
    r(620, 13, 311, 456, '#643f33', 4)
    r(639, 29, 277, 438, '#ffeabe')
    r(640, 390, 278, 78, '#e9b877')
    if (open > 0.03) {
      legs(750, 137, 0.92)
      person(750, 137, 1, -0.9, 0.95, -0.14, 0.92)
      arm(750, 137, 673, 252 - open * 79, 1, -1, 0.9)
    }
    let left = 638 + 275 * open * 0.95
    push(left, 29)
    g.scale(1 - 0.95 * open, 1)
    r(0, 0, 277, 438, '#2f6a66', 3, '#1f4848', 6)
    for (let yy of [23, 245]) r(19, yy, 237, 162, '#387977', 2, '#1c514f', 6)
    e(137, 104, 7, 7, '#ffd79b', K, 3)
    r(16, 180, 35, 76, '#e6b458', 9, K, 2)
    r(26, 190 + unlock * 10, 81, 17, '#ffe7a4', 6, K, 2)
    pop()
    r(201, 263, 144, 185, '#a95835', 16, K, 4)
    r(150, 392, 238, 52, '#884833', 13)
    legs(x, y, 0.89, 0.57 * Math.sin(walk * T * 1.5) * Math.sin(walk * Math.PI))
    person(x, y, 0, -0.4 + look * 0.5 + turn * 0.86, -0.16 - 0.5 * look + open * 1.53, -0.13 + 0.31 * turn, 0.9)
    arm(x, y, x - 57, y + 182, 0, -1, 0.87)
    arm(x, y, x + 61 + walk * (62 - 49 * open), y + 159 - 76 * walk + 8 * unlock + 91 * open, 0, 1, 0.87)
    if (open > 0.16) r(544, 0, 416, 529, H(675, 295, 242, '#fff5d857'))
    r(0, 395, 362, 51, '#ae613e', 4, K, 4)
    r(0, 390, 367, 19, '#f6bd79', 4, K, 3)
    r(267, 445, 32, 96, K)
    sprigs(72, 390, 0.61)
    r(132, 371, 143, 16, R, 3)
    r(151, 349, 97, 20, L, 3, K, 2)
    clock(125, 71, 0.67)
    if (look > 0.77 && turn < 0.4) flash(409, 218, 0.73)
  }
  function bakery(outdoor = false) {
    r(0, 0, 960, 540, G(0, 0, 960, 365, '#fbdfae', '#fff1c6', '#ebbc83'))
    if (outdoor) {
      r(0, 0, 960, 415, G(0, 0, 0, 411, '#91c8ce', '#ffe6a2'))
      e(730, 107, 59, 59, '#fff6c9')
      r(0, 0, 960, 410, H(730, 98, 282, '#fff4b964'))
      for (let i = 0; i < 11; i++) {
        let x = i * 103 - 25,
          y = 225 + 47 * Math.sin(i * 4)
        r(x, y, 90, 220, ['#e88e63', '#86aba0', '#dbb674'][i % 3])
        p('M' + (x - 6) + ' ' + y + 'l51 -40l51 40Z', '#9c5941')
        for (let j = 0; j < 2; j++) r(x + 16 + j * 39, y + 24, 20, 40, L, 5)
      }
      for (let i = 0; i < 19; i++) {
        let x = i * 61 - 55,
          y = 288 + 40 * Math.sin(i * 4)
        e(x, y, 67, 79, i % 2 ? '#598661' : '#749a63')
      }
      for (let j = 0; j < 16; j++) r(j * 68, 289, 10, 80, '#3b6870')
      r(0, 279, 960, 15, '#315d5e')
      for (let j = 0; j < 12; j++)
        e(
          j * 47 - 39,
          36 * Math.sin(j) + 24,
          43,
          24,
          j % 3 ? '#3c7968' : '#639451',
          null,
          0,
          -0.36 + 0.1 * Math.sin(t + j),
        )
      return
    }
    windowpanes(586, 15, 348, 309)
    r(0, 26, 368, 273, '#925737', 3)
    for (let j = 0; j < 2; j++) {
      r(0, 37 + j * 134, 347, 116, '#673b2d', 4)
      for (let i = 0; i < 5; i++) {
        push(25 + i * 62, 100 + j * 133, 1, 0.38)
        e(0, 0, 22, 55, G(-24, 0, 24, 0, '#eb9843', '#f4b851', '#ba5e27'), K, 2)
        for (let z = -1; z < 2; z++) l(-9, z * 21 + 4, 9, z * 21 - 5, '#ffe4a0', 5)
        pop()
      }
      r(0, 149 + j * 134, 378, 18, '#d98546', 4, K, 3)
    }
    r(369, 24, 210, 183, '#a95536', 9, K, 3)
    r(378, 34, 192, 163, '#164c4d', 8, '#ffde94', 4)
    word(474, 76, '早 安', 31, L)
    word(474, 126, '面包店', 35, '#ffce77')
    for (let i = 0; i < 5; i++) e(433 + i * 20, 167, 3, 3, '#ffdda4')
    for (let i = 0; i < 8; i++) {
      r(579 + i * 49, 0, 49, 57, i % 2 ? '#eda75a' : L, 18)
    }
    sprigs(879, 345, 0.7)
    let a = day === 26 || day === 30 ? wave(1.75, 2.2, 2.93, 3.42) : 0
    push(888, 57, 1, a * Math.sin(15 * t) * 0.35)
    l(0, 0, 0, 32, K, 3)
    p('M-19 33Q-16 1 0 5Q16 1 19 33L26 43H-26Z', '#ffb638', K, 3)
    e(0, 47, 6, 6, '#985130')
    pop()
    if (a > 0.4) flash(846, 96, -0.64)
  }
  function heart(x, y, gap = 0, z = 1) {
    // The two halves always come from the same loaf. Expose the cut crumb as they separate.
    for (let s of [-1, 1]) {
      push(x + s * gap, y, z, s * (gap > 0 ? Math.min(0.11, gap / 900) : 0))
      g.scale(-s, 1)
      e(-34, 58, 68, 16, '#69301738')
      let shape = 'M0 -47 C-43 -110 -125 -51 -87 7 Q-71 36 0 76Z'
      push(0, 8)
      p(shape, '#993f18', '#733515', 3)
      pop()
      p(shape, G(0, -76, 0, 78, '#ffa942', '#df6f28', '#b73e23'), '#883d1d', 3)
      p('M-1 -39C-36 -99 -110 -50 -78 4Q-62 29 -1 64Z', G(-20, -69, -24, 50, '#ffe2a0', '#ffb847', '#d96f26'))
      p('M-75 -26Q-70 -57 -38 -50', null, '#ffecb2', 7)
      for (let j = 0; j < 9; j++) {
        e(-17 - ((j * 31) % 46), -39 + j * 8, 6, 2.5, '#fff1c1', '#c7792d', 0.8, j * 0.7)
      }
      if (gap > 4) {
        p('M0 -47L7 -36L6 68L0 76Z', '#ffe1a0', K, 1.5)
        for (let j = 0; j < 6; j++) e(3, -29 + j * 16, 1.5, 2.5, '#ca8447')
      }
      pop()
    }
  }
  function mug(x, y, z, c) {
    push(x, y, z)
    e(1, 4, 47, 12, '#58342035')
    e(39, -32, 18, 18, null, c, 10)
    r(-39, -60, 78, 60, c, 13, K, 2)
    e(0, -57, 39, 10, L, K, 3)
    e(0, -55, 32, 7, '#83442a')
    for (let j = 0; j < 2; j++)
      p('M' + (-12 + j * 21) + ' -75q-5 -13 ' + Math.sin(j + t * 3) * 10 + ' -29', null, '#fff7de9a', 4)
    pop()
  }
  function breadStory() {
    let x = 480,
      y = 392,
      gap = 0,
      z = 0.84
    let a = 245,
      b = 715,
      ay = 153,
      by = 155,
      ma = 0.3,
      mb = 0.2,
      la = 0.91,
      lb = -0.91
    let left = 328,
      right = 633,
      ly = 415,
      ry = 418
    let two = false,
      plates = 152,
      px = 480,
      py = 435,
      pa = 1,
      pb = 1,
      grin = 0,
      outer = 0,
      outerL = 0
    let close = (sc = 2.04) => cam(sc, 480, 398)
    let face = (s = 0) => cam(2.1, s ? b : a, 153)
    let eyes = () => cam(1.37, 480, 197)
    if (day === 24) {
      let reach = f(0.86, 2.83),
        take = f(3.1, 4.15),
        think = f(4.17, 5.43),
        back = f(5.3, 6.1),
        share = f(6.12, 6.87),
        end = f(6.85, 7.62)
      if (v === 0) {
        x -= 192 * share + 66 * take
        y -= 112 * take
        left = 325 + 78 * reach - 214 * share - 64 * take
        right = 644 - 78 * reach + 95 * think
        ly -= 118 * take
        ma += 0.68 * share
        mb -= 1.05 * share
      } else {
        x -= 68 * (take - back)
        gap = 141 * share
        y -= 85 * take - 88 * end
        left = 323 + 84 * reach - 68 * (take - back) - gap
        right = 637 - 77 * reach + 49 * think - 44 * back + gap
        ly = y + 18
        ry = y + 28 + 57 * (think - back)
        grin = share
        mb -= 0.94 * (take - back)
      }
      if (v === 1 && t > 2.2 && t < 4.17) close(1.82)
      if (v === 1 && t >= 4.17 && t < 5.25) face(1)
      if (v === 2) close(1.75)
    } else if (day === 25) {
      let reach = f(0.48, 2.8),
        stall = f(2.86, 3.69),
        retreat = f(4.63, 5.44),
        returning = f(5.6, 6.96)
      x -= 84 * (stall - returning)
      left = 323 + 94 * reach - 84 * stall + 84 * returning
      right = 659 - 98 * reach + 122 * retreat
      ry = 415 - 16 * reach - 64 * retreat
      ma = 0.38 - 0.98 * stall + 1.4 * returning
      mb = 0.32 - 0.94 * stall + 1.35 * returning
      if (v === 0 && t < 5.52) cam(1.88, 264, 305)
      if (v === 1 && t >= 2.54 && t < 4.06) close(1.81)
      if (v === 1 && t >= 4.06 && t < 5.12) eyes()
      if (v === 2) close(1.63)
    } else if (day === 26) {
      let step = f(2.04, 4.27),
        reach = f(4.65, 6.24),
        hes = f(6.25, 6.81)
      b += 426 * (1 - step)
      by += 8 * Math.sin(14 * t) * Math.sin(Math.PI * step)
      left = 317 + 92 * reach
      right = b - 64 - 90 * reach
      ma = 0.47 - 1.2 * hes
      mb = 0.51 - 1.22 * hes
      la = 0.38 + 0.61 * step
      if (v === 0 && t < 2.25) face()
      if (v === 1) {
        if (t < 2.23) close(1.32)
        else if (t < 4.6) cam(1.32, 640, 197)
        else if (t < 6.43) close(1.67)
        else eyes()
      }
    } else if (day === 27) {
      let fast = v === 0,
        take = f(1.25, 2.57),
        slide = f(3.12, 4.35),
        notice = f(4.3, 4.87)
      let split = fast ? f(2.82, 3.6) : f(5.41, 6.33),
        drop = fast ? f(3.91, 5.18) : f(6.39, 7.29),
        ret = f(6.98, 7.86)
      x -= fast ? 0 : 68 * (take - notice)
      y -= 111 * (take - drop)
      gap = 140 * split
      let touch = f(0.36, 1.4)
      left = 322 + 84 * touch + (x - 480) - gap - 41 * ret
      ly = y + 13
      let grasp = fast ? touch : f(4.39, 5.26)
      right = 684 - 117 * grasp + gap + 38 * ret
      ry = (405 - 33 * slide) * (1 - grasp) + (y + 12) * grasp
      two = true
      pb = fast ? 1 : slide
      plates = 177
      outer = 1
      ma = 0.54 - (fast ? 0.15 : 1.2) * (take - notice) + 0.45 * drop
      mb = 0.22 - 0.9 * take + 1.6 * split
      if (v === 1) {
        if (t < 1.53) close(1.64)
        else if (t >= 3.3 && t < 4.55) cam(2.05, 680, 386)
        else if (t >= 4.55 && t < 5.44) face()
        else if (t >= 5.44 && t < 6.48) close(1.65)
      }
      if (v === 2 && t < 5.45) face(1)
      if (v === 2 && t >= 5.45) close(1.47)
    } else if (day === 28) {
      let pushIn = f(2.56, 4.94),
        look = f(5.38, 6.16),
        smile = f(6.06, 6.64),
        lift = f(6.77, 7.71)
      two = true
      plates = 222 - 97 * pushIn
      gap = 185 * (1 - pushIn)
      x = 480
      y = 405 - 31 * pushIn - 15 * lift
      left = 223 + 182 * pushIn
      right = 960 - left
      ly = ry = y + 15
      ay += 10 * pushIn - 16 * look
      by += 13 * pushIn - 17 * look
      ma = 0.05 + 0.93 * smile
      mb = 0.02 + 0.98 * smile
      la = 0.38 + 0.6 * look
      lb = -0.39 - 0.6 * look
      if (v === 0) close(1.4 + 0.38 * pushIn)
      if (v === 1 && t < 1.67) cam(1.76, 316, 370)
      if (v === 1 && t >= 3.45 && t < 6) close(2.06)
      if (v === 1 && t >= 6) cam(1.31, 480, 237)
      if (v === 2) face(t < 2.26 || (t >= 4.9 && t < 6.67) ? 0 : 1)
    } else if (day === 29) {
      let one = f(0.2, 1.64),
        both = f(1.87, 2.92),
        touch = f(3.31, 4.4),
        split = f(4.81, 5.66),
        land = f(6.03, 7.1)
      two = true
      pa = one
      pb = both
      plates = 187
      gap = 149 * split
      y = 388 - 86 * touch + 100 * land
      left = 312 + 89 * touch - gap
      right = 960 - left
      ly = ry = y + 20
      outerL = outer = 1
      grin = land
      if (v === 0 && t < 4.84) {
        if (t < 2.4) face()
        else face(1)
      }
      if (v === 1 && t < 3.51) close(1.37)
      if (v === 1 && t >= 4.45 && t < 5.95) close(1.6)
      if (v === 2) cam(1.13, 483, 307)
    } else {
      let enter = f(1.46, 2.78),
        reach = f(2.43, 3.35),
        cut = f(4.4, 5.15),
        land = f(5.32, 6.19),
        join = f(6.3, 7.28)
      b += 368 * (1 - enter)
      right = b - 70 - 83 * reach
      left = 316 + 89 * reach
      two = true
      plates = 194 - 69 * join
      pb = enter
      gap = 154 * (cut - join)
      y = 396 - 93 * wave(3.55, 4.3, 5.32, 6.19) - 32 * join
      ly = ry = y + 22
      left -= gap
      right += gap
      grin = land
      ma = 0.26 - 0.92 * (reach - cut)
      mb = 0.22 - 0.94 * (reach - cut)
      if (v === 0) {
        if (t < 1.82) face()
        else if (t < 2.92) face(1)
        else if (t < 4) eyes()
        else if (t < 5.9) close(1.68)
        else if (t > 6.2) eyes()
      }
      if (v === 1) {
        if (t < 1.65) close(2.08)
        else if (t >= 2.77 && t < 3.6) close(1.83)
        else if (t >= 3.6 && t < 4.37) eyes()
        else if (t >= 4.37 && t < 5.42) close(1.82)
        else if (t >= 6.48) close(1.99)
      }
    }
    bakery(day === 28)
    person(a, ay, 0, la, ma + grin * 0.6, 0.07 - 0.13 * grin)
    person(b, by, 1, lb, mb + grin * 0.65, -0.11 + 0.15 * grin)
    tabletop(348)
    if (day === 28) {
      r(0, 362, 960, 144, '#d4805d')
      for (let j = 0; j < 17; j++) l(j * 61, 362, j * 61, 505, '#ffebc942', 15)
      for (let j = 0; j < 3; j++) l(0, 386 + j * 45, 960, 386 + j * 45, '#ffe6b755', 14)
      mug(87, 433, 0.84, Q)
      mug(874, 414, 0.81, R)
    } else {
      r(109, 368, 742, 126, '#b68357', 14, K, 2)
      r(123, 375, 714, 111, '#fce5b8', 10, '#fff7de', 4)
      for (let j = 0; j < 28; j++) e(148 + j * 24, 386, 3, 2, '#be815c')
      if (day === 26) {
        platter(222, 427, 0.73)
        platter(731, 427, 0.73)
      }
    }
    let lx = 480 - plates - (1 - pa) * 412,
      rx = 480 + plates + (1 - pb) * 419
    if (two) {
      platter(lx, py, 0.96)
      platter(rx, py, 0.96, R)
    } else platter(px, py, 1.09)
    if (outerL) arm(a, ay, Math.max(66, lx - 115), 430, 0, -1)
    else if (day !== 28) arm(a, ay, 164, 361, 0, -1)
    if (outer) arm(b, by, Math.min(895, rx + 112), 432, 1, 1)
    else if (day !== 28) arm(b, by, b + 91, 363, 1, 1)
    arm(a, ay, left, ly, 0, 1)
    arm(b, by, right, ry, 1, -1)
    heart(x, y, gap, z)
    if (day === 25 && t > 3.31 && t < 4.87) {
      flash(a + 94, ay - 17, 0.77)
      flash(b - 94, by - 17, -0.77)
    }
    if (day === 27 && t > 4.41 && t < 5.19 && v !== 0) flash(a + 94, ay - 12, 0.71)
    if (day === 28 && t > 6.39) {
      flash(a - 84, ay - 27, -0.69)
      flash(b + 82, by - 27, 0.69)
    }
  }
  function mount(n, spec) {
    register(n, {
      ...spec,
      draw(ctx, time, ver) {
        g = ctx
        t = time
        v = ver
        day = n
        g.save()
        g.lineJoin = g.lineCap = 'round'
        g.fillStyle = '#f4e6cc'
        g.fillRect(0, 0, 960, 540)
        if (n === 20) umbrella()
        else if (n === 21) headphones()
        else if (n === 22) evening()
        else if (n === 23) waiting()
        else breadStory()
        g.restore()
      },
    })
  }
  mount(20, {
    scene: '下雨借把伞',
    ask: '哪一下让你确定伞借出去了？',
    names: ['一镜到底', '切到手上', '跟接伞人'],
    lens: [
      '两人都在，伞从谁手里到了谁手里？',
      '靠近看，两只手什么时候碰在一起？',
      '等接伞的人接稳了再看他的脸。',
    ],
    term: '主镜头与补充镜头',
    why: '主镜头覆盖完整行动。补充镜头也可拍反打、听者反应或细节。',
    try: '先保住交接全程，再只加一镜听者反应。',
    beats: [
      [0.6, '等雨停', '绿衣人在门边等。伞在谁那一侧？'],
      [2.79, '拿起伞', '橙色袖子抬起了弯伞柄。'],
      [4.64, '交到手里', '等另一只手碰到伞柄。'],
      [7.2, '撑开伞', '这时是谁举着伞？'],
    ],
    quiz: [
      [
        0,
        0.68,
        '现场还没有一条完整交接，目标是保住这场戏。只剩十分钟，先保住哪一条？',
        ['两只手同时握住伞柄的特写', '两个人递伞和接伞的完整动作', '接伞人发现对方松手时的表情'],
        1,
        '先保一条能独立讲清交接的主镜头。已有完整条时，另一机位、反打或听者反应都可以补上。',
      ],
      [
        1,
        4.62,
        '切走以后不再回到手上。想让交接看得清，等到哪一下再切？',
        ['递出的人刚把伞伸到半途', '接伞的人还在抬手靠近时', '两手交叠后原持有人松手'],
        2,
        '两手交叠提供剪辑接点，原持有人松手才更能说明归属改变。尽量留足动作余量。',
      ],
      [
        2,
        7.3,
        '片尾想让人觉得他松了口气，留什么？',
        ['对方放开伞后转身离开', '他把伞柄从右手换到左手', '他接到伞以后松肩微笑'],
        2,
        '松肩和笑是放松的可见线索。也可以录下呼气，另试用声音替代表情。笑有其他解释。',
      ],
    ],
    goals: [
      [
        '看清伞是怎么递过去的',
        [
          [0, 1.3, 0, '交代两人隔多远'],
          [2, 4.9, 1, '抓住伞柄交手的一刻'],
          [5.5, 7.9, 2, '看对方接稳撑开'],
        ],
      ],
      [
        '只看两人怎样互相照应',
        [
          [0, 4.6, 0, '机位不动，看谁先靠近'],
          [5.1, 7.9, 0, '让递伞的人也留到结尾'],
        ],
      ],
    ],
  })
  mount(21, {
    scene: '耳机藏哪儿了',
    ask: '你在哪一下找到了它？',
    names: ['跟着脸走', '跟着手找', '整桌不切'],
    lens: ['看表情能猜她在翻什么吗？', '跟着红书移动，看哪儿冒出白色。', '在同一张桌上核对书和盒子的位置。'],
    term: '拉片',
    why: '逐镜记时长、景别和新信息，找出每一刀的用意。',
    try: '给自己的短片做张拉片表。把一刀换个接法。',
    beats: [
      [1.55, '伸向红书', '她的手伸向书的哪一侧？'],
      [3.67, '移开书', '书让出的位置露出了盒子。'],
      [5.93, '打开小盒', '看到白色耳塞，猜测才坐实。'],
      [7.46, '戴上耳机', '手把耳机送到耳边。'],
    ],
    quiz: [
      [
        0,
        1.8,
        '只看着急的脸，很难确认什么？',
        ['他搜寻时眉头有没有皱起', '盒子原先被哪个物件遮住', '他有没有把视线转向桌面'],
        1,
        '眼神告诉你他在找，画外的遮挡关系还需要另一镜。把你的猜测和下一镜分栏写。',
      ],
      [
        1,
        3.63,
        '这时，哪件事已经能确认？',
        ['书被挪开后白盒露了出来', '白盒一定是他想找的东西', '他从一开始就知道藏在哪'],
        0,
        '露出来是可复查的画面变化。等他伸手或回应，再判断是不是寻找目标。',
      ],
      [
        2,
        5.95,
        '想把这个顺序搬去拍找车票，哪种最像？',
        ['先拍时钟再切乘客翻找提包', '先给车票再切乘客伸手寻找', '移开水杯后才露出车票一角'],
        2,
        '可迁移的是从遮挡到揭示的因果。先给票会把发现顺序交给观众。',
      ],
    ],
    goals: [
      [
        '观众跟着手找到耳机',
        [
          [0, 1.7, 2, '先认清书的位置'],
          [2, 6, 1, '书移开，再打开盒子'],
          [6.3, 7.9, 0, '回到她戴上耳机'],
        ],
      ],
      [
        '先看她发愁，答案晚一点给',
        [
          [0, 3.65, 0, '先让脸占住画面'],
          [4.1, 5.9, 1, '等白盒打开才确认'],
          [6.3, 7.95, 2, '把人和桌子放在一起收尾'],
        ],
      ],
    ],
  })
  mount(22, {
    scene: '饭后收碗',
    ask: '人走后，你还会看向哪里？',
    names: ['暖色满屋', '一束侧光', '贴近空椅'],
    lens: [
      '夕阳照满屋子，哪儿还有饭桌的余温？',
      '夜里人走开，亮光留在了什么地方？',
      '靠近椅背，看它怎样回到桌边。',
    ],
    term: '明暗与色调',
    why: '昼夜、亮度和冷暖一起变了。单看两版，不能只归因于颜色。',
    try: '固定机位和灯位，只调亮度。去色看椅背还醒目吗？',
    beats: [
      [0.45, '三只空碗', '看看人和空椅哪边亮。'],
      [2.47, '叠起两只', '一只碗还留在椅子前面。'],
      [4.31, '摞齐了', '最后一只也被收走。'],
      [7.85, '椅子归位', '桌子空了，光却没跟着走。'],
    ],
    quiz: [
      [
        0,
        2.48,
        '沿用刚才的暖色室内光。想拍出刚散席的暖意，保留哪处？',
        ['窗边改成青蓝，压暗餐桌边缘', '只留院子亮光，屋内只见剪影', '餐桌与窗边彼此呼应的暖色光'],
        2,
        '暖光可以提示余温，仍需结合杯盘和先前活动。三版还改了明暗，无法单独证明冷暖的作用。',
      ],
      [
        1,
        6.26,
        '想让视线回到那个人刚坐过的位置。想让观众想到谁刚离席，试着单独提亮哪里？',
        ['屋里正中还未收走的碗', '刚被人拉开的空椅靠背', '窗外街道上滑过的灯光'],
        1,
        '亮起空椅把目光引回缺席的位置。碗也能暗示有人待过，但不够指向特定座位。',
      ],
      [
        2,
        7.26,
        '怎么检查椅背是否靠明暗就能看清？',
        ['换一盏色温更低的灯拍', '给背景增加一层蓝色光', '同一帧去色再检查轮廓'],
        2,
        '去色可以检查灰度下轮廓是否分开。更换光源可能同时改变亮度和颜色。',
      ],
    ],
    goals: [
      [
        '像一桌人刚热闹完',
        [
          [0, 3.45, 0, '保留整张暖色饭桌'],
          [4, 7.93, 0, '人走后仍有夕阳'],
        ],
      ],
      [
        '让观众多看那把空椅',
        [
          [0, 3.4, 1, '亮处先落在空位'],
          [4.4, 6.1, 1, '人带碗离开，光留下'],
          [6.32, 7.92, 2, '只看椅子被推进去'],
        ],
      ],
    ],
  })
  mount(23, {
    scene: '等门外的人',
    ask: '你听到哪一步时开始等门开？',
    names: ['声画同时', '脚步先到', '人先抬头'],
    lens: [
      '第一步和抬眼几乎同时。听完再慢放。',
      '她还低着头，门外已经有动静。',
      '先见她抬眼，隔一会儿才听到第一步。',
    ],
    term: '画外声',
    why: '看不见发声的人，也能听见他靠近。先后顺序会改变期待。',
    try: '背对门等朋友走近，闭眼记住你听清的那一步。',
    beats: [
      [1.27, '人还坐着', '耳朵比眼睛先知道了什么？'],
      [3.68, '转向门口', '脚步停了，她才转过去。'],
      [5.72, '摸到把手', '门还没开，留心锁响。'],
      [7.48, '门后有人', '现在才让眼睛确认是谁。'],
    ],
    quiz: [
      [
        0,
        2.99,
        '想让她像一听到动静就反应，第一步配在哪儿？',
        ['配在头转向门后才开始响', '配在眼睛刚刚抬起的附近', '配在抬眼前约两秒的位置'],
        1,
        '声音和反应靠近，容易读成即时回应。再试早几帧找触发感。动作只能说明何时看见反应。',
      ],
      [
        1,
        1.3,
        '想让观众先察觉有人，哪种声画关系更合适？',
        ['抬眼和第一步几乎同时', '脚步先响，她仍低头做事', '她先抬头，随后响起脚步'],
        1,
        '让声音领先可见反应，观众有时间先产生预期。别断言她当时一定还没听见。',
      ],
      [
        2,
        3.1,
        '先让观众疑惑她为什么抬眼，脚步该放在哪儿？',
        ['脚步先到，再让她抬眼', '先留她抬眼，再让脚步响', '抬眼同时就让脚步响起'],
        1,
        '先给反应，把可能的原因暂时留在画外。脚步响起后可以再解释抬眼，仍可能另有原因。',
      ],
    ],
    goals: [
      [
        '让我先听见，再等她发现',
        [
          [0, 2.45, 1, '脚步先走近，画面留在屋里'],
          [2.5, 4.35, 1, '收声后才抬眼'],
          [5.5, 7.9, 0, '等来人露面'],
        ],
      ],
      [
        '先让她抬眼，再听到脚步',
        [
          [0, 3.36, 2, '她先注意到门口'],
          [3.38, 5.4, 2, '稍后才听见脚步'],
          [5.6, 7.9, 1, '锁响后打开门'],
        ],
      ],
    ],
  })
  mount(24, {
    scene: '最后一只心形包',
    ask: '你猜最后谁能吃到？',
    names: ['独自拿走', '掰开分享', '只拍柜台'],
    lens: [
      '她把整只拿走，另一人的表情也留住了。',
      '先看右边人愣住，再看两人分开面包。',
      '只留手和面包，能看出各拿多少吗？',
    ],
    term: '选题与选择',
    why: '两个人都想要同一样东西，小事就有了两种结局。',
    try: '拿一个橘子，演一遍自己带走，再演一遍分给人。',
    beats: [
      [0.27, '一只面包', '两个人中间只有一个完整的心形。'],
      [2.88, '同时伸手', '两只手各碰到面包的一边。'],
      [4.81, '有人愣住', '空手的人刚刚看到了什么？'],
      [7.48, '各有一半', '面包的形状变了，两张脸也变了。'],
    ],
    quiz: [
      [
        0,
        7.23,
        '为什么还要留着没拿到面包的人？',
        ['让人确认这只面包原来摆放的位置', '让人辨认店员先把面包交给了谁', '让人看到独拿对另一个人的影响'],
        2,
        '先建立另一人也想要，再留反应，独拿的代价才更具体。位置和归属用交接镜头更直接。',
      ],
      [
        1,
        2.86,
        '在没有对白的三个方案里，选最能交代共同需求的一镜。要让两种结尾都说得通，开头要有哪一镜？',
        ['一人拿面包另一人转身去排队', '两只手同时伸向同一只面包', '一人伸手取走对方放下的盘子'],
        1,
        '共同需要让独拿和分享都有依据。也可以用两人同时点单的对白来交代。',
      ],
      [
        2,
        7.33,
        '不露脸，怎样让人看出在分享？',
        ['两个空盘被一起推向柜台中间', '切开之后两半一起装进一个袋', '同一只面包掰开后每人拿一半'],
        2,
        '保留从一只到两份、分别被带走的过程。两个盘子只能预告分享的可能。',
      ],
    ],
    goals: [
      [
        '想让人心疼没拿到的那位',
        [
          [0, 2, 0, '同时看到两个人'],
          [3.35, 5.2, 0, '看面包偏到一边'],
          [6.5, 7.93, 0, '保留对方失落的脸'],
        ],
      ],
      [
        '让人意外地松口气',
        [
          [1.08, 3.93, 2, '先看两只手争一只面包'],
          [4.24, 5.08, 1, '让人以为他没份了'],
          [6, 7.93, 1, '等完整的爱心变成两份'],
        ],
      ],
    ],
  })
  mount(25, {
    scene: '伸到一半的手',
    ask: '你先看清了谁的动作？',
    names: ['先看左边', '先看两人', '盯住两只手'],
    lens: [
      '裁掉右边，他的退让还看得见吗？',
      '看两人都愣住时，面包靠近了谁。',
      '手退回去多少，才像真的让给别人？',
    ],
    term: '关键动作试拍',
    why: '先试最容易让人会错意的动作，看看还少哪条线索。',
    try: '两人都伸手拿笔。一人停住，再试一遍把手收回。',
    beats: [
      [0.38, '还没伸手', '先看两人的手各在哪边。'],
      [2.83, '伸向同一只', '面包还在正中。'],
      [3.94, '偏到左边', '看面包和盘子中心错开多少。'],
      [7.2, '又推回来', '对方手收回后，她把面包推回中间。'],
    ],
    quiz: [
      [
        0,
        3.43,
        '只拍左边，观众最难看清哪件事？',
        ['另一只手是否也曾伸向面包', '左边的人有没有改变手的方向', '左边的人何时碰到面包表面'],
        0,
        '右边的动作在画外。再试固定同一停顿，改变画外人的动作，比较观众能知道多少。',
      ],
      [
        1,
        4.49,
        '这一刻给两张脸，想让人读出什么？',
        ['两只盘子是否各放好一半面包', '两只手是否同时碰到面包边缘', '两人的目光是否开始回应彼此'],
        2,
        '两张脸有助于比较眼神和停顿。仍需核对视线的落点，不能见到两张脸就认定在对视。',
      ],
      [
        2,
        5.48,
        '想验证大家看懂了，试映后先问什么？',
        ['刚才两个人的手各做了什么', '你觉得他们一起争抢好不好', '刚才那个人是在主动礼让吗'],
        0,
        '先请人复述动作，再听解释。先报出礼让或争抢容易把自己的判断塞给观众。',
      ],
    ],
    goals: [
      [
        '先让人误以为她要独占',
        [
          [0, 3.92, 0, '先只见面包被拉到左边'],
          [4.17, 4.85, 1, '补上另一张脸'],
          [5.26, 7.83, 2, '再看她推回来'],
        ],
      ],
      [
        '让人看懂两人互相客气',
        [
          [0, 2.67, 1, '把两人放在同一张桌边'],
          [3, 5.52, 2, '看右手退走'],
          [5.84, 7.95, 1, '把推回面包和对方的脸放一起'],
        ],
      ],
    ],
  })
  mount(26, {
    scene: '面包店又来一人',
    ask: '从哪一刻起，你觉得有事要发生？',
    names: ['先看她', '先看面包', '守住全店'],
    lens: [
      '先认识她，等一会儿才知道她想拿什么。',
      '先看到心形面包，后来的人改变了什么？',
      '看清进店方向和两人离柜台的距离。',
    ],
    term: '开场设问',
    why: '开头先给一件要紧的东西，再让另一个人靠近它。',
    try: '用最后一张车票开场，再让另一只手伸过来。',
    beats: [
      [0.64, '心形面包', '两边都是空盘。'],
      [3.43, '有人进店', '注意他从哪边走来。'],
      [5.97, '伸手去拿', '这次是一只手还是两只手？'],
      [7.09, '面面相觑', '他们发现对方也想拿。'],
    ],
    quiz: [
      [
        0,
        0.86,
        '此前还没交代视线目标。先拍这张脸，观众还不知道什么？',
        ['她眼睛大致是朝哪个方向看', '她的视线具体落在哪个物件', '她有没有在看时改变表情'],
        1,
        '脸上有视线方向，目标还在画外。补一镜目标或让两者同框，信息就会提前。',
      ],
      [
        1,
        0.53,
        '想让人提前担心不够分，最该留哪条线索？',
        ['一只整面包旁边放着空盘子', '两人都伸手，柜台只剩一只', '一人拿着面包等着店员装袋'],
        1,
        '紧缺来自需求和份数的关系。空盘只是线索，无法说明另一个人也想要。',
      ],
      [
        2,
        3.57,
        '后面要切近，先拍完整一条有什么用？',
        ['留下进出方向和动作的参照', '确保后拍的近景有同样的光线', '让近景从头开始都可以接上'],
        0,
        '完整条能核对位置和动作。近景仍要记手势、方向、道具和光线，保留重叠部分。',
      ],
    ],
    goals: [
      [
        '先让人担心面包不够',
        [
          [0, 2.1, 1, '看最后一只心形包'],
          [2.25, 4.48, 2, '有人从右边进来'],
          [4.74, 6.35, 1, '让两只手同时靠近'],
        ],
      ],
      [
        '从她的心情认识这家店',
        [
          [0, 2.12, 0, '先看她脸上的期待'],
          [2.35, 5.8, 2, '拉开看新来的人'],
          [6.57, 7.92, 1, '让两个人都愣一下'],
        ],
      ],
    ],
  })
  mount(27, {
    scene: '掰开前的犹豫',
    ask: '她犹豫过吗？凭哪一眼判断？',
    names: ['直接分开', '等空盘过来', '先看他'],
    lens: [
      '两只盘早已摆好，像不像事先就想好要分？',
      '她先往自己这边拿，再看见对方递来空盘。',
      '先看他等，直到掰开时才切回手。',
    ],
    term: '人物转折',
    why: '先让人看见原来的打算，再给一个改变打算的理由。',
    try: '拿起点心，先往自己面前带一下，再往对面送。',
    beats: [
      [0.67, '完整的一只', '她还可以选择不分。'],
      [2.68, '拿向自己', '面包离左边更近了。'],
      [4.32, '递来空盘', '这只空盘改变了什么？'],
      [7.6, '落进两盘', '直到右边的盘里也有面包，才算分完。'],
    ],
    quiz: [
      [
        0,
        3.85,
        '如果观众觉得她本来就想分，可以补什么？',
        ['她先把面包掰成大小两半', '她先把空盘推到两人中间', '她先把整只面包拉向自己'],
        2,
        '向自己拉能建立原来的打算。后面有行动变化，才更容易读出选择。不能凭这点给人物定性。',
      ],
      [
        1,
        4.35,
        '想让人知道改主意的原因，该把什么拍清楚？',
        ['等她已掰开面包再给空盘近景', '空盘递过来，她的眼神跟过去', '只留她掰开面包时手指的变化'],
        1,
        '物件出现只是刺激。给出她注意到它的证据，才能把刺激和行动更紧密地接起来。',
      ],
      [
        2,
        3.6,
        '先把时间留给等待的人，有什么代价？',
        ['暂时听不到对方移动盘子的声音', '暂时看不到面包往哪边移动', '暂时看不到等待的人如何反应'],
        1,
        '给等待者反应会暂时藏住面包的去向。声音还可以保留动作线索，不必一起切掉。',
      ],
    ],
    goals: [
      [
        '看懂她为什么改主意',
        [
          [1.5, 3.1, 1, '先看她把面包往回拿'],
          [3.31, 4.48, 1, '空盘从右边移来'],
          [5.46, 7.91, 1, '掰开后分别放进两只盘子'],
        ],
      ],
      [
        '让观众陪他一起等',
        [
          [0, 3.84, 2, '先跟着等待的人'],
          [4.02, 5.35, 2, '让答案留在画面外'],
          [5.53, 7.91, 2, '用手和两份面包回答他'],
        ],
      ],
    ],
  })
  mount(28, {
    scene: '拼回一颗心',
    ask: '你更想在哪一刻结束？',
    names: ['停在面包', '切回两人', '轮流看脸'],
    lens: [
      '看两半怎么靠近，最后停在完整图案上。',
      '先看到拼合，再看他们抬头相视。',
      '轮流看两张脸，能猜到桌上发生了什么吗？',
    ],
    term: '首尾呼应',
    why: '结尾再现开头的形状，让同一个东西带上新的意思。',
    try: '把开场的一张车票换成结尾两人并排的两张。',
    beats: [
      [0.72, '只剩半颗', '先让观众认出熟悉的形状。'],
      [2.37, '各自一盘', '原来另一半在对面。'],
      [4.94, '合在一起', '像不像开头还没分的那一只？'],
      [6.84, '抬头一笑', '把最后的时间留给两个人。'],
    ],
    quiz: [
      [
        0,
        5.4,
        '想让观众记住开头的心形，停在哪儿？',
        ['两个人相视后一起笑起来时', '一半被装进纸袋离开柜台时', '两半的轮廓重新对成心形时'],
        2,
        '重新合出的轮廓直接呼应开场。脸部反应也能收尾，但更强调关系。',
      ],
      [
        1,
        6.82,
        '同样的末两秒，改看两张脸，多看到了什么？',
        ['两个人对上视线后相互微笑', '最后一块面包落进哪只盘子', '两半面包的轮廓何时正好合拢'],
        0,
        '固定时长，脸部提供对方如何回应的信息，代价是看不到道具的完整变化。',
      ],
      [
        2,
        7.05,
        '想让人把笑和面包的形状联系起来。只看到他笑，补哪一镜能让人猜到原因？',
        ['对方也抬起头来向他微微一笑', '店员把另一张空盘轻轻收回去', '两半面包刚好拼回原来的心形'],
        2,
        '当目标是让笑与形状呼应，补上图形更直接。若要强调亲近，相互微笑也能成立。',
      ],
    ],
    goals: [
      [
        '结束在一幅熟悉的图案上',
        [
          [0, 1.5, 1, '先认出左半颗'],
          [2, 4.8, 0, '两半逐渐合拢'],
          [5.02, 7.88, 0, '留在完整的轮廓上'],
        ],
      ],
      [
        '结束在两人之间',
        [
          [0, 2.5, 1, '让两只盘都有来处'],
          [3.62, 5.5, 1, '先拍清拼合'],
          [5.76, 7.88, 2, '再把最后一眼给人'],
        ],
      ],
    ],
  })
  mount(29, {
    scene: '多摆一只盘',
    ask: '哪一刻你猜到了下一步？',
    names: ['先藏盘子', '提前给盘', '桌边全程'],
    lens: [
      '先看两张脸，等手掰开才揭晓。',
      '桌上多出一只盘，会让你提前猜到吗？',
      '一直留着桌面，自己找最早的证据。',
    ],
    term: '试映与信息时机',
    why: '先定揭晓时机。提前猜到可能正好让观众开始期待。',
    try: '想让人早猜和晚猜，各剪一版给初看者。',
    beats: [
      [1.67, '第一只盘', '这时也可能是一个人的早餐。'],
      [3.13, '再添一只', '你从这里开始猜要分吗？'],
      [4.34, '拿起面包', '有了两只盘，面包还完整。'],
      [6.98, '各分一份', '到这一刻能核实先前的猜测。'],
    ],
    quiz: [
      [
        0,
        3.16,
        '这时只看脸，会让哪条线索晚一点出现？',
        ['第二只盘子什么时候进入画面', '他的眼神什么时候转向对面', '他的嘴角什么时候开始变化'],
        0,
        '看脸使物件稍晚出现，碰盘声仍可能提前透露它。再试只听声音。',
      ],
      [
        1,
        3.12,
        '我想等面包掰开才揭晓。静音试映时，观众一见第二只盘就猜到了。观众说这时就猜到了，先试改哪一处？',
        ['保留第二只盘入画，去掉碰盘声', '提前让两只盘同框，原声保持不变', '推迟第二只盘入画，先保留原声'],
        2,
        '先调视觉线索，若仍猜中再听碰盘声。若目标改成提前期待分享，提前给两只盘反而合适。',
      ],
      [
        2,
        5.12,
        '试映时怎样问更能听到真实反应？',
        ['刚才发生了什么，你当时怎么想', '是不是第二只盘让你猜到结局了', '你觉得最后分享的处理很感人吗'],
        0,
        '先自由复述，再问在哪一秒有了预期。给出盘子或感人这类提示会缩小回答范围。',
      ],
    ],
    goals: [
      [
        '让人早点猜到会分享',
        [
          [0, 1.88, 2, '先确认一只盘'],
          [2, 3.44, 1, '让第二只盘进来'],
          [4.52, 7.92, 1, '再核对猜测'],
        ],
      ],
      [
        '把答案留到掰开时',
        [
          [0, 2.33, 0, '拍她的脸，先不见桌面'],
          [2.47, 4.75, 0, '第二张脸也不给盘子'],
          [4.89, 7.84, 1, '掰开时才转回手上'],
        ],
      ],
    ],
  })
  mount(30, {
    scene: '第二份早餐',
    ask: '哪一幅画面你最想留下？',
    names: ['留下表情', '记住心形', '不切一刀'],
    lens: ['先认识两个人，最后回到他们的笑。', '开头和结尾的心形，意思变了吗？', '连着看完，哪一下最想靠近？'],
    term: '导演阐述',
    why: '说清想让人记住什么，再拿一处具体拍法作证。',
    try: '用你的毕业片试两个末镜，问观众最后记住了谁。',
    beats: [
      [0.74, '只剩一份', '先看清完整的心形。'],
      [3.23, '都想拿', '两只手碰在同一只面包旁。'],
      [5.18, '分成两份', '两边都得到了一半。'],
      [7.58, '重新拼好', '开头只剩一份早餐，现在呢？'],
    ],
    quiz: [
      [
        0,
        7.38,
        '要突出两人的关系缓和，最后留什么更有帮助？',
        ['两人各自低头把面包装进纸袋', '两人从各看一边变为相视而笑', '两只盘里的面包拼成一个心形'],
        1,
        '相视而笑能提示关系缓和。要表现成为朋友，还需要后续行动支持，比如两人相约再来。',
      ],
      [
        1,
        7.38,
        '目标是让物件呼应开头。这幅画面为什么适合留下来？',
        ['开场的一颗心现在分在两个盘里', '人物接住了彼此看过来的目光', '一盘摆在近处一盘摆在远处'],
        0,
        '同一个形状被两人分享，物件的意思已经变了。若结尾想突出关系，可以另试双方反应。',
      ],
      [
        2,
        3.83,
        '首映后有人说没看清为什么停手，先查哪里？',
        ['停手之后片尾画面留了多久', '停手之前他看见了谁做什么', '停手之后大家怎样分走面包'],
        1,
        '先找触发动作，再查有没有接收它的反应。两只手同框只是办法之一，也可用视线和声音交代。',
      ],
    ],
    goals: [
      [
        '让我记住这两个人',
        [
          [0, 2.81, 0, '先后看清两张脸'],
          [3.01, 5.71, 2, '看他们怎么分'],
          [6.26, 7.96, 0, '把笑容留到最后'],
        ],
      ],
      [
        '让我记住这一颗心',
        [
          [0, 1.55, 1, '开头完整的一颗心'],
          [4.43, 5.53, 1, '让人看清它被分成两半'],
          [6.55, 7.96, 1, '结尾再让轮廓合拢'],
        ],
      ],
    ],
  })
})()
