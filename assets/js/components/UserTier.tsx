import { useEffect, useState } from "react"
import { ButtonColor, UserTierProps } from "../interface"
import Button from "./Button"

export default function UserTier({ product }: UserTierProps) {
  const [color, setColor] = useState<ButtonColor>('info')

  useEffect(() => {
    if (product && product.tier) {
      switch (product.tier) {
        case 4:
          setColor('success')
          break
        case 3:
          setColor('accent')
          break
        case 2:
          setColor('secondary')
          break
        default:
          setColor('info')
      }
    }
  }, [])

  if (product) return (
    <div className="mt-2">
      <Button title={
        <>
          <span>{product.name}</span>
          <span>
            <span>(</span>
            {product.is_free && (
              <span>Free</span>
            ) || (
                <span>Paid</span>
              )}
            <span>)</span>
          </span>
        </>
      } color={color} className="!cursor-default" />
    </div>
  )

  return (
    <div>Product not found</div>
  )
}
