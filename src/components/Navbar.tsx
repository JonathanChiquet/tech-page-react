import { useRef, useLayoutEffect } from 'react'
import gsap from 'gsap'
import logo from '../assets/logo.svg'

const NAV_LINKS = ["About", "Services", "Resources"]

function Navbar() {
  const navRef = useRef<HTMLElement>(null)
  const logoEl = useRef<HTMLAnchorElement>(null)
  const linkEls = useRef<(HTMLAnchorElement | null)[]>([])
  const ctaEl = useRef<HTMLAnchorElement>(null)

  useLayoutEffect(() => {
    const links = linkEls.current.filter(Boolean) as HTMLAnchorElement[]
    const allTargets = [navRef.current, logoEl.current, ...links, ctaEl.current].filter(Boolean)

    if (allTargets.length === 0) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      gsap.set(allTargets, { autoAlpha: 1, y: 0, filter: 'blur(0px)' })
      return
    }

    if (!navRef.current) return

    const ctx = gsap.context(() => {
      gsap.set(allTargets, { autoAlpha: 0 })

      const tl = gsap.timeline({ defaults: { ease: 'power2.out', overwrite: true } })

      tl.to(navRef.current, {
        autoAlpha: 1,
        duration: 0.4,
      })

      tl.fromTo(logoEl.current, {
        autoAlpha: 0, y: 10, filter: 'blur(4px)',
      }, {
        autoAlpha: 1, y: 0, filter: 'blur(0px)',
        duration: 0.5,
      }, '-=0.2')

      tl.fromTo(links, {
        autoAlpha: 0, y: 8, filter: 'blur(4px)',
      }, {
        autoAlpha: 1, y: 0, filter: 'blur(0px)',
        duration: 0.45,
        stagger: 0.08,
      }, '-=0.25')

      tl.fromTo(ctaEl.current, {
        autoAlpha: 0, y: 12, filter: 'blur(4px)',
      }, {
        autoAlpha: 1, y: 0, filter: 'blur(0px)',
        duration: 0.5,
      }, '-=0.2')
    }, navRef.current)

    return () => {
      ctx.revert()
    }
  }, [])

  return (
    <nav ref={navRef} className="bg-transparent px-16 py-6">
      <div className="flex items-center justify-between">
        <a ref={logoEl} href="/" className="inline-block will-change-[transform,filter] w-full">
          <img src={logo} alt="Logo" className="h-[30px] w-[220px]" />
        </a>

        <div className="hidden desktop:flex items-center gap-20 text-base font-medium text-white">
          {NAV_LINKS.map((label, i) => (
            <a
              key={label}
              ref={(el) => { linkEls.current[i] = el }}
              href={`#${label.toLowerCase()}`}
              className="hover:text-neutral-300 will-change-[transform,filter]"
            >
              {label}
            </a>
          ))}
        </div>

        <div className='btn-wrapper w-full flex justify-end'>
          <a
            ref={ctaEl}
            href="#contact"
            className="inline-block rounded-full bg-white px-10 py-5 text-base font-bold text-neutral-900 hover:bg-neutral-100 will-change-[transform,filter]"
          >
            Contact
          </a>
        </div>
      </div>
    </nav>
  )
}

export default Navbar