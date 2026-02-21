import { useRef, useEffect } from 'react'
import gsap from 'gsap'
import Dock from './Dock'
import './Hero.css'

function Hero() {
  const sectionRoot = useRef<HTMLElement>(null)
  const line1El = useRef<HTMLSpanElement>(null)
  const line2El = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lines = [line1El.current, line2El.current].filter(Boolean) as HTMLSpanElement[]

    if (lines.length === 0) {
      return
    }

    if (prefersReduced) {
      gsap.set(lines, { autoAlpha: 1, y: 0, filter: 'blur(0px)' })
      return
    }

    if (!sectionRoot.current) return

    const ctx = gsap.context(() => {
      gsap.set(lines, { autoAlpha: 0, y: 40, filter: 'blur(8px)' })

      gsap.to(lines, {
        y: 0,
        autoAlpha: 1,
        filter: 'blur(0px)',
        duration: 0.9,
        stagger: 0.14,
        ease: 'power3.out',
        delay: 0.2,
        overwrite: true,
      })
    }, sectionRoot.current)

    return () => {
      ctx.revert()
    }
  }, [])

  return (
    <section ref={sectionRoot} className="relative flex h-[80vh] w-full overflow-hidden justify-center align-center">
      {/* Content */}
      <div className="hero-container relative z-10 flex h-auto w-auto items-center justify-center gap-16 p-16">
        {/* Left column */}
        <div className="flex w-full shrink-0 flex-col items-center gap-6">
          <div className="heading-wrapper flex flex-col items-center gap-6 w-full desktop:w-[700px]">
            <h1
              className="hero-heading font-['Overused_Grotesk',sans-serif] text-[40px] md:text-[64px] desktop:text-[92px] leading-[1.1] font-normal text-center"
            >
              <span ref={line1El} className="headline-line text-center">Eliminate Your AI Frustrations &amp;</span>
              <br />
              <span ref={line2El} className="headline-line text-center">Focus on What Matters</span>
            </h1>
            <p className="text-md leading-relaxed tracking-[0.54px] text-white text-center">
              Multi-AI platform solutions designed for modern companies.
            </p>
          </div>
          <a
            href="#"
            className="rounded-full bg-white px-10 py-5 text-base font-bold text-[#1c1c1e] backdrop-blur-[12.5px] hover:bg-neutral-100"
          >
            Explore Our Solutions
          </a>
        </div>
      </div>
      <Dock />
    </section>
  )
}

export default Hero
