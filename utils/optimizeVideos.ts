// Video optimization utilities for mobile

export const optimizeVideoElement = (video: HTMLVideoElement) => {
  // Optimize video for mobile performance
  video.setAttribute('playsinline', 'true')
  video.setAttribute('webkit-playsinline', 'true')
  video.setAttribute('x5-playsinline', 'true')
  video.setAttribute('x5-video-player-type', 'h5')
  video.setAttribute('x5-video-player-fullscreen', 'true')
  video.setAttribute('x5-video-orientation', 'portrait')
  
  // Reduce quality on mobile for better performance
  if (window.innerWidth < 768) {
    video.setAttribute('preload', 'none')
  } else {
    video.setAttribute('preload', 'metadata')
  }
}

export const loadVideoOnIntersection = (
  video: HTMLVideoElement,
  src: string,
  options?: IntersectionObserverInit
) => {
  if (!('IntersectionObserver' in window)) {
    video.src = src
    return
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          if (!video.src) {
            video.src = src
            video.load()
          }
          observer.unobserve(video)
        }
      })
    },
    {
      rootMargin: '50px',
      threshold: 0.1,
      ...options,
    }
  )

  observer.observe(video)

  return () => observer.disconnect()
}

export const pauseVideosNotInView = () => {
  const videos = document.querySelectorAll('video')
  videos.forEach((video) => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting && !video.paused) {
            video.pause()
          }
        })
      },
      { threshold: 0.1 }
    )
    observer.observe(video)
  })
}
