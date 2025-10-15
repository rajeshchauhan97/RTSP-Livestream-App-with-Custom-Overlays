import React, { useRef, useEffect, useState, useCallback } from 'react'
import Hls from 'hls.js'
import { streamApi } from '../api/overlayApi' // Import your API

const VideoPlayer = ({ streamUrl, overlays = [], onError, onStreamTypeChange }) => {
  // Ensure overlays is always an array
  const safeOverlays = Array.isArray(overlays) ? overlays : []
  
  // Then use safeOverlays in your map functions
  const uniqueOverlays = safeOverlays.filter((overlay, index, self) => 
    index === self.findIndex(o => o._id === overlay._id)
  )

  const videoRef = useRef(null)
  const hlsRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [streamType, setStreamType] = useState('')
  const [convertedHlsUrl, setConvertedHlsUrl] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  // Enhanced stream type detection
  const detectStreamType = useCallback((url) => {
    if (!url) return 'unknown'
    
    const urlLower = url.toLowerCase()
    if (urlLower.includes('.m3u8')) return 'hls'
    if (urlLower.includes('.mp4') || urlLower.includes('.webm')) return 'mp4'
    if (urlLower.startsWith('rtsp://')) return 'rtsp'
    if (urlLower.startsWith('http://') || urlLower.startsWith('https://')) return 'http'
    return 'unknown'
  }, [])

  // Check if RTSP URL is valid (not placeholder)
  const isValidRtspUrl = useCallback((url) => {
    const placeholderUrls = [
      'rtsp://your-rtsp-stream-here',
      'rtsp://example.com',
      'rtsp://placeholder'
    ]
    return !placeholderUrls.includes(url.toLowerCase()) && 
           url.startsWith('rtsp://') && 
           url.length > 20
  }, [])

  // Convert RTSP to HLS via backend - UPDATED to use new endpoint
  const convertRtspToHls = useCallback(async (rtspUrl) => {
    try {
      setIsLoading(true)
      setHasError(false)
      setErrorMessage('')
      
      // Validate RTSP URL first
      if (!isValidRtspUrl(rtspUrl)) {
        throw new Error('Please enter a real RTSP URL. Click "RTSP Test Stream" for a working example.')
      }
      
      // Use the new convertRtsp endpoint from your API
      const result = await streamApi.convertRtsp(rtspUrl)
      
      if (result.success) {
        // Use the HLS URL provided by backend
        const hlsStreamUrl = result.hls_url // Direct URL from response
        setConvertedHlsUrl(hlsStreamUrl)
        return hlsStreamUrl
      } else {
        throw new Error(result.error || 'RTSP conversion failed')
      }
    } catch (error) {
      console.error('RTSP conversion error:', error)
      setHasError(true)
      setErrorMessage(error.message)
      onError?.(error.message)
      return null
    }
  }, [onError, isValidRtspUrl])

  // Load HLS stream with HLS.js
  const loadHlsStream = useCallback((video, url) => {
    return new Promise((resolve, reject) => {
      const hls = new Hls({
        enableWorker: false,
        lowLatencyMode: true,
        backBufferLength: 90,
        debug: false,
        maxBufferLength: 30,
        maxMaxBufferLength: 60
      })
      
      hlsRef.current = hls
      
      hls.loadSource(url)
      hls.attachMedia(video)
      
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setIsLoading(false)
        setHasError(false)
        resolve()
      })
      
      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              hls.startLoad()
              break
            case Hls.ErrorTypes.MEDIA_ERROR:
              hls.recoverMediaError()
              break
            default:
              reject(new Error(`HLS fatal error: ${data.details}`))
              break
          }
        }
      })
    })
  }, [])

  // Load native HLS (for Safari)
  const loadNativeHls = useCallback((video, url) => {
    return new Promise((resolve, reject) => {
      video.src = url
      video.addEventListener('loadeddata', () => {
        setIsLoading(false)
        setHasError(false)
        resolve()
      })
      video.addEventListener('error', () => {
        reject(new Error('Native HLS loading failed'))
      })
    })
  }, [])

  // Load direct video (MP4, WebM, etc.)
  const loadDirectVideo = useCallback((video, url) => {
    return new Promise((resolve, reject) => {
      video.src = url
      video.crossOrigin = "anonymous"
      
      video.addEventListener('loadeddata', () => {
        setIsLoading(false)
        setHasError(false)
        resolve()
      })
      
      video.addEventListener('error', (e) => {
        reject(new Error(`Video loading failed: ${e.target.error?.message || 'Unknown error'}`))
      })
      
      // Fallback if loadeddata doesn't fire
      setTimeout(() => {
        if (video.readyState >= 2) {
          setIsLoading(false)
          setHasError(false)
          resolve()
        }
      }, 3000)
    })
  }, [])

  // Load video stream based on type
  const loadVideoStream = useCallback(async (video, url, type) => {
    try {
      console.log(`Loading ${type} stream:`, url)
      
      if (type === 'hls' && Hls.isSupported()) {
        await loadHlsStream(video, url)
      } else if (type === 'hls' && !Hls.isSupported()) {
        await loadNativeHls(video, url)
      } else {
        await loadDirectVideo(video, url)
      }
    } catch (error) {
      console.error('Stream loading error:', error)
      setIsLoading(false)
      setHasError(true)
      setErrorMessage(error.message)
      onError?.(error.message)
    }
  }, [onError, loadHlsStream, loadNativeHls, loadDirectVideo])

  // Initialize video stream
  const initializeStream = useCallback(async () => {
    const video = videoRef.current
    if (!video || !streamUrl) return

    setIsLoading(true)
    setHasError(false)
    setErrorMessage('')
    setConvertedHlsUrl('')

    // Detect stream type
    const detectedType = detectStreamType(streamUrl)
    setStreamType(detectedType)
    onStreamTypeChange?.(detectedType)

    // Clear previous source
    video.src = ''
    if (hlsRef.current) {
      hlsRef.current.destroy()
      hlsRef.current = null
    }

    // Handle RTSP streams
    if (detectedType === 'rtsp') {
      // Show immediate feedback for placeholder URLs
      if (!isValidRtspUrl(streamUrl)) {
        setIsLoading(false)
        setHasError(true)
        setErrorMessage('Please use a real RTSP URL. Click "RTSP Test Stream" for a working example.')
        return
      }

      const hlsUrl = await convertRtspToHls(streamUrl)
      if (hlsUrl) {
        // Successfully converted to HLS, now load it
        await loadVideoStream(video, hlsUrl, 'hls')
      }
    } else {
      // Direct load for MP4/HLS
      await loadVideoStream(video, streamUrl, detectedType)
    }
  }, [streamUrl, detectStreamType, convertRtspToHls, loadVideoStream, isValidRtspUrl, onStreamTypeChange])

  useEffect(() => {
    initializeStream()
  }, [initializeStream])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy()
      }
    }
  }, [])

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return

    if (isPlaying) {
      video.pause()
      setIsPlaying(false)
    } else {
      video.play()
        .then(() => {
          setIsPlaying(true)
        })
        .catch(error => {
          console.error('Play failed:', error)
          setHasError(true)
          setErrorMessage('Playback failed - click the video to play')
        })
    }
  }

  const getPositionStyle = (position) => {
    const positions = {
      'top-left': { top: '10px', left: '10px' },
      'top-right': { top: '10px', right: '10px' },
      'bottom-left': { bottom: '10px', left: '10px' },
      'bottom-right': { bottom: '10px', right: '10px' },
      'center': { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }
    }
    return positions[position] || positions['top-left']
  }

  const getSizeStyle = (size) => {
    const sizes = {
      'small': { fontSize: '12px', padding: '4px 8px' },
      'medium': { fontSize: '14px', padding: '8px 16px' },
      'large': { fontSize: '18px', padding: '12px 20px' }
    }
    return sizes[size] || sizes['medium']
  }

  const handleSwitchToMp4 = () => {
    const mp4Url = 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
    if (window.confirm('Switch to MP4 demo stream?')) {
      window.location.href = window.location.origin + window.location.pathname + '?stream=' + encodeURIComponent(mp4Url)
    }
  }

  const handleTryWorkingRtsp = () => {
    const workingRtsp = 'rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov'
    if (window.confirm('Switch to working RTSP test stream?')) {
      window.location.href = window.location.origin + window.location.pathname + '?stream=' + encodeURIComponent(workingRtsp)
    }
  }

  // Safe overlay rendering with fallback for missing properties
  const renderOverlay = (overlay) => {
    const safeOverlay = {
      _id: overlay._id || overlay.id || `overlay-${Math.random()}`,
      content: overlay.content || 'Overlay',
      position: overlay.position || 'top-left',
      size: overlay.size || 'medium',
      backgroundColor: overlay.backgroundColor || 'rgba(0,0,0,0.7)',
      textColor: overlay.textColor || '#ffffff'
    }

    return (
      <div
        key={safeOverlay._id}
        className="overlay"
        style={{
          ...getPositionStyle(safeOverlay.position),
          ...getSizeStyle(safeOverlay.size),
          backgroundColor: safeOverlay.backgroundColor,
          color: safeOverlay.textColor,
          position: 'absolute',
          zIndex: 10
        }}
      >
        {safeOverlay.content}
      </div>
    )
  }

  return (
    <div className="video-player-container">
      <div className="video-wrapper">
        <video
          ref={videoRef}
          controls
          className="video-element"
          style={{ display: hasError ? 'none' : 'block' }}
          playsInline
          webkit-playsinline="true"
        />
        
        {isLoading && (
          <div className="video-message">
            <div className="loading-spinner">🔄</div>
            <div>
              {streamType === 'rtsp' ? 'Converting RTSP to HLS...' : 'Loading stream...'}
            </div>
          </div>
        )}
        
        {hasError && (
          <div className="video-message error">
            <div className="error-icon">❌</div>
            <div className="error-text">
              {errorMessage || (
                streamType === 'rtsp' 
                  ? "RTSP stream conversion failed"
                  : "Failed to load video stream"
              )}
            </div>
            
            <div style={{ marginTop: '15px', display: 'flex', gap: '10px', flexDirection: 'column' }}>
              <button 
                className="btn switch-btn"
                onClick={handleSwitchToMp4}
                style={{
                  background: '#007bff',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '5px',
                  cursor: 'pointer'
                }}
              >
                🎬 Switch to MP4 Demo
              </button>

              {streamType === 'rtsp' && (
                <button 
                  className="btn"
                  onClick={handleTryWorkingRtsp}
                  style={{
                    background: '#28a745',
                    color: 'white',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '5px',
                    cursor: 'pointer'
                  }}
                >
                  🔧 Try Working RTSP Test Stream
                </button>
              )}
            </div>

            {streamType === 'rtsp' && (
              <div className="solution" style={{ marginTop: '15px', textAlign: 'left' }}>
                <strong>RTSP Solutions:</strong>
                <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                  <li>Use the "RTSP Test Stream" above for a working example</li>
                  <li>Ensure your RTSP camera/stream is accessible</li>
                  <li>Check that backend RTSP conversion service is running</li>
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Safe Overlays Rendering */}
        {!hasError && uniqueOverlays.map(renderOverlay)}

        {/* Custom Play Button */}
        {!isLoading && !hasError && !isPlaying && (
          <div className="play-overlay">
            <button className="btn play-btn-large" onClick={togglePlay}>
              ▶️ Click to Play
            </button>
          </div>
        )}
      </div>
      
      {/* Stream info debug */}
      {process.env.NODE_ENV === 'development' && (
        <div className="stream-info" style={{ 
          fontSize: '12px', 
          color: '#666', 
          marginTop: '10px',
          padding: '5px',
          background: '#f5f5f5',
          borderRadius: '3px'
        }}>
          <strong>Debug:</strong> Type: {streamType} | 
          URL: {streamUrl} | 
          Converted: {convertedHlsUrl ? 'Yes' : 'No'} |
          HLS Supported: {Hls.isSupported().toString()} |
          Valid RTSP: {streamType === 'rtsp' ? isValidRtspUrl(streamUrl).toString() : 'N/A'}
        </div>
      )}
    </div>
  )
}

export default VideoPlayer