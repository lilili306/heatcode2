'use client'

import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'

interface CylinderLabelProps {
  labelSrc: string
  width?: number
  height?: number
}

export default function CylinderLabel({
  labelSrc,
  width = 370,
  height = 260,
}: CylinderLabelProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let isMounted = true
    let currentRotation = 0
    let offscreenCanvas: HTMLCanvasElement | null = null
    let animationFrameId: number | null = null

    const dpr = window.devicePixelRatio || 1
    const renderDpr = Math.max(dpr, 2)
    
    canvas.width = width * renderDpr
    canvas.height = height * renderDpr

    const img = new Image()
    img.src = labelSrc

    const draw = () => {
      if (!isMounted || !offscreenCanvas) return

      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.scale(renderDpr, renderDpr)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'

      const actualContentWidth = Math.min(width * 0.9, width)
      const contentStartX = (width - actualContentWidth) / 2
      
      // 旋转偏移
      const offsetPx = (currentRotation / 360) * actualContentWidth
      const curvatureFactor = 0.85

      for (let x = 0; x < width; x++) {
        if (x < contentStartX || x > contentStartX + actualContentWidth) continue;

        const xNorm = ((x - contentStartX) / actualContentWidth) * 2 - 1
        
        // 透视挤压映射
        const mappedXNorm = Math.sign(xNorm) * Math.pow(Math.abs(xNorm), 1 + (1 - curvatureFactor))
        
        // 基准位置 + 偏移量
        let baseSourceX = (mappedXNorm * 0.5 + 0.5) * actualContentWidth
        let finalX = baseSourceX - offsetPx
        
        // 无限循环
        finalX = ((finalX % actualContentWidth) + actualContentWidth) % actualContentWidth

        const absoluteSourceX = contentStartX + finalX

        ctx.save()
        ctx.beginPath()
        ctx.rect(x, 0, 1.5, height)
        ctx.clip()

        ctx.drawImage(
          offscreenCanvas,
          absoluteSourceX * renderDpr, 0, 1 * renderDpr, height * renderDpr,
          x, 0, 1.5, height
        )
        ctx.restore()
      }

      // 🌟 光影全部移除，只保留边缘羽化让两侧不显得生硬
      const fadeWidth = 0.08 
      
      ctx.globalCompositeOperation = 'destination-in'
      const maskGradient = ctx.createLinearGradient(contentStartX, 0, contentStartX + actualContentWidth, 0)
      maskGradient.addColorStop(0, 'rgba(0,0,0,0)')       
      maskGradient.addColorStop(fadeWidth, 'rgba(0,0,0,1)')    
      maskGradient.addColorStop(1 - fadeWidth, 'rgba(0,0,0,1)')    
      maskGradient.addColorStop(1, 'rgba(0,0,0,0)')       
      
      ctx.fillStyle = maskGradient
      ctx.fillRect(contentStartX, 0, actualContentWidth, height)
      ctx.globalCompositeOperation = 'source-over'
    }

    img.onload = () => {
      if (!isMounted) return
      
      offscreenCanvas = document.createElement('canvas')
      offscreenCanvas.width = width * 3 * renderDpr
      offscreenCanvas.height = height * renderDpr
      const offCtx = offscreenCanvas.getContext('2d')
      if (!offCtx) return
      
      offCtx.scale(renderDpr, renderDpr)
      offCtx.imageSmoothingEnabled = true
      offCtx.imageSmoothingQuality = 'high'

      const cropRatio = 0.55 
      const sourceWidth = img.width * cropRatio
      const sourceStartX = (img.width - sourceWidth) / 2
      const drawHeight = height
      const drawWidth = sourceWidth * (height / img.height)
      const actualContentWidth = Math.min(width * 0.9, drawWidth)
      const contentStartX = (width - actualContentWidth) / 2

      for (let i = 0; i < 3; i++) {
        offCtx.drawImage(
          img,
          sourceStartX, 0, sourceWidth, img.height,
          contentStartX + (width * i), 0, actualContentWidth, drawHeight
        )
      }

      draw()
    }

    const handleMouseEnter = () => {
      if (!offscreenCanvas) return
      currentRotation = 0 
      const proxy = { rotation: 0 }
      gsap.killTweensOf(proxy)
      
      gsap.to(proxy, {
        rotation: 360,
        duration: 1.5,
        ease: 'power2.inOut',
        onUpdate: () => {
          currentRotation = proxy.rotation
          if (!animationFrameId) {
            animationFrameId = requestAnimationFrame(() => {
              animationFrameId = null
              draw()
            })
          }
        },
        onComplete: () => {
          currentRotation = 0
          draw()
        }
      })
    }

    const container = containerRef.current
    if (container) {
      container.addEventListener('mouseenter', handleMouseEnter)
    }

    return () => {
      isMounted = false
      if (container) {
        container.removeEventListener('mouseenter', handleMouseEnter)
      }
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId)
      }
      gsap.killTweensOf({ rotation: currentRotation })
    }
  }, [labelSrc, width, height])

  return (
    <div
      ref={containerRef}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        position: 'relative',
        pointerEvents: 'auto' 
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
    </div>
  )
}