import type { ReactNode } from "react"

type PageTitleProps = {
  kicker?: ReactNode
  children: ReactNode
  aside?: ReactNode
}

export const PageTitle = ({ kicker, children, aside }: PageTitleProps) => (
  <header className="flex flex-wrap items-end justify-between gap-4 py-8">
    <div>
      {kicker ? (
        <p className="text-primary mb-1 text-xs font-black tracking-[0.2em] uppercase">
          {kicker}
        </p>
      ) : null}
      <h1 className="font-heading text-4xl font-black tracking-tight uppercase italic sm:text-6xl">
        {children}
      </h1>
    </div>
    {aside}
  </header>
)
