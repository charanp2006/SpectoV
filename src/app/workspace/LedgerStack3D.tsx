import { useEffect, useRef } from 'react'
import type { Mesh } from 'three'

function LedgerStack3D() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let disposed = false
    let cleanup = () => {}

    async function setup() {
      const THREE = await import('three')
      const host = mountRef.current
      if (disposed || !host) return
      const hostElement: HTMLDivElement = host

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40)
      camera.position.set(0, 0, 7.8)

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      })
      renderer.setClearColor(0x000000, 0)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.domElement.setAttribute('aria-hidden', 'true')
      hostElement.appendChild(renderer.domElement)

      const group = new THREE.Group()
      group.rotation.set(-0.46, 0.58, 0.05)
      scene.add(group)

      const paperMaterial = new THREE.MeshBasicMaterial({
        color: 0xfff6e7,
        opacity: 0.06,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
      const edgeMaterial = new THREE.LineBasicMaterial({
        color: 0xfff6e7,
        opacity: 0.34,
        transparent: true,
      })
      const ruleMaterial = new THREE.LineBasicMaterial({
        color: 0xfff6e7,
        opacity: 0.18,
        transparent: true,
      })
      const accentMaterial = new THREE.LineBasicMaterial({
        color: 0xde6a55,
        opacity: 0.95,
        transparent: true,
      })

      const sheetGeometry = new THREE.PlaneGeometry(3.5, 2.2)

      for (let index = 0; index < 4; index += 1) {
        const sheet = new THREE.Group()
        sheet.position.set(0, index * 0.055 - 0.08, index * 0.21 - 0.3)

        const paper = new THREE.Mesh(sheetGeometry, paperMaterial)
        sheet.add(paper)

        const border = new THREE.LineSegments(
          new THREE.EdgesGeometry(sheetGeometry),
          index === 0 ? accentMaterial : edgeMaterial,
        )
        border.position.z = 0.002
        sheet.add(border)

        const rulePoints: number[] = []
        for (let row = 0; row < 5; row += 1) {
          const y = 0.62 - row * 0.29
          rulePoints.push(-1.28, y, 0.004, 0.92, y, 0.004)
        }
        const rules = new THREE.LineSegments(
          new THREE.BufferGeometry().setAttribute(
            'position',
            new THREE.Float32BufferAttribute(rulePoints, 3),
          ),
          ruleMaterial,
        )
        sheet.add(rules)

        group.add(sheet)
      }

      const seal = new THREE.Group()
      seal.position.set(1.04, -0.66, 0.68)

      const sealDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.44, 0.44, 0.035, 48),
        new THREE.MeshBasicMaterial({
          color: 0xde6a55,
          opacity: 0.16,
          transparent: true,
          depthWrite: false,
        }),
      )
      sealDisc.rotation.x = Math.PI / 2
      seal.add(sealDisc)

      const sealRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.44, 0.016, 6, 48),
        accentMaterial,
      )
      seal.add(sealRing)

      const sealTick = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(-0.17, -0.02, 0.04),
          new THREE.Vector3(-0.02, 0.14, 0.04),
          new THREE.Vector3(0.23, -0.16, 0.04),
        ]),
        accentMaterial,
      )
      seal.add(sealTick)
      group.add(seal)

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      let animationFrame = 0
      let inView = true
      let startedAt = performance.now()

      function drawStatic() {
        renderer.render(scene, camera)
      }

      function tick(now: number) {
        if (disposed || !inView) {
          animationFrame = 0
          return
        }

        const elapsed = (now - startedAt) * 0.001
        group.rotation.y = 0.58 + Math.sin(elapsed * 0.42) * 0.1
        group.rotation.x = -0.46 + Math.cos(elapsed * 0.31) * 0.04
        group.position.y = Math.sin(elapsed * 0.5) * 0.055
        seal.position.y = -0.66 + Math.sin(elapsed * 0.8) * 0.035

        renderer.render(scene, camera)
        animationFrame = window.requestAnimationFrame(tick)
      }

      function start() {
        if (reducedMotion.matches || animationFrame) return
        startedAt = performance.now()
        animationFrame = window.requestAnimationFrame(tick)
      }

      function stop() {
        if (!animationFrame) return
        window.cancelAnimationFrame(animationFrame)
        animationFrame = 0
      }

      function resize() {
        const width = Math.max(hostElement.clientWidth, 1)
        const height = Math.max(hostElement.clientHeight, 1)
        camera.aspect = width / height
        camera.updateProjectionMatrix()
        renderer.setSize(width, height, false)
        if (reducedMotion.matches) drawStatic()
      }

      const resizeObserver = new ResizeObserver(resize)
      resizeObserver.observe(hostElement)
      resize()

      const visibilityObserver = new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting
          if (inView) start()
          else stop()
        },
        { threshold: 0.05 },
      )
      visibilityObserver.observe(hostElement)

      if (reducedMotion.matches) drawStatic()
      else start()

      function handleMotionPreference() {
        if (reducedMotion.matches) {
          stop()
          group.rotation.set(-0.46, 0.58, 0.05)
          group.position.y = 0
          seal.position.y = -0.66
          drawStatic()
        } else {
          start()
        }
      }

      reducedMotion.addEventListener('change', handleMotionPreference)

      cleanup = () => {
        stop()
        reducedMotion.removeEventListener('change', handleMotionPreference)
        resizeObserver.disconnect()
        visibilityObserver.disconnect()
        scene.traverse((object) => {
          const mesh = object as Mesh
          if (mesh.geometry) mesh.geometry.dispose()
          const material = mesh.material
          if (Array.isArray(material)) {
            material.forEach((item) => item.dispose())
          } else if (material) {
            material.dispose()
          }
        })
        renderer.dispose()
        renderer.domElement.remove()
      }
    }

    setup().catch(() => {
      mountRef.current?.classList.add('is-unavailable')
    })

    return () => {
      disposed = true
      cleanup()
    }
  }, [])

  return <div className="ledger-3d" ref={mountRef} aria-hidden="true" />
}

export default LedgerStack3D
