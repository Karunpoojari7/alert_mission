import React, { useEffect, useRef } from 'react'

export default function BackgroundCanvas() {
  const starRef = useRef<HTMLCanvasElement>(null)
  const neuralRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const starCanvas = starRef.current
    const neuralCanvas = neuralRef.current
    if (!starCanvas || !neuralCanvas) return

    const sctx = starCanvas.getContext('2d')
    const nctx = neuralCanvas.getContext('2d')
    if (!sctx || !nctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let frameId: number
    let isActive = true

    // --- Layer 1 Specification (180 Static Stars) ---
    const stars: any[] = []
    const initStars = () => {
      stars.length = 0
      for (let i = 0; i < 180; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 1.2 + 0.3,
          offset: Math.random() * Math.PI * 2
        })
      }
    }

    // --- Layer 2 Specification (40 Dynamic Particles) ---
    const particles: any[] = []
    const initParticles = () => {
      particles.length = 0
      for (let i = 0; i < 40; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.6, // ±0.3px magnitude approx
          vy: (Math.random() - 0.5) * 0.6,
          size: 1.5
        })
      }
    }

    // --- Layer 3: Meteorites (Falling Stars) ---
    const meteors: any[] = []
    const createMeteor = () => {
      if (meteors.length > 3) return
      meteors.push({
        x: Math.random() * width,
        y: -20,
        len: Math.random() * 100 + 50,
        v: Math.random() * 5 + 3,
        angle: Math.PI / 4 + (Math.random() - 0.5) * 0.2
      })
    }

    const handleResize = () => {
      width = window.innerWidth; height = window.innerHeight
      starCanvas.width = width; starCanvas.height = height
      neuralCanvas.width = width; neuralCanvas.height = height
      initStars()
    }

    // --- Unified Render Loop ---
    const render = () => {
      if (!isActive) return
      const time = Date.now()

      // Layer 1: Stars
      sctx.clearRect(0, 0, width, height)
      for (const s of stars) {
        const alpha = 0.2 + 0.6 * Math.abs(Math.sin(time * 0.015 + s.offset))
        sctx.fillStyle = `rgba(180, 220, 255, ${alpha})`
        sctx.beginPath(); sctx.arc(s.x, s.y, s.size, 0, Math.PI * 2); sctx.fill()
      }

      // Layer 3 Implementation (Meteor Streaks)
      if (Math.random() < 0.01) createMeteor()
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i]
        m.x += Math.cos(m.angle) * m.v
        m.y += Math.sin(m.angle) * m.v
        
        const grad = sctx.createLinearGradient(m.x, m.y, m.x - Math.cos(m.angle) * m.len, m.y - Math.sin(m.angle) * m.len)
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.8)')
        grad.addColorStop(1, 'rgba(29, 233, 182, 0)')
        
        sctx.strokeStyle = grad; sctx.lineWidth = 1.5; sctx.beginPath()
        sctx.moveTo(m.x, m.y); sctx.lineTo(m.x - Math.cos(m.angle) * m.len, m.y - Math.sin(m.angle) * m.len)
        sctx.stroke()
        
        if (m.y > height + 100 || m.x > width + 100) meteors.splice(i, 1)
      }

      // Layer 2: Neural Net (Enhanced)
      nctx.clearRect(0, 0, width, height)
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = width; if (p.x > width) p.x = 0
        if (p.y < 0) p.y = height; if (p.y > height) p.y = 0

        const pulse = 0.3 + 0.2 * Math.sin(time * 0.003 + i)
        nctx.fillStyle = `rgba(29, 233, 182, ${pulse})`
        nctx.beginPath(); nctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); nctx.fill()

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j]; const dx = p.x - p2.x; const dy = p.y - p2.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 140) {
            const opacity = 0.15 * (1 - (dist / 140))
            nctx.strokeStyle = `rgba(29, 233, 182, ${opacity})`
            nctx.lineWidth = 0.6; nctx.beginPath(); nctx.moveTo(p.x, p.y); nctx.lineTo(p2.x, p2.y); nctx.stroke()
          }
        }
      }

      frameId = requestAnimationFrame(render)
    }

    handleResize()
    initParticles()
    window.addEventListener('resize', handleResize)
    render()

    return () => {
      isActive = false
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: -1, pointerEvents: 'none', background: '#050810' }}>
      {/* 
          Separate Canvases for precision layering control 
          Layer 1 (z-index 0 locally) -> Stars
          Layer 2 (z-index 1 locally) -> Neural Web
      */}
      <canvas ref={starRef} style={{ position: 'absolute', inset: 0, zIndex: 0 }} />
      <canvas ref={neuralRef} style={{ position: 'absolute', inset: 0, zIndex: 1 }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 60%, rgba(20, 0, 40, 0.4))' }} />
    </div>
  )
}
