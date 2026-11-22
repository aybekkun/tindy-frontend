import { useSyncExternalStore } from "react"

const QUERY = "(hover: hover) and (pointer: fine)"

function subscribe(callback: () => void) {
  const mql = window.matchMedia(QUERY)
  mql.addEventListener("change", callback)
  return () => mql.removeEventListener("change", callback)
}

function getSnapshot() {
  return window.matchMedia(QUERY).matches
}

function getServerSnapshot() {
  return false
}

/** Returns true only on desktop/pointer devices that support true hover. */
export function useCanHover() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
