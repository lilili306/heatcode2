import { useEffect, useRef } from 'react'
import gsap from 'gsap'

const ITEM_DATA = [
  { id: '01', x: 0, y: 558, w: 311 },
  { id: '02', x: 308, y: 435, w: 600 },
  { id: '03', x: 499, y: 546, w: 653 },
  { id: '04', x: 1055, y: 573, w: 600 },
  { id: '05', x: 1385, y: 514, w: 539 },
  { id: '06', x: 1772, y: 423, w: 148 },
  { id: '07', x: 477, y: 330, w: 716 },
  { id: '08', x: 0, y: 390, w: 576 },
  { id: '09', x: 987, y: 260, w: 785 },
  { id: '10', x: 66, y: 111, w: 762 },
  { id: '11', x: 1030, y: 134, w: 890 },
  { id: '12', x: 1544, y: 143, w: 376 },
  { id: '13', x: 0, y: 93, w: 264 },
  { id: '14', x: 0, y: 135, w: 429 },
  { id: '15', x: 0, y: 0, w: 333 },
  { id: '16', x: 150, y: 0, w: 600 },
  { id: '17', x: 1039, y: 0, w: 494 },
  { id: '18', x: 1320, y: 0, w: 600 },
  { id: '19', x: 742, y: 0, w: 609 },
  { id: '20', x: 779, y: 0, w: 710 },
  { id: '21', x: 490, y: 0, w: 497 },
  { id: '22', x: 1709, y: 0, w: 212 },
]

const BATCH_1_CENTER = ['01', '02', '03', '04', '07', '12', '05', '06'] 
const BATCH_2_SPREAD = ['08', '09', '10', '11', '14'] 
const BATCH_3_EDGE = ['13', '15', '16', '17', '18', '19', '20', '21', '22'] 
const PINNED_ITEMS = ['01', '02', '03', '04', '05']

interface LoadingProps {
  onComplete: () => void
  onIntroStart: () => void // 🚀 新增：通知 Home 开始入场
}

