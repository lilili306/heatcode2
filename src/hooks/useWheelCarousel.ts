import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function useWheelCarousel(triggerRef: React.RefObject<HTMLElement | null>) {
  // 这个进度值从 0 到 5（因为有 5 次切换）
  const progressRef = useRef({ value: 0 })

  useEffect(() => {
    const el = triggerRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      // 创建一个空动画，利用 scrub 绑定滚动进度
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: '+=3000', // 🚀 3000px 滚动距离，均分给 5 次切换，每次 600px
          pin: true,     // 固定产品展示区域
          scrub: 1,      // 平滑跟手
          onUpdate: (self) => {
            // 🚀 核心：算出当前的连续进度（0 到 5，比如 2.3 代表正在从第2组切到第3组）
            progressRef.current.value = self.progress * 5
          }
        }
      })
      
      // 必须给时间线加点东西，scrub 才能生效
      tl.to({}, { duration: 1 })
    }, triggerRef)

    return () => ctx.revert()
  }, [triggerRef])

  return progressRef
}