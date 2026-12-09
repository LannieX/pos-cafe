import { useSyncExternalStore } from "react"

const desktopQuery = "(min-width: 1024px)"

function subscribe(callback: () => void) {
  const media = window.matchMedia(desktopQuery)
  media.addEventListener("change", callback)
  return () => media.removeEventListener("change", callback)
}

function isBelowDesktop() {
  return !window.matchMedia(desktopQuery).matches
}

export function useIsMobile() {
  return useSyncExternalStore(subscribe, isBelowDesktop, () => false)
}
