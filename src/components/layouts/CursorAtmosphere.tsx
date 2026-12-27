import { useEffect, useRef, useState } from "react"

export function CursorAtmosphere() {
  const glowRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)")
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")

    const updateCapability = () => setEnabled(finePointer.matches && !reducedMotion.matches)
    updateCapability()

    finePointer.addEventListener("change", updateCapability)
    reducedMotion.addEventListener("change", updateCapability)
    return () => {
      finePointer.removeEventListener("change", updateCapability)
      reducedMotion.removeEventListener("change", updateCapability)
    }
  }, [])

  useEffect(() => {
    if (!enabled) return

    let frame = 0
    let pointerX = -100
    let pointerY = -100

    const move = (event: PointerEvent) => {
      pointerX = event.clientX
      pointerY = event.clientY
      if (frame) return

      frame = window.requestAnimationFrame(() => {
        if (glowRef.current) {
          glowRef.current.style.transform = `translate3d(${pointerX - 180}px, ${pointerY - 180}px, 0)`
        }
        if (ringRef.current) {
          ringRef.current.style.transform = `translate3d(${pointerX - 12}px, ${pointerY - 12}px, 0)`
        }
        frame = 0
      })
    }

    const press = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return

      const target = event.target as HTMLElement
      const interactive = target.closest<HTMLElement>("button, [role='button'], [type='checkbox'], a")
      if (interactive) {
        const rect = interactive.getBoundingClientRect()
        const ripple = document.createElement("span")
        ripple.className = "liquid-ripple"
        ripple.style.left = `${event.clientX - rect.left}px`
        ripple.style.top = `${event.clientY - rect.top}px`
        const computed = window.getComputedStyle(interactive).position
        if (computed === "static") interactive.style.position = "relative"
        interactive.appendChild(ripple)
        ripple.addEventListener("animationend", () => ripple.remove(), { once: true })
      }

      ringRef.current?.animate(
        [
          { transform: `translate3d(${pointerX - 12}px, ${pointerY - 12}px, 0) scale(1)`, opacity: 0.7 },
          { transform: `translate3d(${pointerX - 22}px, ${pointerY - 22}px, 0) scale(1.8)`, opacity: 0 },
        ],
        { duration: 420, easing: "cubic-bezier(.2,.75,.25,1)" },
      )
    }

    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("pointerdown", press, { passive: true })
    return () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerdown", press)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <>
      <div ref={glowRef} aria-hidden="true" className="pointer-glow" />
      <div ref={ringRef} aria-hidden="true" className="pointer-ring" />
    </>
  )
}
