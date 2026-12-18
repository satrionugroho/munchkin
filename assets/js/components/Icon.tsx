import * as Outline from "@heroicons/react/24/outline";

export default function Icon({ type, className = 'size-5' }: { type: string, className?: string }) {
  if (type === 'home') return (
    <Outline.HomeIcon className={className} />
  )

  if (type === 'document-magnifying-glass') return (
    <Outline.DocumentMagnifyingGlassIcon className={className} />
  )

  if (type === 'presentation-chart-line') return (
    <Outline.PresentationChartLineIcon className={className} />
  )

  if (type === 'document-text') return (
    <Outline.DocumentTextIcon className={className} />
  )

  if (type === 'document-chart-bar') return (
    <Outline.DocumentChartBarIcon className={className} />
  )

  if (type === 'viewfinder-circle') return (
    <Outline.ViewfinderCircleIcon className={className} />
  )

  if (type === 'users') return (
    <Outline.UsersIcon className={className} />
  )

  if (type === 'exclamation-circle') return (
    <Outline.ExclamationCircleIcon className={className} />
  )

  if (type === 'exclamation-triangle') return (
    <Outline.ExclamationTriangleIcon className={className} />
  )

  if (type === 'check-circle') return (
    <Outline.CheckCircleIcon className={className} />
  )

  if (type === 'information-circle') return (
    <Outline.InformationCircleIcon className={className} />
  )

  if (type === 'x-mark') return (
    <Outline.XMarkIcon className={className} />
  )

  if (type === 'x-circle') return (
    <Outline.XCircleIcon className={className} />
  )

  if (type === 'arrow-left') return (
    <Outline.ArrowLeftIcon className={className} />
  )

  if (type === 'arrow-right') return (
    <Outline.ArrowRightIcon className={className} />
  )

  if (type === 'user') return (
    <Outline.UserIcon className={className} />
  )

  if (type === 'setting') return (
    <Outline.Cog8ToothIcon className={className} />
  )

  if (type === 'logout') return (
    <Outline.ArrowLeftStartOnRectangleIcon className={className} />
  )

  return (
    <span></span>
  )
}
