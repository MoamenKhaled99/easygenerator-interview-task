import { Spinner } from './Spinner'

/** Full-screen loading state used while the session is being resolved. */
export function PageLoader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500 dark:bg-slate-950 dark:text-slate-400">
      <Spinner size={28} label={label} />
    </div>
  )
}
