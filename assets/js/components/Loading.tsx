export default function Loading({ type = 'element' }: { type?: string }) {
  if (type === 'screen') return (
    <div className="fixed inset-0 flex flex-col items-center justify-center z-50">
      <div className="fixed w-full h-screen inset-0 bg-base-100 backdrop-blur-xs opacity-50 z-[51]"></div>
      <div className="fixed w-full h-screen inset-0 z-[51] backdrop-blur-xs backdrop-brightness-150"></div>
      <div className="z-[52] flex items-center flex-col justify-center">
        <div className="size-12 animate-spin z-[52] rounded-full border-4 border-primary border-t-transparent" />
        <p className="mt-4 text-primary-content font-medium">Loading content...</p>
      </div>
    </div>
  )

  return (
    <div className="mx-auto w-full rounded-md border border-base-300 p-4">
      <div className="flex animate-pulse space-x-4">
        <div className="flex-1 space-y-6 py-1">
          <div className="h-2 rounded bg-base-100"></div>
          <div className="space-y-3">
            <div className="grid grid-cols-4 gap-4">
              <div className="col-span-2 h-2 rounded bg-base-100"></div>
              <div className="col-span-1 h-2 rounded bg-base-200"></div>
              <div className="col-span-1 h-2 rounded bg-base-300"></div>
              <div className="col-span-1 h-2 rounded bg-base-100"></div>
            </div>
            <div className="grid grid-cols-4 gap-4">
              <div className="col-span-2 h-2 rounded bg-base-100"></div>
              <div className="col-span-1 h-2 rounded bg-base-200"></div>
              <div className="col-span-1 h-2 rounded bg-base-300"></div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2 h-2 rounded bg-base-300"></div>
              <div className="col-span-1 h-2 rounded bg-base-100"></div>
              <div className="col-span-1 h-2 rounded bg-base-200"></div>
            </div>
            <div className="h-2 rounded bg-base-200"></div>
          </div>
        </div>
      </div>
    </div>
  )
}
