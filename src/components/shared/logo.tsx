import { cn } from "cn"

interface LogoProps {
  className?: string
  color?: string
}

export function Logo({
  className = "size-8",
  color = "fill-primary",
}: LogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width="32"
      height="32"
      fill="none"
      className={cn(className)}
      aria-hidden="true"
    >
      <rect
        x="6.5"
        y="22"
        width="20"
        height="5.5"
        rx="1.5"
        className="fill-primary-foreground/85"
      />
      <path
        className={color}
        d="M9 2.5H25C26.6569 2.5 28 3.84315 28 5.5V20C28 21.3807 26.8807 22.5 25.5 22.5H9C7.89543 22.5 7 23.3954 7 24.5C7 25.6046 7.89543 26.5 9 26.5H26.5C27.3284 26.5 28 27.1716 28 28C28 28.8284 27.3284 29.5 26.5 29.5H9C6.23858 29.5 4 27.2614 4 24.5V7.5C4 4.73858 6.23858 2.5 9 2.5Z"
      />
      <line
        x1="8.5"
        y1="3.5"
        x2="8.5"
        y2="21.5"
        className="stroke-primary-foreground/20"
        strokeWidth="1.25"
      />
      <path
        d="M12 12.75L15.6 16.35L23 8.95"
        className="stroke-primary-foreground"
        strokeWidth="2.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
