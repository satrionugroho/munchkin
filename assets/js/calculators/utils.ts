import { median as globalMedian, mean as globalMean, net_present_value as globalNPV } from '../utils'

export function median(arr: number[]): number {
  return globalMedian(arr)
}

export function mean(arr: number[]): number {
  return globalMean(arr)
}

export function net_present_value(arr: number[], discount_rate: number): number {
  return globalNPV(arr, discount_rate)
}
