// Original, deterministic non-musical foley. All event times in seconds.
const events = {
  2: ['tap 1.65', 'rustle 2.2', 'thud 3.68', 'tick 5.75', 'rub 6.85'],
  3: ['paper .86', 'tap 1.95', 'paper 3.78', 'slide 4.1', 'tap 5.8', 'key 6.3', 'key 7'],
  4: ['rub .8', 'rub 2.15', 'rub 2.56', 'rub 3', 'rustle 4.6', 'tap 5.52', 'rub 6.75', 'rub 7.21', 'rub 7.6'],
  5: [
    'plate .82',
    'step 1.6',
    'step 2.1',
    'step 2.6',
    'step 3.1',
    'step 3.6',
    'step 4.1',
    'step 4.6',
    'step 5.1',
    'step 5.6',
    'step 6.1',
    'step 6.55',
    'plate 7.22',
  ],
  6: ['rub 1.9', 'rustle 3.41', 'rub 4.1', 'snap 5.83', 'rustle 7.35'],
  7: ['clack .78', 'door 1.06', 'tap 3.5', 'rub 4.4', 'thud 6.53', 'clack 7.66'],
  8: [],
  9: [
    'rub .7',
    'thud 2.38',
    'rustle 3.65',
    'rub 4.88',
    'step 5.3',
    'step 5.72',
    'step 6.14',
    'step 6.56',
    'step 7.02',
    'clack 7.75',
  ],
  10: ['paper .85', 'rustle 2.99', 'rub 4.1'],
  11: ['tap 1.56', 'beep 1.76', 'rub 4.2', 'tap 5.9', 'beep 6.06'],
  12: ['beep 2', 'beep 3', 'beep 4', 'shutter 5'],
  13: [
    'key .6',
    'step 1.24',
    'step 1.82',
    'step 2.4',
    'step 2.85',
    'rustle 3.48',
    'step 4.95',
    'step 5.51',
    'step 6.04',
    'step 6.5',
    'tap 7.05',
  ],
  14: ['glass .52', 'rub 2.2', 'rub 2.65', 'lid 3.35'],
  15: ['plate .9', 'knock 2', 'knock 2.32', 'clack 3.8', 'door 3.98', 'plate 7.05'],
  16: ['rustle 1.3', 'rustle 2.6', 'slide 4.1', 'key 6.25'],
  17: ['rain 3.15', 'rub 1.6', 'rustle 4.2', 'tap 6.6'],
  18: ['slide .7', 'paper 2.5', 'paper 5.65'],
  19: ['rain 0', 'rustle 3.1', 'rub 4.4'],
  20: ['rain 0', 'tap 2.2', 'rub 4.7', 'rustle 6.46', 'clack 6.68'],
  21: ['paper 2', 'tap 3.7', 'lid 5.8', 'rub 7.3'],
  22: ['plate 1.8', 'plate 3.6', 'slide 5.8', 'slide 7.1'],
  24: ['rub 2.8', 'paper 4'],
  25: ['rub 2.8', 'rustle 5.4', 'slide 6.9'],
  26: ['glass 2.2', 'step 2.3', 'step 2.75', 'step 3.27', 'paper 5.8'],
  27: ['rustle 2.5'],
  28: ['slide 3.1', 'tap 4.9', 'rustle 6.4'],
  29: ['plate 1.5', 'plate 2.8', 'snap 5.2', 'tap 6.9'],
  30: ['glass 1.8', 'rub 3.1', 'snap 4.7', 'tap 6', 'slide 7.2'],
}
function foley(d, v = 0, shift = 0) {
  const hz = 48000,
    x = new Float32Array(hz * 8)
  let seed = 133128 + d
  function rnd() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2147483648 - 1
  }
  function hit(t, f, dur, lev, drift = 0) {
    let start = Math.round(t * hz)
    for (let n = 0; n < hz * dur && start + n < x.length; n++) {
      let tt = n / hz
      if (start + n >= 0)
        x[start + n] +=
          Math.sin(6.283185 * tt * (f + drift * tt)) * Math.min(1, tt * 1350) * Math.exp((-tt * 6) / dur) * lev
    }
  }
  function hiss(t, dur, amount, filter, quick = false) {
    let j = Math.round(t * hz),
      a = 0
    for (let n = 0; n < hz * dur && n + j < x.length; n++) {
      let r = n / (hz * dur)
      a += filter * (rnd() - a)
      if (n + j >= 0)
        x[n + j] += a * amount * (quick ? Math.min(1, n / 75) * Math.exp(-5 * r) : Math.sin(Math.PI * r) ** 1.2)
    }
  }
  let air = 0
  for (let n = 0; n < x.length; n++) {
    air += 0.018 * (rnd() - air)
    x[n] = air * 0.037
  }
  const entry =
    d === 23
      ? Array.from(
          { length: 4 },
          (_, i) => 'step ' + ([2.65, 0.65, 3.45][v] + shift + 0.54 * i) + ' ' + (0.38 + i * 0.27),
        ).concat(['clack 5.7', 'door 6.6'])
      : (events[d] || []).concat(
          d === 24
            ? [v === 0 ? 'rustle 6.3' : 'snap 6.3']
            : d === 27
              ? v === 0
                ? ['snap 3.2']
                : ['snap 5.8', 'tap 7.1']
              : [],
        )
  for (let item of entry) {
    let [k, time, scale] = item.split(' '),
      t = Number(time),
      a = Number(scale || 1)
    switch (k) {
      case 'snap':
        for (let j = 0; j < 6; j++) hiss(t + j * 0.013, 0.052, 0.33, 0.61, true)
        hit(t, 327, 0.112, 0.16)
        break
      case 'step':
        hit(t, 109, 0.155, a * 0.32, -65)
        hit(t + 0.006, 179, 0.184, a * 0.14)
        hiss(t, 0.126, 0.35 * a, 0.085, true)
        hiss(t + 0.032, 0.083, 0.036 * a, 0.42)
        break
      case 'rain': {
        let p = 0
        for (let j = (t * hz) | 0; j < x.length; j++) {
          p += 0.3 * (rnd() - p)
          x[j] += p * 0.087 * Math.min(1, (j - t * hz) / 13400)
        }
        for (let i = 0; i < 170; i++) hiss(t + (rnd() + 1) * (8 - t) * 0.5, 0.034, 0.13, 0.68, true)
        break
      }
      case 'rustle':
        hiss(t, 0.36, 0.103, 0.18)
        hiss(t + 0.14, 0.26, 0.082, 0.25)
        break
      case 'paper':
        for (let j = 0; j < 15; j++) hiss(t + j * 0.019, 0.081, 0.08 + rnd() * 0.06, 0.68)
        hiss(t, 0.45, 0.09, 0.13)
        break
      case 'rub':
        hiss(t, 0.24, 0.16, 0.09)
        hiss(t + 0.19, 0.15, 0.087, 0.22)
        break
      case 'knock':
        hit(t, 156, 0.29, 0.48, -30)
        hit(t, 407, 0.122, 0.21)
        hiss(t, 0.082, 0.42, 0.24, true)
        break
      case 'thud':
        hit(t, 98, 0.274, 0.4, -35)
        hiss(t, 0.18, 0.43, 0.096, true)
        break
      case 'tap':
        hit(t, 281, 0.1, 0.23)
        hit(t, 657, 0.094, 0.12)
        hiss(t, 0.094, 0.38, 0.34, true)
        break
      case 'shutter':
        hiss(t, 0.097, 0.55, 0.57, true)
        hit(t, 356, 0.072, 0.25)
        hiss(t + 0.091, 0.096, 0.39, 0.68, true)
        hit(t + 0.102, 221, 0.098, 0.29)
        break
      case 'beep':
        hit(t, 1438, 0.181, 0.125)
        hit(t, 2876, 0.136, 0.046)
        break
      case 'tick':
        hiss(t, 0.039, 0.127, 0.46, true)
        hit(t, 812, 0.046, 0.085)
        break
      case 'lid':
        hit(t, 501, 0.135, 0.31, -1200)
        hiss(t, 0.112, 0.47, 0.35, true)
        hit(t + 0.04, 201, 0.126, 0.22)
        break
      case 'key':
        for (let j = 0; j < 4; j++) {
          hiss(t + j * 0.073, 0.067, 0.21, 0.73, true)
          for (let f of [1350, 2088, 3755, 5568])
            hit(t + j * 0.073 + 0.01 * rnd(), f * (1 + 0.044 * rnd()), 0.31, 0.054)
        }
        break
      case 'glass':
      case 'plate': {
        let q = k === 'glass' ? 1.6 : 1
        hit(t, 813 * q, 0.33, 0.19)
        hit(t, 1468 * q, 0.46, 0.106)
        hit(t, 271, 0.199, 0.21)
        hiss(t, 0.083, 0.19, 0.46, true)
        break
      }
      case 'door':
        hiss(t, 0.61, 0.24, 0.055)
        hit(t + 0.035, 182, 0.55, 0.079, 43)
        hit(t + 0.09, 316, 0.48, 0.046, 42)
        break
      case 'clack':
        hit(t, 405, 0.11, 0.24)
        hiss(t, 0.084, 0.35, 0.41, true)
        hit(t + 0.063, 264, 0.15, 0.22)
        hiss(t + 0.06, 0.067, 0.31, 0.25, true)
        break
      case 'slide':
        hiss(t, 0.48, 0.275, 0.041)
        hiss(t + 0.015, 0.35, 0.076, 0.27)
        hit(t + 0.414, 176, 0.145, 0.17)
    }
  }
  for (let i = 0; i < x.length; i++)
    x[i] = Math.max(-0.94, Math.min(0.94, x[i])) * Math.min(1, i / 960, (x.length - i) / 1460)
  return x
}
function audioTake(d, tracks, offset = 0) {
  const len = 8 * 48000,
    L = new AudioBuffer({ numberOfChannels: 2, sampleRate: 48000, length: len }),
    r = L.getChannelData(0)
  if (![23, 24, 27].includes(d)) r.set(foley(d, 0))
  else {
    const samples = [0, 1, 2].map((v) => foley(d, v, offset))
    tracks.forEach(([start, v], i) => {
      const s = 2000 * start,
        e = 2000 * (tracks[i + 1]?.[0] || 192)
      r.set(samples[v].subarray(s, e), s)
      for (let n = 0; n < Math.min(200, e - s); n++) {
        r[n + s] *= n / 200
        r[e - 1 - n] *= n / 200
      }
    })
  }
  L.copyToChannel(r, 1)
  return L
}
export { audioTake }
