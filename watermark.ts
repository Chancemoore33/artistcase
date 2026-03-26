/**
 * Utility functions for adding logo watermark to videos/images
 */

export interface WatermarkOptions {
  logoSize?: number
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
  opacity?: number
}

/**
 * Adds the Artistcase logo as a watermark to a canvas element
 */
export function addWatermarkToCanvas(
  canvas: HTMLCanvasElement,
  logoSvg: string,
  options: WatermarkOptions = {}
): void {
  const {
    logoSize = 40,
    position = 'top-right',
    opacity = 0.8,
  } = options

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // Create an image from the SVG
  const img = new Image()
  img.onload = () => {
    const x = position.includes('right')
      ? canvas.width - logoSize - 16
      : 16
    const y = position.includes('bottom')
      ? canvas.height - logoSize - 16
      : 16

    ctx.globalAlpha = opacity
    ctx.drawImage(img, x, y, logoSize, logoSize)
    ctx.globalAlpha = 1.0
  }
  img.src = 'data:image/svg+xml;base64,' + btoa(logoSvg)
}

/**
 * Gets the logo SVG string for watermarking
 */
export function getLogoWatermarkSvg(size: number = 40): string {
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="briefcaseGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#9333ea" />
          <stop offset="30%" stop-color="#7e22ce" />
          <stop offset="60%" stop-color="#c084fc" />
          <stop offset="100%" stop-color="#f0abfc" />
        </linearGradient>
        <linearGradient id="innerTriangleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ec4899" />
          <stop offset="100%" stop-color="#f472b6" />
        </linearGradient>
      </defs>
      <rect x="15" y="25" width="70" height="60" rx="8" ry="8" fill="url(#briefcaseGradient)" />
      <path d="M 30 25 Q 50 15 70 25" stroke="url(#briefcaseGradient)" stroke-width="6" fill="none" stroke-linecap="round" />
      <rect x="18" y="28" width="64" height="54" rx="6" ry="6" fill="rgba(0, 0, 0, 0.1)" />
      <polygon points="50,40 30,70 70,70" fill="white" />
      <polygon points="50,50 38,68 62,68" fill="url(#innerTriangleGradient)" />
    </svg>
  `.trim()
}
