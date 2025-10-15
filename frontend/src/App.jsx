import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import VideoPlayer from './components/VideoPlayer'
import OverlayManager from './components/OverlayManager'
import LandingPage from './components/LandingPage'
import { checkBackendHealth, getOverlays } from './api/overlayApi'

// Main App Component (for /app route and all other routes)
function MainApp() {
  const location = useLocation()
  const navigate = useNavigate()
  const [currentStream, setCurrentStream] = useState('')
  const [overlays, setOverlays] = useState([])
  const [activeTab, setActiveTab] = useState('livestream')
  const [backendStatus, setBackendStatus] = useState('disconnected')
  const [loading, setLoading] = useState(true)

  const demoStreams = [
    {
      id: "1",
      name: "MP4 Demo Video (Recommended)",
      url: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      type: "MP4",
      reliable: true
    },
    {
      id: "2",
      name: "Big Buck Bunny (HLS)",
      url: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
      type: "HLS",
      reliable: false
    },
    {
      id: "3",
      name: "RTSP Test Stream (Working)",
      url: "rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov",
      type: "RTSP",
      reliable: false,
      note: "Real RTSP stream - will convert to HLS automatically"
    },
    {
      id: "4",
      name: "RTSP Stream (Your URL)",
      url: "rtsp://your-rtsp-stream-here",
      type: "RTSP",
      reliable: false,
      note: "Paste your RTSP URL above and click Connect Stream"
    }
  ]

  // Handle URL parameters for stream and tab
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search)
    const streamParam = searchParams.get('stream')
    const tabParam = searchParams.get('tab')
    const showOverlays = searchParams.get('showOverlays')
    
    // Handle stream parameter
    if (streamParam === 'demo') {
      setCurrentStream(demoStreams[0].url)
    } else if (streamParam) {
      setCurrentStream(decodeURIComponent(streamParam))
    } else {
      setCurrentStream(demoStreams[0].url)
    }
    
    // Handle tab parameter from navigation
    if (tabParam === 'overlays') {
      setActiveTab('overlays')
    } else if (tabParam === 'livestream') {
      setActiveTab('livestream')
    }
    
    // Handle showOverlays parameter
    if (showOverlays === 'true') {
      setActiveTab('overlays')
    }
    
    // Handle route-based navigation
    if (location.pathname === '/overlays' || location.pathname === '/management') {
      setActiveTab('overlays')
    } else if (location.pathname === '/stream' || location.pathname === '/rtsp-guide' || location.pathname === '/browser-support') {
      setActiveTab('livestream')
    }
  }, [location.search, location.pathname])

  useEffect(() => {
    initializeApp()
  }, [])

  const initializeApp = async () => {
    try {
      setLoading(true)
      
      // Check backend health
      const healthResult = await checkBackendHealth()
      setBackendStatus(healthResult.success ? 'connected' : 'disconnected')
      
      // Load overlays
      await loadOverlays()
      
    } catch (error) {
      console.error('App initialization failed:', error)
      setBackendStatus('disconnected')
    } finally {
      setLoading(false)
    }
  }

  const loadOverlays = async () => {
    try {
      const result = await getOverlays()
      console.log('Overlays API result:', result)
      
      // SAFE: Ensure overlays is always an array
      if (result.success && Array.isArray(result.data)) {
        setOverlays(result.data)
      } else if (result.success && result.data) {
        setOverlays([result.data])
      } else {
        setOverlays([])
      }
    } catch (error) {
      console.error('Failed to load overlays:', error)
      setOverlays([])
    }
  }

  const handleOverlayUpdate = () => {
    loadOverlays()
  }

  // Add Connect Stream functionality
  const handleConnectStream = () => {
    // Force VideoPlayer to reinitialize with the current stream URL
    setCurrentStream(currentStream => currentStream)
  }

  const handleGoToLanding = () => {
    navigate('/')
  }

  const handleCreateTestStream = async () => {
    // This would integrate with RTSP.me service
    alert('RTSP.me integration would create a test stream here. For now, use the working RTSP test stream above.')
  }

  // SAFE: Ensure overlays is array before mapping
  const safeOverlays = Array.isArray(overlays) ? overlays : []

  if (loading) {
    return (
      <div className="app">
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading LiveStream Pro...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">
          <i className="fas fa-broadcast-tower"></i>
          <h1>LiveStream <span>Pro</span></h1>
        </div>
        <div className="header-actions">
          <div className="connection-status">
            <span>Backend Status:</span>
            <span className={`status-badge ${backendStatus}`}>
              {backendStatus === 'connected' ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          <button 
            onClick={handleGoToLanding}
            className="btn btn-outline btn-sm"
          >
            <i className="fas fa-home"></i> Home
          </button>
        </div>
      </header>

      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'livestream' ? 'active' : ''}`}
          onClick={() => setActiveTab('livestream')}
        >
          📹 Live Stream
        </button>
        <button 
          className={`tab ${activeTab === 'overlays' ? 'active' : ''}`}
          onClick={() => setActiveTab('overlays')}
        >
          🎨 Manage Overlays
        </button>
      </div>

      {activeTab === 'livestream' && (
        <div className="main-content">
          <div className="video-section">
            <VideoPlayer 
              streamUrl={currentStream} 
              overlays={safeOverlays}
              onError={(error) => console.error('Video error:', error)}
            />
          </div>
          
          <div className="sidebar">
            <div className="card">
              <div className="card-header">
                <i className="fas fa-plug"></i>
                <h3>Connect to Video Stream</h3>
              </div>
              <div className="form-group">
                <label htmlFor="streamUrl">Stream URL</label>
                <input
                  type="text"
                  id="streamUrl"
                  className="form-control"
                  placeholder="Enter RTSP or HLS stream URL"
                  value={currentStream}
                  onChange={(e) => setCurrentStream(e.target.value)}
                />
              </div>
              <div className="form-actions">
                <button className="btn btn-primary" onClick={handleConnectStream}>
                  <i className="fas fa-play"></i> Connect Stream
                </button>
                <button className="btn btn-secondary" onClick={handleCreateTestStream}>
                  <i className="fas fa-wand-magic-sparkles"></i> Create Test Stream
                </button>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <i className="fas fa-video"></i>
                <h3>Try Working Demo Streams</h3>
              </div>
              <div className="demo-streams">
                {demoStreams.map((stream) => (
                  <div
                    key={stream.id}
                    className={`demo-stream ${currentStream === stream.url ? 'active' : ''}`}
                    onClick={() => setCurrentStream(stream.url)}
                  >
                    <div className="stream-info">
                      <span className="stream-name">{stream.name}</span>
                      <span className="stream-type">{stream.type}</span>
                    </div>
                    <div className="stream-url">{stream.url}</div>
                    {stream.reliable && (
                      <div className="stream-hint">✅ Most reliable - works in all browsers</div>
                    )}
                    {!stream.reliable && (
                      <div className="stream-hint">
                        {stream.type === 'RTSP' ? '🔄 Converts to HLS for playback' : '⚠️ May not work in some browsers'}
                      </div>
                    )}
                    {stream.note && (
                      <div className="stream-hint">{stream.note}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <i className="fas fa-layer-group"></i>
                <h3>Active Overlays ({safeOverlays.length})</h3>
              </div>
              <div className="overlays-list">
                {safeOverlays.length === 0 ? (
                  <div className="empty-state">
                    <i className="fas fa-layer-group"></i>
                    <p>No overlays yet</p>
                    <p style={{fontSize: '12px', marginTop: '5px'}}>
                      Create overlays in the Manage Overlays tab
                    </p>
                  </div>
                ) : (
                  safeOverlays.map(overlay => (
                    <div key={overlay._id || overlay.id} className="overlay-item">
                      <div className="overlay-preview">
                        <div
                          className="preview-badge"
                          style={{
                            backgroundColor: overlay.backgroundColor,
                            color: overlay.textColor,
                            fontSize: overlay.size === 'small' ? '10px' : 
                                     overlay.size === 'large' ? '14px' : '12px',
                            padding: '2px 6px',
                            borderRadius: '3px'
                          }}
                        >
                          {overlay.content}
                        </div>
                      </div>
                      <div className="overlay-details">
                        <div className="overlay-header">
                          <span className="overlay-name">{overlay.name || 'Unnamed Overlay'}</span>
                        </div>
                        <div className="overlay-meta">
                          <span>Position: {overlay.position}</span>
                          <span>Size: {overlay.size}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <i className="fas fa-circle-info"></i>
                <h3>Getting Started</h3>
              </div>
              <div className="help-content">
                <p><strong>Need an RTSP stream?</strong></p>
                <ul>
                  <li>Use IP camera RTSP URL</li>
                  <li>Try OBS Studio with RTSP output</li>
                  <li>Use online services like RTSP.me</li>
                </ul>
                <button 
                  onClick={() => window.open('https://rtsp.me/', '_blank')}
                  className="btn btn-outline btn-sm"
                >
                  <i className="fas fa-external-link-alt"></i> Visit RTSP.me
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'overlays' && (
        <OverlayManager onOverlayUpdate={handleOverlayUpdate} />
      )}
    </div>
  )
}

// Root App Component with Routing - ADD ALL MISSING ROUTES
function App() {
  return (
    <Router>
      <div className="app-container">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/app" element={<MainApp />} />
          {/* Add all the routes that LandingPage is trying to navigate to */}
          <Route path="/stream" element={<MainApp />} />
          <Route path="/overlays" element={<MainApp />} />
          <Route path="/rtsp-guide" element={<MainApp />} />
          <Route path="/management" element={<MainApp />} />
          <Route path="/browser-support" element={<MainApp />} />
          {/* Catch-all route for any undefined paths */}
          <Route path="*" element={<MainApp />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App