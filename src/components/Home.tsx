import { useRef, useEffect, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useMouseParallax } from '../hooks/useMouseParallax'
import CylinderLabel from '../components/CylinderLabel'

gsap.registerPlugin(ScrollTrigger)

const PRODUCTS = [
  { id: '72', img: '/images/Bottle-72.png', label: '/images/Label-72.jpg' },
  { id: '12', img: '/images/Bottle-12.png', label: '/images/Label-12.jpg' },
  { id: '36', img: '/images/Bottle-36.png', label: '/images/Label-36.jpg' },
  { id: '45', img: '/images/Bottle-45.png', label: '/images/Label-45.jpg' },
  { id: '52', img: '/images/Bottle-52.png', label: '/images/Label-52.jpg' },
  { id: '65', img: '/images/Bottle-65.png', label: '/images/Label-65.jpg' },
]

const SCROLL_DISTANCE = 5600 

export default function Home() {
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLImageElement>(null)
  const logoRef = useRef<HTMLImageElement>(null)
  const turntableRef = useRef<HTMLImageElement>(null)
  
  const bottleRef0 = useRef<HTMLDivElement>(null)
  const bottleRef1 = useRef<HTMLDivElement>(null)
  const bottleRef2 = useRef<HTMLDivElement>(null)
  const bottleRef3 = useRef<HTMLDivElement>(null)
  const bottleRef4 = useRef<HTMLDivElement>(null)
  const bottleRef5 = useRef<HTMLDivElement>(null)

  const [isEntered, setIsEntered] = useState(false)

  useMouseParallax({
    turntable: turntableRef,
    centerBottle: bottleRef1, 
    sideBottles: [bottleRef0, bottleRef2, bottleRef3, bottleRef4, bottleRef5],
  })

  useEffect(() => {
    const handleIntro = () => setIsEntered(true)
    window.addEventListener('startHomeAnimation', handleIntro)
    return () => window.removeEventListener('startHomeAnimation', handleIntro)
  }, [])

  useEffect(() => {
    if (!isEntered) return
    const tl = gsap.timeline()
    tl.fromTo(textRef.current, { y: 400, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out' }, 0.2)
    tl.fromTo(logoRef.current, { y: 250, opacity: 0 }, { y: 0, opacity: 1, duration: 1.0, ease: 'back.out(1.2)' }, 0.8)
  }, [isEntered])

  useEffect(() => {
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
      console.log("滚轮触发区高度:", document.body.scrollHeight); // 方便你在控制台确认高度是否撑开
    }, 500);

    const ctx = gsap.context(() => {
      const bottles = gsap.utils.toArray<HTMLElement>('.bottle-item')
      
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: scrollAreaRef.current,
          start: 'top top',
          end: `+=${SCROLL_DISTANCE}`,
          scrub: 1,
          invalidateOnRefresh: true,
          pinSpacing: false, 
        }
      })

      const totalSteps = 7
      const centerSequence = [1, 2, 3, 4, 5, 0, 1]

      for (let step = 0; step < totalSteps; step++) {
        const currentCenterIndex = centerSequence[step]

        bottles.forEach((bottle, index) => {
          let offset = index - currentCenterIndex
          if (offset > 2.5) offset -= 6
          if (offset < -2.5) offset += 6

          let x = 0
          let scale = 1
          let rotate = 0
          let opacity = 1
          let zIndex = 1

          if (offset === 0) {
            x = 0; scale = 1; rotate = 0; zIndex = 3; opacity = 1;
          } else if (offset === -1) {
            x = -500; scale = 0.8; rotate = -15; zIndex = 2; opacity = 1;
          } else if (offset === 1) {
            x = 500; scale = 0.8; rotate = 15; zIndex = 2; opacity = 1;
          } else {
            x = offset < 0 ? -1500 : 1500; 
            scale = 0.5; opacity = 0; zIndex = 1;
          }

          tl.to(bottle, {
            x, scale, rotate, opacity, zIndex,
            duration: 1,
            ease: 'power2.inOut',
          }, step)
        })
      }
    }, pinRef)

    return () => {
      clearTimeout(timer)
      ctx.revert()
    }
  }, [])

  return (
    // 🚀 终极暴力撑开法：用 paddingBottom 代替 height 计算
    <div 
      ref={scrollAreaRef} 
      style={{ 
        position: 'relative', 
        width: '100vw', 
        height: '100vh',
        paddingBottom: `${SCROLL_DISTANCE}px`, // 🚀 强行增加底部内边距撑开滚动条
        boxSizing: 'content-box' 
      }}
    >
      <div 
        ref={pinRef}
        style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          width: '100vw', 
          height: '100vh', 
          backgroundColor: '#FDF3EA', 
          fontFamily: 'sans-serif' 
        }}
      >
        <header style={{ position: 'absolute', top: 0, left: 0, width: '100%', padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', zIndex: 10, boxSizing: 'border-box' }}>
          <button style={{ width: '110px', height: '40px', borderRadius: '30px', border: '1px solid #762530', backgroundColor: 'transparent', color: '#762530', fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: '15px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '30px', zIndex: 20 }}>
            SHOP
          </button>
          <div style={{ position: 'absolute', bottom: '30px', left: '40px', right: '40px', height: '1px', backgroundColor: 'rgba(118, 37, 48, 0.2)', zIndex: 1 }} />
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', zIndex: 10 }}>
            <img ref={logoRef} src="/images/logo.svg" alt="HeatCode Logo" style={{ height: '100px', width: 'auto', objectFit: 'contain', opacity: 0 }} />
            <p style={{ margin: '10px 0 0 0', fontFamily: 'Inter, sans-serif', fontSize: '20px', color: '#762530', letterSpacing: '1px', backgroundColor: '#FDF3EA', padding: '0 20px', position: 'relative' }}>
              FIND YOUR HEAT!
            </p>
          </div>
          <button style={{ width: '110px', height: '40px', borderRadius: '30px', border: '1px solid #762530', backgroundColor: 'transparent', color: '#762530', fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: '15px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '30px', zIndex: 20 }}>
            MENU
          </button>
        </header>

        <img ref={textRef} src="/images/Circular-Text.svg" alt="Circular Text" style={{ position: 'absolute', top: '75%', left: '50%', transform: 'translate(-50%, -50%)', width: '900px', zIndex: 30, pointerEvents: 'none', opacity: 0 }} />
        <img ref={turntableRef} src="/images/Turntable-shape.png" alt="Turntable Shape" style={{ position: 'absolute', top: '70%', left: '50%', transform: 'translate(-50%, -50%)', width: '1400px', zIndex: 20, pointerEvents: 'none' }} />

        <div 
          style={{ position: 'absolute', top: '57%', left: '50%', transform: 'translate(-50%, -50%)', width: '100vw', height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 40, pointerEvents: 'none' }}
        >
          {PRODUCTS.map((product, index) => {
            let initialX = 0
            let initialScale = 1
            let initialRotate = 0
            let initialOpacity = 1

            if (index === 0) {
              initialX = -500; initialScale = 0.8; initialRotate = -15; initialOpacity = 1;
            } else if (index === 1) {
              initialX = 0; initialScale = 1; initialRotate = 0; initialOpacity = 1;
            } else if (index === 2) {
              initialX = 500; initialScale = 0.8; initialRotate = 15; initialOpacity = 1;
            } else {
              initialX = index < 3 ? -1500 : 1500; 
              initialScale = 0.5; initialOpacity = 0;
            }

            const refs = [bottleRef0, bottleRef1, bottleRef2, bottleRef3, bottleRef4, bottleRef5]
            const currentRef = refs[index]

            return (
              <div 
                key={product.id} 
                className="bottle-item"
                style={{ 
                  position: 'absolute', 
                  transform: `translateX(${initialX}px) scale(${initialScale}) rotate(${initialRotate}deg)`,
                  opacity: initialOpacity,
                  zIndex: index === 1 ? 3 : (index === 0 || index === 2) ? 2 : 1,
                }}
              >
                <div 
                  ref={currentRef}
                  style={{ position: 'relative', width: '360px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                >
                  <img 
                    src={product.img} 
                    alt={`Bottle ${product.id}`} 
                    style={{ width: '100%', height: 'auto', display: 'block' }} 
                  />
                  
                  <div style={{ 
                    position: 'absolute', 
                    top: '29%', 
                    left: '50%', 
                    transform: 'translateX(-50%)', 
                    zIndex: 2,
                    pointerEvents: 'none'
                  }}>
                    <CylinderLabel 
                      labelSrc={product.label} 
                      width={370} 
                      height={260} 
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div style={{ position: 'absolute', bottom: '40px', width: '100%', textAlign: 'center', zIndex: 50 }}>
          <p style={{ fontSize: '12px', letterSpacing: '2px', color: '#FDF3EA', margin: 0, fontWeight: 'bold' }}>SCORRI PER SCOPRIRE</p>
        </div>
      </div>
    </div>
  )
}