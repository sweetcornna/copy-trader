// Fictional balances, one observation per day. All displayed figures come from the same series.
function example(id: string, curve: number[]) {
  const start = curve[0]
  const end = curve[curve.length - 1]
  let peak = start
  let drawdown = 0
  for (const balance of curve) {
    peak = Math.max(peak, balance)
    drawdown = Math.max(drawdown, (peak - balance) / peak)
  }
  return {
    id, curve, start, end, peak, low: Math.min(...curve), days: curve.length - 1,
    pnl: end - start, roi: (end - start) / start * 100, drawdown: drawdown * 100
  }
}

export const examples = [
  example('01', [
    10000, 10025, 10008, 10063, 10042, 10108, 10134, 10118, 10191, 10121, 10088,
    10104, 10058, 10078, 10106, 10194, 10211, 10278, 10266, 10213, 10238,
    10180, 10145, 10171, 10218, 10238, 10320, 10294, 10361, 10315, 10340
  ]),
  example('02', [8000, 8120, 8108, 8070, 8038, 8080, 8140, 8116, 8151, 8184, 8224]),
  example('03', [5000, 4890, 4912, 4876, 4910, 4870, 4841, 4810, 4850, 4891, 4880]),
  example('04', [6000, 6037, 6021, 6050, 6073, 6067, 6050, 6120, 6076, 6080, 6144]),
  example('05', [9000, 9070, 9098, 9109, 9166, 9110, 9127, 9096, 9078, 9114, 9108]),
  example('06', [7000, 7061, 7090, 7053, 7038, 6930, 6965, 6890, 6978, 6900, 6937])
]
