import React, { useEffect, useState } from 'react'
import numeral from 'numeral'

import { KeyVal, RollingProps } from '../../../interface'
import { median, mean } from '../../../calculators/utils'
import Collapsible from '../../components/Collapsible'

const getTitle = (translation: KeyVal[], key: string): string => {
  const found = translation.find((t: KeyVal) => t.id === key)
  if (found && found.name) return found.name
  if (found && found.label) return found.label

  return '-'
}

export default function Rolling({ data, type, translation }: RollingProps) {
  const [length, setLength] = useState<number>(10)
  const [meanValue, setMean] = useState<number>(10)
  const [medianValue, setMedian] = useState<number>(10)
  useEffect(() => {
    if (data) {
      setLength(data.length)
      setMean(mean(data.map((d) => d.mean)))
      setMedian(median(data.map((d) => d.median)))
    }
  }, [data])
  return (
    <Collapsible title="Rolling Data">
      <div className='w-full'>The rolling data</div>

      <div className='w-full flex flex-col'>
        <h1 className='text-lg font-bold'>{getTitle(translation.general, type)}</h1>

        <div className='my-2 px-2 w-1/4 flex flex-col py-3 rounded-md border border-primary'>
          <h2 className="text-lg font-bold">Rolling Components</h2>
          <div className='mt-4'>
            <div className='flex'>
              <span className='mr-4 font-bold w-[200px]'>Past {length} Rolling Mean</span>
              <span>{numeral(meanValue / 100).format('0.00%')}</span>
            </div>
            <div className='flex'>
              <span className='mr-4 font-bold w-[200px]'>Past {length} Rolling Median</span>
              <span>{numeral(medianValue / 100).format('0.00%')}</span>
            </div>
          </div>
        </div>

        <div className="flex mt-4 w-full">
          <div className="flex flex-col w-[160px]">
            <div className="h-12">&nbsp;</div>
            {data.map((p, i) => (
              <div className="w-[150px] h-12 flex font-bold items-center" key={i}>{p.name}</div>
            ))}

          </div>

          <div className="flex flex-col overflow-x-scroll w-[1200px]">
            <div className="flex h-12 items-center w-[1200px]">
              {Array.from({ length }, (_, i) => i + 1).map((d: number, index: number) => (
                <span className="ml-2 font-bold text-center w-[100px]" key={index}>{d}</span>
              ))}
              <span className="ml-2 font-bold text-center w-[100px]" key='mean'>Mean</span>
              <span className="ml-2 font-bold text-center w-[100px]" key='median'>Median</span>
            </div>
            {data.map((column, index) => (
              <div className="flex h-12 items-center w-[1200px] flex-row-reverse" key={`data-${index}`}>
                <div className="ml-2 w-[100px]" key={`cell-${index}-median`}>{numeral(column.median / 100).format('0.00%')}</div>
                <div className="ml-2 w-[100px]" key={`cell-${index}-mean`}>{numeral(column.mean / 100).format('0.00%')}</div>

                {column.data.reverse().map((d: number, idx: number) => (
                  <div className="ml-2 w-[100px]" key={`cell-${index}-${idx}`}>{numeral(d / 100).format('0.00%')}</div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Collapsible>
  )
}
