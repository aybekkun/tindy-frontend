export interface ToolSeoFaqItem {
  q: string
  a: string
}

export interface ToolSeoSpecItem {
  label: string
  value: string
}

export interface ToolSeoGuideProps {
  headingId: string
  title: string
  description: string
  specs?: readonly ToolSeoSpecItem[]
  faqs: readonly ToolSeoFaqItem[]
}

export function ToolSeoGuide({
  headingId,
  title,
  description,
  specs,
  faqs,
}: ToolSeoGuideProps) {
  return (
    <section
      aria-labelledby={headingId}
      className="mt-14 border-t border-border pt-10 sm:pt-12"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <h2
            id={headingId}
            className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
          >
            {title}
          </h2>

          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>

          {specs && specs.length > 0 ? (
            <dl className="space-y-2.5 border-t border-border pt-4 text-sm">
              {specs.map((item) => (
                <div
                  key={item.label}
                  className="flex items-baseline justify-between gap-4"
                >
                  <dt className="font-medium text-foreground">{item.label}</dt>
                  <dd className="text-right text-muted-foreground">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        <div className="divide-y divide-border rounded-3xl border border-border bg-card px-6 shadow-[var(--shadow-card)] lg:col-span-7">
          {faqs.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-foreground sm:text-lg">
                <span>{item.q}</span>
                <span
                  aria-hidden="true"
                  className="font-mono text-lg text-muted-foreground group-open:hidden"
                >
                  +
                </span>
                <span
                  aria-hidden="true"
                  className="hidden font-mono text-lg text-brand group-open:inline"
                >
                  -
                </span>
              </summary>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