export default function Loading({ onComplete, onIntroStart }: LoadingProps) {
  const counterRef = useRef<HTMLSpanElement>(null)
  const itemsRef = useRef<(HTMLImageElement | null)[]>([])
  const loaderRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null) 

  useEffect(() => {
    const counter = counterRef.current
    const overlay = overlayRef.current
    const items = itemsRef.current
    if (!counter || !overlay) return

    const ctx = gsap.context(() => {
      
      gsap.set(items, { opacity: 0 })

      PINNED_ITEMS.forEach(id => {
        const index = ITEM_DATA.findIndex(d => d.id === id)
        if (items[index]) {
          gsap.set(items[index], { opacity: 1 })
        }
      })

      gsap.set(overlay, { yPercent: 100 }) 

      const tl = gsap.timeline()

      // ================= 第一批 =================
      BATCH_1_CENTER.forEach((id, index) => {
        if (PINNED_ITEMS.includes(id)) return

        const item = items[ITEM_DATA.findIndex(d => d.id === id)]
        if (!item) return
        
        gsap.set(item, { y: -500, rotation: 0 })
        
        tl.to(item, {
          y: 0,
          opacity: 1,
          duration: 0.5, 
          delay: index * 0.08, 
          ease: 'power2.out' 
        }, 0)
      })

      const batch1FinishTime = (BATCH_1_CENTER.length - 1) * 0.08 + 0.5

      // ================= 第二批 =================
      BATCH_2_SPREAD.forEach((id, index) => {
        const data = ITEM_DATA.find(d => d.id === id)
        const item = items[ITEM_DATA.findIndex(d => d.id === id)]
        if (!item || !data) return

        const centerX = 960 
        const centerY = 450 - 50 
        
        const stackOffsets = [
          { x: -60,  y: 0,    rot: -5 },  
          { x: 60,   y: 0,    rot: 5 },   
          { x: -120, y: -80,  rot: -15 }, 
          { x: 120,  y: -80,  rot: 15 },  
          { x: 0,    y: -150, rot: 0 },   
        ]
        
        const offset = stackOffsets[index] || { x: 0, y: 0, rot: 0 }
        const targetLeft = centerX - (data.w / 2) + offset.x
        const targetTop = centerY - (data.w / 2) + offset.y

        gsap.set(item, { 
          left: targetLeft, 
          top: targetTop - 800, 
          scale: 1.2, 
          opacity: 0,
          rotation: () => gsap.utils.random(-10, 10)
        })
        
        const startDelay = batch1FinishTime - 1.2 + (index * 0.2)

        tl.to(item, {
          top: targetTop, 
          opacity: 1,
          scale: 1,
          rotation: offset.rot, 
          duration: 0.5, 
          delay: startDelay,
          ease: 'power2.in' 
        }, 0)

        tl.to(item, {
          scale: 0.95,
          duration: 0.1,
          delay: startDelay + 0.5,
          ease: 'power1.out'
        }, 0)

        const finalRotateDir = data.x < centerX ? -20 : 20;
        
        tl.to(item, {
          left: data.x,
          top: data.y,
          scale: 1,
          rotation: finalRotateDir,
          duration: 0.5, 
          delay: startDelay + 0.5 + 0.3, 
          ease: 'power2.out' 
        }, 0)

        tl.to(item, {
          rotation: 0,
          duration: 0.2,
          delay: startDelay + 0.5 + 0.3 + 0.5,
          ease: 'power1.out'
        }, 0)
      })

      const lastBatch2Delay = batch1FinishTime + (BATCH_2_SPREAD.length - 1) * 0.2
      const batch2FinishTime = lastBatch2Delay + 0.5 + 0.3 + 0.5 + 0.2

      // ================= 第三批 =================
      BATCH_3_EDGE.forEach((id, index) => {
        const data = ITEM_DATA.find(d => d.id === id)
        const item = items[ITEM_DATA.findIndex(d => d.id === id)]
        if (!item || !data) return

        gsap.set(item, { 
          left: data.x,
          top: data.y,
          y: -800, 
          scale: 1.3, 
          opacity: 0,
          rotation: () => gsap.utils.random(-45, 45)
        })

        tl.to(item, {
          y: 0,
          opacity: 1,
          scale: 1,
          rotation: 0,
          duration: 0.6,
          delay: batch2FinishTime - 3.0 + (index * 0.08),
          ease: 'power2.out' 
        }, 0)
      })

      // ================= 数字滚动 =================
      const counterObj = { val: 0 }
      tl.to(counterObj, {
        val: 100, 
        duration: 1.5, 
        ease: 'none',
        onUpdate: () => { counter.innerText = Math.round(counterObj.val) + '%' }
      }, 0) 

      // ================= 遮罩退场 =================
     tl.to(overlay, {
        yPercent: 0,
        duration: 0.7, 
        ease: 'power4.out'
      }, "+=0.1") 

      tl.set(items, { opacity: 0 })
      tl.set(counter, { opacity: 0 })
      tl.set(loaderRef.current, { backgroundColor: 'transparent' })

      // 🚀 就是这里：遮罩往上飞之前，向全网广播
      tl.call(() => {
        window.dispatchEvent(new Event('startHomeAnimation'))
      })

      tl.to(overlay, {
        yPercent: -100,
        duration: 1, 
        ease: 'power2.in',
      })
      
      tl.call(() => {
        onComplete()
      })

    }, loaderRef)

    return () => ctx.revert()
  }, [onComplete, onIntroStart])

  return (
    <div 
      ref={loaderRef}
      style={{
        position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
        zIndex: 9998, backgroundColor: '#FDF5E6', overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}
    >
      <div 
        style={{
          position: 'relative',
          width: '1920px', 
          height: '900px',
          transform: 'scale(var(--scale))', 
          flexShrink: 0
        }}
        ref={(el) => {
          if (!el) return;
          const scale = Math.max(window.innerWidth / 1920, window.innerHeight / 900);
          el.style.setProperty('--scale', scale.toString());
        }}
      >
        {ITEM_DATA.map((item, i) => (
          <img
            key={item.id}
            ref={el => { itemsRef.current[i] = el }}
            src={`/images/Item-${item.id}.png`}
            alt={`item-${item.id}`}
            style={{
              position: 'absolute',
              left: `${item.x}px`,   
              top: `${item.y}px`,    
              width: `${item.w}px`,  
              height: 'auto',
              display: 'block',
            }}
          />
        ))}
      </div>

      <span 
        ref={counterRef}
        style={{
          position: 'absolute', zIndex: 10,
          fontSize: 'clamp(100px, 14vw, 280px)',
          fontFamily: "'Gloock', serif", color: '#E93D1E',
          top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
        }}
      >
        0%
      </span>

      <div 
        ref={overlayRef}
        style={{
          position: 'fixed',
          top: 0, left: 0, width: '100vw', height: '100vh',
          backgroundColor: '#E93D1E',
          zIndex: 9999,
        }}
      />
    </div>
  )
}