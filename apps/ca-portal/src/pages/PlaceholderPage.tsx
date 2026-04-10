import { useLocation } from 'react-router-dom'
import { Construction } from 'lucide-react'

export default function PlaceholderPage() {
  const location = useLocation()
  const name = location.pathname.split('/').filter(Boolean).pop() ?? 'Page'
  const title = name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, ' ')

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="h-14 w-14 rounded-xl bg-surface-3 border border-default flex items-center justify-center mb-4">
        <Construction className="h-6 w-6 text-tertiary" />
      </div>
      <h1 className="font-display text-2xl font-light tracking-tight mb-2">
        {title}
      </h1>
      <p className="text-sm text-secondary max-w-sm">
        This module is coming in the next phase. The foundation is ready — we just need to build the UI.
      </p>
    </div>
  )
}
