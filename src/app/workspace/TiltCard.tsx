import { useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

interface TiltCardProps {
  children: ReactNode
  className?: string
  maxTilt?: number
}

function TiltCard({ children, className = '', maxTilt = 6 }: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const card = cardRef.current
      if (!card) return
      const cardElement: HTMLDivElement = card

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
      const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
      if (reduced.matches || !finePointer.matches) return

      const rotateX = gsap.quickTo(cardElement, 'rotationX', {
        duration: 0.4,
        ease: 'power3.out',
      })
      const rotateY = gsap.quickTo(cardElement, 'rotationY', {
        duration: 0.4,
        ease: 'power3.out',
      })
      const lift = gsap.quickTo(cardElement, 'y', { duration: 0.4, ease: 'power3.out' })
      const scale = gsap.quickTo(cardElement, 'scale', {
        duration: 0.4,
        ease: 'power3.out',
      })

      function handleMove(event: PointerEvent) {
        const rect = cardElement.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width
        const y = (event.clientY - rect.top) / rect.height

        rotateX((0.5 - y) * maxTilt * 2)
        rotateY((x - 0.5) * maxTilt * 2)
        lift(-3)
        scale(1.012)
        cardElement.style.setProperty('--pointer-x', `${x * 100}%`)
        cardElement.style.setProperty('--pointer-y', `${y * 100}%`)
        cardElement.classList.add('is-tilting')
      }

      function handleLeave() {
        rotateX(0)
        rotateY(0)
        lift(0)
        scale(1)
        cardElement.style.setProperty('--pointer-x', '50%')
        cardElement.style.setProperty('--pointer-y', '50%')
        cardElement.classList.remove('is-tilting')
      }

      cardElement.addEventListener('pointermove', handleMove)
      cardElement.addEventListener('pointerleave', handleLeave)

      return () => {
        cardElement.removeEventListener('pointermove', handleMove)
        cardElement.removeEventListener('pointerleave', handleLeave)
      }
    },
    { scope: cardRef },
  )

  return (
    <div ref={cardRef} className={`tilt-card ${className}`.trim()}>
      <div className="tilt-card-inner">{children}</div>
    </div>
  )
}

export default TiltCard
