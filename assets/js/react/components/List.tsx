import { ListItemProps, ListProps } from "../../interface";


export default function List({ title, items, id }: ListProps) {
  return (
    <ul id={id} className="list bg-base-200 rounded-box shadow-box-md">
      {title && (
        <li className="p-4 pb-2 text-sm opacity-70 tracking-wide">{title}</li>
      )}

      {items.map((item: ListItemProps, index: number) => (
        <li key={index} className="list-row">
          <div>
            <div className="capitalize">
              {item.key}
            </div>
            <div className="text-sm uppercase font-semibold opacity-80">
              {item.value}
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}
