export function median(arr: number[]): number {
  const sorted = [...arr].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)

  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

export function mean(arr: number[]): number {
  return arr.reduce((sum, curr) => sum + curr, 0) / arr.length
}

export function net_present_value(arr: number[], discount_rate: number): number {
  return arr.reduce((acc: number, cf: number, index: number) => {
    const period = index + 1
    return acc + (cf / Math.pow(1 + discount_rate, period))
  }, 0)
}
