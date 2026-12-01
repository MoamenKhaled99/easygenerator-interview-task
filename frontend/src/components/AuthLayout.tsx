import type { ReactNode } from 'react'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
  /** Rendered under the card, e.g. the link to the other auth page. */
  footer?: ReactNode
}

/** Centered card shell shared by the sign-in and sign-up pages. */
export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-12 dark:from-slate-950 dark:to-slate-900">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-6">
            <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              {title}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>
          {children}
        </div>

        {footer ? (
          <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
            {footer}
          </p>
        ) : null}
      </div>
    </div>
  )
}
