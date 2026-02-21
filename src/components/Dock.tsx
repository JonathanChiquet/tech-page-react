import { useRef, useLayoutEffect, useCallback } from 'react'
import gsap from 'gsap'

/* ── Magnification tuning knobs ─────────────────────────────────────
 *  MAX_SCALE    – peak scale on the hovered icon          (1.25 = +25%)
 *  MAX_LIFT     – peak vertical lift in px                (-10  = 10px up)
 *  RADIUS       – how far the effect reaches in px        (150  = ~2 icons)
 *  LERP_SPEED   – GSAP quickTo duration (lower = snappier)(0.25s)
 * ──────────────────────────────────────────────────────────────────── */
const MAX_SCALE = 1.25
const MAX_LIFT = -10
const RADIUS = 150
const LERP_SPEED = 0.25

const AI_PROVIDERS = [
  {
    name: 'OpenAI',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-full w-full">
        <path
          d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.68 4.466a5.998 5.998 0 0 0-3.998 2.9 6.049 6.049 0 0 0 .743 7.097 5.98 5.98 0 0 0 .516 4.911 6.051 6.051 0 0 0 6.51 2.9A5.985 5.985 0 0 0 12.95 24a6.044 6.044 0 0 0 5.776-4.466 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.742-7.097l.3.284Z"
          fill="white"
          fillOpacity="0.6"
        />
      </svg>
    ),
  },
  {
    name: 'Anthropic',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-full w-full">
        <path
          d="M13.827 3 21 21h-4.31L9.517 3h4.31Zm-7.654 0L3 10.5 6.173 21H10.3L3.127 3h2.846Z"
          fill="white"
          fillOpacity="0.6"
        />
      </svg>
    ),
  },
  {
    name: 'Gemini',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-full w-full">
        <path
          d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c1.85 0 3.58-.5 5.07-1.38A9.963 9.963 0 0 0 22 12c0-5.52-4.48-10-10-10Z"
          fill="white"
          fillOpacity="0.6"
        />
      </svg>
    ),
  },
  {
    name: 'Meta',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-full w-full">
        <path
          d="M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973a4.892 4.892 0 0 0 1.984 2.897c.71.474 1.573.681 2.49.681 1.26 0 2.377-.544 3.39-1.32.913-.702 1.75-1.646 2.533-2.724l.283-.39.283.39c.782 1.078 1.62 2.022 2.532 2.724 1.014.776 2.132 1.32 3.39 1.32.918 0 1.781-.207 2.491-.68a4.892 4.892 0 0 0 1.984-2.898c.14-.604.21-1.267.21-1.973 0-2.566-.703-5.24-2.044-7.303C18.668 5.31 16.953 4.03 14.985 4.03c-1.26 0-2.377.544-3.39 1.32a13.9 13.9 0 0 0-1.646 1.597 13.9 13.9 0 0 0-1.645-1.597c-1.014-.776-2.132-1.32-3.39-1.32Z"
          fill="white"
          fillOpacity="0.6"
        />
      </svg>
    ),
  },
  {
    name: 'Perplexity',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-full w-full">
        <path
          d="M6 2l6 5.037L18 2v7.4l4.8 3.6-4.8 4.764V22l-6-4.2L6 22v-4.236L1.2 13 6 9.4V2Z"
          fill="white"
          fillOpacity="0.6"
        />
      </svg>
    ),
  },
]

function Dock() {
  const containerRef = useRef<HTMLDivElement>(null)
  const logosRef = useRef<(HTMLDivElement | null)[]>([])
  const quickSetters = useRef<{ scale: gsap.QuickToFunc; y: gsap.QuickToFunc }[]>([])
  const reducedMotion = useRef(false)

  /* ── Magnification handler (no React re-renders) ─────────────── */
  const handleMouseMove = useCallback((e: MouseEvent) => {
    const container = containerRef.current
    const logos = logosRef.current
    const setters = quickSetters.current
    if (!container || setters.length === 0) return

    const rect = container.getBoundingClientRect()
    const mouseX = e.clientX - rect.left

    for (let i = 0; i < logos.length; i++) {
      const el = logos[i]
      if (!el) continue

      // Distance from cursor to icon center (horizontal only)
      const iconCenter = el.offsetLeft + el.offsetWidth / 2
      const dist = Math.abs(mouseX - iconCenter)

      // Cosine falloff: 1 at center → 0 at RADIUS, clamped
      const proximity = Math.max(0, 1 - dist / RADIUS)
      const falloff = proximity * proximity * (3 - 2 * proximity) // smoothstep

      setters[i].scale(1 + (MAX_SCALE - 1) * falloff)
      setters[i].y(MAX_LIFT * falloff)
    }
  }, [])

  const handleMouseLeave = useCallback(() => {
    const setters = quickSetters.current
    for (let i = 0; i < setters.length; i++) {
      setters[i].scale(1)
      setters[i].y(0)
    }
  }, [])

  useLayoutEffect(() => {
    const container = containerRef.current
    const logos = logosRef.current.filter(Boolean) as HTMLDivElement[]

    if (!container || logos.length === 0) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    reducedMotion.current = prefersReduced

    if (prefersReduced) {
      gsap.set(container, { autoAlpha: 1, scaleX: 1 })
      gsap.set(logos, { autoAlpha: 1, y: 0 })
      return
    }

    const ctx = gsap.context(() => {
      // ── Entrance animation ──────────────────────────────────
      gsap.set(container, { autoAlpha: 1, scaleX: 0, transformOrigin: '50% 50%' })
      gsap.set(logos, { autoAlpha: 0, y: 10 })

      const tl = gsap.timeline({ delay: 0.3 })

      tl.to(container, {
        scaleX: 1,
        duration: 0.7,
        ease: 'power3.out',
      })

      tl.to(
        logos,
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.1,
          ease: 'back.out(1.4)',
        },
        '-=0.15',
      )

      // ── Build quickTo setters (one per icon, per property) ──
      quickSetters.current = logos.map((el) => ({
        scale: gsap.quickTo(el, 'scale', { duration: LERP_SPEED, ease: 'power2.out' }),
        y: gsap.quickTo(el, 'y', { duration: LERP_SPEED, ease: 'power2.out' }),
      }))

      // ── Attach pointer listeners directly on the DOM ────────
      container.addEventListener('mousemove', handleMouseMove)
      container.addEventListener('mouseleave', handleMouseLeave)
    }, container)

    return () => {
      container.removeEventListener('mousemove', handleMouseMove)
      container.removeEventListener('mouseleave', handleMouseLeave)
      ctx.revert()
    }
  }, [handleMouseMove, handleMouseLeave])

  return (
    <div
      ref={containerRef}
      className="invisible absolute bottom-8 left-1/2 z-20 -translate-x-1/2 flex items-end gap-6 rounded-full bg-black/80 px-10 py-5 backdrop-blur-sm cursor-pointer"
    >
      {AI_PROVIDERS.map((provider, i) => (
        <div
          key={provider.name}
          ref={(el) => {
            logosRef.current[i] = el
          }}
          className="h-10 w-10 shrink-0 will-change-transform"
          aria-label={provider.name}
        >
          {provider.icon}
        </div>
      ))}
    </div>
  )
}

export default Dock
