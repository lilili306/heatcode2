import { useEffect } from 'react'
import gsap from 'gsap'

interface ParallaxTargets {
  turntable: React.RefObject<HTMLElement | null>
  centerBottle: React.RefObject<HTMLElement | null>
  sideBottles: React.RefObject<HTMLElement | null>[] 
}

export function useMouseParallax(targets: ParallaxTargets) {
  useEffect(() => {
    const { turntable, centerBottle, sideBottles } = targets
    if (!turntable.current || !centerBottle.current) return

    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0
    if (isTouchDevice) return

    // 底座动作
    const ttX = gsap.quickTo(turntable.current, 'x', { duration: 1, ease: 'power3.out' })
    const ttY = gsap.quickTo(turntable.current, 'y', { duration: 1, ease: 'power3.out' })
    
    // 中央瓶子动作
    const cX = gsap.quickTo(centerBottle.current, 'x', { duration: 1, ease: 'power3.out' })
    const cY = gsap.quickTo(centerBottle.current, 'y', { duration: 1, ease: 'power3.out' })

    // 🚀 筛选出真正存在于 DOM 中的侧边瓶子，并生成动画实例
    const validSideActions = sideBottles.map((ref, index) => {
      if (!ref.current) return null
      
      return {
        x: gsap.quickTo(ref.current, 'x', { duration: 1, ease: 'power3.out' }),
        y: gsap.quickTo(ref.current, 'y', { duration: 1, ease: 'power3.out' }),
        // 为了美观，我们可以让最外侧的瓶子飘得更远一点
        intensity: index % 2 === 0 ? 60 : 45 
      }
    }).filter(Boolean) // 过滤掉 null

    const handleMouseMove = (e: MouseEvent) => {
      const xOffset = (e.clientX / window.innerWidth - 0.5) * 2
      const yOffset = (e.clientY / window.innerHeight - 0.5) * 2

      ttX(xOffset * 30); ttY(yOffset * 20)
      cX(xOffset * 40); cY(yOffset * 25)

      // 🚀 驱动所有两侧瓶子
      validSideActions.forEach(action => {
        if (action) {
          // 根据强度偏移
          action.x(xOffset * action.intensity)
          action.y(yOffset * (action.intensity * 0.6))
        }
      })
    }

    const handleMouseLeave = () => {
      ttX(0); ttY(0)
      cX(0); cY(0)
      validSideActions.forEach(action => {
        if (action) { action.x(0); action.y(0) }
      })
    }

    window.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseleave', handleMouseLeave)
    }
  // 💡 依赖项改成 sideBottles.length，防止每次渲染都重新绑定事件
  }, [targets.turntable, targets.centerBottle, targets.sideBottles.length])
}