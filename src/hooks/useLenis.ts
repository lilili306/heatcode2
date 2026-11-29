import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function useLenis() {
  useEffect(() => {
    // 初始化 Lenis
    const lenis = new Lenis({
      duration: 1.2,          // 滚动时长
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // 丝滑的缓动曲线
      smoothWheel: true,
    })

    // 🚀 核心绑定 1：当 Lenis 滚动时，同步更新 ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update)

    // 🚀 核心绑定 2：让 GSAP 的 ticker 驱动 Lenis，保证帧率一致
    const tickerUpdate = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(tickerUpdate)

    // 🚀 核心绑定 3：关闭 GSAP 的延迟平滑，完全交由 Lenis 控制
    gsap.ticker.lagSmoothing(0)

    // 清理函数，防止内存泄漏
    return () => {
      lenis.destroy()
      gsap.ticker.remove(tickerUpdate)
    }
  }, [])
}