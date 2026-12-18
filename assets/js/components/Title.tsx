import { useEffect } from "react";

export function changeTitle(title: string): void {
  if (title && title !== '') {
    document.title = title
  }
}

export default function useTitle(title: string) {
  useEffect(() => {
    changeTitle(title)
  }, [title])
}
