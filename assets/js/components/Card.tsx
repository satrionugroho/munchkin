import React, { useEffect, useState } from "react";
import { CardProps } from "../interface";

export default function Card({ image, title, description, children, actions, size = "md", actionPosition = "bottom" }: CardProps) {
  const [cardSize, setSize] = useState<string>('')

  useEffect(() => {
    switch (size) {
      case 'xs':
        setSize('card-xs')
        break;
      case 'sm':
        setSize('card-sm')
        break;
      case 'lg':
        setSize('card-lg')
        break;
      case 'xl':
        setSize('card-xl')
        break;
      default:
        setSize('card-md')
    }
  }, [size])

  return (
    <div className={`card bg-base-100 shadow-sm ${cardSize}`}>
      {image && (
        <figure><img src={image} /></figure>
      )}
      <div className="card-body">
        {actionPosition === "top" && actions && (
          <div className="card-title flex w-full justify-between" >
            <h2 style={{ "--cardtitle-fs": "1.45rem" } as React.CSSProperties}>
              {title}
              {description && (
                <span className="block text-sm">{description}</span>
              )}
            </h2>
            <div className="card-actions">{actions}</div>
          </div>
        ) || (
            <h2 className="card-title block" style={{ "--cardtitle-fs": "1.45rem" } as React.CSSProperties}>
              {title}
              {description && (
                <span className="block text-sm">{description}</span>
              )}
            </h2>
          )}
        <div className="w-full mt-4">
          {children}
        </div>
        {actionPosition === "bottom" && actions && (
          <div className="card-actions justify-end">
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}
