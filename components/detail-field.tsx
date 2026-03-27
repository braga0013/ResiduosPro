import { type ReactNode } from 'react'

export function DetailField({
  label,
  value,
  empty = '—',
  children,
}: {
  label: string
  value?: string | number | null
  empty?: string
  children?: ReactNode
}) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">{label}</p>
      {children ?? <p className="text-sm text-gray-900">{value != null && value !== '' ? value : empty}</p>}
    </div>
  )
}
