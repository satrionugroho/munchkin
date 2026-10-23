import { useEffect, useState } from "react";
import { StatItemProps, StatProps } from "../../interface";

export function StatItem({ title, subtitle, value, description, background = 'bg-primary' }: StatItemProps) {
  return (
    <div className={`flex-auto rounded-sm px-2 py-1 flex items-center min-w-64 cursor-pointer ${background}`}>
      <div className="w-full flex flex-row items-center">
        <div className="flex flex-col flex-auto px-4">
          {title && (<div className="text-sm text-gray-200">{title}</div>)}
          <div className="stat-title mb-2 capitalize">{subtitle}</div>
          <div className="text-4xl text-white font-bold">{value}</div>
          {description && (<div className="text-sm text-gray-300 mt-2">{description}</div>)}
        </div>
      </div>
    </div>
  )
}

export default function Stat({ items }: StatProps) {
  const [classL, setClassL] = useState<string>('')

  useEffect(() => {
    switch (items.length) {
      case 3:
        setClassL('grid-cols-3')
        break;
      case 4:
        setClassL('grid-cols-4')
        break;
      case 5:
        setClassL('grid-cols-5')
        break;
      default:
        setClassL('grid-cols-2')

    }
  }, [items])

  return (
    <div className={`shadow w-full grid gap-4 ${classL}`}>
      {items.map((item, index) => (
        <StatItem key={index} {...item} />
      ))}
    </div>
  )
}
