interface AlertProps {
  /** Multi-line messages (e.g. an array of validation errors) are supported. */
  message: string
  tone?: 'error' | 'info'
}

/** Inline banner for server-side errors and notices. */
export function Alert({ message, tone = 'error' }: AlertProps) {
  const tones = {
    error:
      'border-red-200 bg-red-50 text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200',
    info: 'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-900/50 dark:bg-indigo-950/40 dark:text-indigo-200',
  } as const

  return (
    <div
      role="alert"
      className={`whitespace-pre-line rounded-lg border px-3.5 py-2.5 text-sm ${tones[tone]}`}
    >
      {message}
    </div>
  )
}
