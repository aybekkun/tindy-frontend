import { cn } from "cn"

import { BlurFade } from "@/components/magicui/blur-fade"

const SEGMENTS: { text: string; accent?: boolean }[] = [
  { text: "Tindy", accent: true },
  { text: " — образовательная платформа с " },
  { text: "вечным доступом", accent: true },
  { text: " к урокам и материалам. Проходи " },
  { text: "практические тесты", accent: true },
  { text: " и получай официальный " },
  { text: "QR-сертификат", accent: true },
  { text: " после 100% завершения курса." },
]

export function Manifesto() {
  return (
    <section className="page-container py-16 sm:py-28">
      <BlurFade>
        <p className="max-w-5xl font-display text-[clamp(1.65rem,1.1rem+2.3vw,3.1rem)] leading-[1.18] font-medium tracking-[-0.03em] text-foreground">
          {SEGMENTS.map((segment, index) => (
            <span
              key={index}
              className={cn(segment.accent ? "text-brand" : "text-foreground/90")}
            >
              {segment.text}
            </span>
          ))}
        </p>
      </BlurFade>
    </section>
  )
}
