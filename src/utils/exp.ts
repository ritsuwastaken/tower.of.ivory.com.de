import totals from '../../public/data/exp.json'

export const expLevels = totals.map((total, index) => ({
  level: index + 1,
  total,
  need: index + 1 < totals.length ? totals[index + 1] - total : 0,
}))
