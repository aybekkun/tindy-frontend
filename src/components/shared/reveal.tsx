import { type HTMLMotionProps, m } from "framer-motion"

import { useReducedMotion } from "@/hooks/use-reduced-motion"

interface RevealProps extends HTMLMotionProps<"div"> {
  delay?: number
  y?: number
}

export function Reveal({
  delay = 0,
  y = 24,
  children,
  ...props
}: RevealProps) {
  const reduceMotion = useReducedMotion()

  return (
    <m.div
      initial={reduceMotion ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      {...props}
    >
      {children}
    </m.div>
  )
}
