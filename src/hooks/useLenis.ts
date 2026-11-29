import { useEffect } from 'react'
import Lenis from '@studio-freight/lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function useLenis() {
  useEffect(() => {
    // 实例化 Lenis
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    })

    // 🚀 最关键的一步：把 Lenis 的滚动事件同步给 ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update)

    // 🚀 把 Lenis 的动画循环交给 GSAP 的 ticker，防止两边打架
    const updateTicker = (time: number) => {
      lenis.raf(time * 1000)
    }
    
    gsap.ticker.add(updateTicker)
    gsap.ticker.lagSmoothing(0)

    // 清理函数
    return () => {
      gsap.ticker.remove(updateTicker)
      lenis.destroy()
    }
  }, [])
}