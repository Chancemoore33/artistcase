/**
 * Touch gesture utilities for TikTok-style swipe navigation
 */

export interface TouchPosition {
  x: number
  y: number
}

export interface SwipeDirection {
  direction: 'up' | 'down' | 'left' | 'right' | null
  distance: number
}

export const useSwipeGesture = (
  onSwipeUp: () => void,
  onSwipeDown: () => void,
  threshold = 50
) => {
  let touchStart: TouchPosition | null = null
  let touchEnd: TouchPosition | null = null

  const minSwipeDistance = threshold

  const onTouchStart = (e: React.TouchEvent) => {
    touchEnd = null
    touchStart = {
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
    }
  }

  const onTouchMove = (e: React.TouchEvent) => {
    touchEnd = {
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
    }
  }

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return

    const distanceX = touchStart.x - touchEnd.x
    const distanceY = touchStart.y - touchEnd.y
    const isLeftSwipe = distanceX > minSwipeDistance
    const isRightSwipe = distanceX < -minSwipeDistance
    const isUpSwipe = distanceY > minSwipeDistance
    const isDownSwipe = distanceY < -minSwipeDistance

    // Prioritize vertical swipes
    if (isUpSwipe && Math.abs(distanceY) > Math.abs(distanceX)) {
      onSwipeUp()
    } else if (isDownSwipe && Math.abs(distanceY) > Math.abs(distanceX)) {
      onSwipeDown()
    }

    touchStart = null
    touchEnd = null
  }

  return {
    onTouchStart,
    onTouchMove,
    onTouchEnd,
  }
}

export default useSwipeGesture
