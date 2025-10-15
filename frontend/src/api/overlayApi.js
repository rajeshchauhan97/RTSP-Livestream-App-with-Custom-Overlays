const API_BASE = 'http://localhost:5000/api'

// Request timeout (5 seconds)
const REQUEST_TIMEOUT = 5000

// Generic request handler with timeout and better error handling
const fetchWithTimeout = async (url, options = {}) => {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT)
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    })
    clearTimeout(timeoutId)
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }
    
    return await response.json()
  } catch (error) {
    clearTimeout(timeoutId)
    
    if (error.name === 'AbortError') {
      throw new Error('Request timeout - backend not responding')
    } else if (error.name === 'TypeError') {
      throw new Error('Network error - cannot reach backend')
    }
    throw error
  }
}

// Health check
export const checkBackendHealth = async () => {
  try {
    const data = await fetchWithTimeout(`${API_BASE}/health`)
    return { success: true, ...data }
  } catch (error) {
    return { 
      success: false, 
      error: error.message,
      timestamp: new Date().toISOString()
    }
  }
}

// Overlay CRUD operations
export const getOverlays = async () => {
  try {
    const data = await fetchWithTimeout(`${API_BASE}/overlays`)
    return { success: true, data }
  } catch (error) {
    return { 
      success: false, 
      error: error.message,
      data: [] 
    }
  }
}

// Keep alias for compatibility
export const fetchOverlays = getOverlays

export const createOverlay = async (overlayData) => {
  try {
    const data = await fetchWithTimeout(`${API_BASE}/overlays`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(overlayData)
    })
    return { success: true, data }
  } catch (error) {
    return { 
      success: false, 
      error: error.message,
      data: null 
    }
  }
}

export const updateOverlay = async (overlayId, overlayData) => {
  try {
    const data = await fetchWithTimeout(`${API_BASE}/overlays/${overlayId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(overlayData)
    })
    return { success: true, data }
  } catch (error) {
    return { 
      success: false, 
      error: error.message,
      data: null 
    }
  }
}

export const deleteOverlay = async (overlayId) => {
  try {
    const data = await fetchWithTimeout(`${API_BASE}/overlays/${overlayId}`, {
      method: 'DELETE'
    })
    return { success: true, data }
  } catch (error) {
    return { 
      success: false, 
      error: error.message,
      data: null 
    }
  }
}

// Updated stream-related API functions to match new backend endpoints
export const streamApi = {
  // Convert RTSP to HLS (NEW endpoint)
  convertRtsp: async (rtspUrl) => {
    try {
      const data = await fetchWithTimeout(`${API_BASE}/convert_rtsp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rtsp_url: rtspUrl })
      })
      return { success: true, ...data }
    } catch (error) {
      return { 
        success: false, 
        error: error.message 
      }
    }
  },

  // Stop RTSP conversion (NEW endpoint)
  stopRtsp: async (streamId) => {
    try {
      const data = await fetchWithTimeout(`${API_BASE}/stop_rtsp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ stream_id: streamId })
      })
      return { success: true, ...data }
    } catch (error) {
      return { 
        success: false, 
        error: error.message 
      }
    }
  },

  // Get stream status (NEW endpoint)
  getStreamStatus: async (streamId) => {
    try {
      const data = await fetchWithTimeout(`${API_BASE}/stream_status/${streamId}`)
      return { success: true, ...data }
    } catch (error) {
      return { 
        success: false, 
        error: error.message,
        running: false 
      }
    }
  },

  // Keep existing functions for compatibility
  connectStream: async (streamUrl) => {
    try {
      const data = await fetchWithTimeout(`${API_BASE}/stream/connect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ stream_url: streamUrl })
      })
      return { success: true, ...data }
    } catch (error) {
      return { 
        success: false, 
        error: error.message 
      }
    }
  },

  disconnectStream: async () => {
    try {
      const data = await fetchWithTimeout(`${API_BASE}/stream/disconnect`, {
        method: 'POST'
      })
      return { success: true, ...data }
    } catch (error) {
      return { 
        success: false, 
        error: error.message 
      }
    }
  },

  getDemoUrls: async () => {
    try {
      const data = await fetchWithTimeout(`${API_BASE}/stream/demo-urls`)
      return { success: true, ...data }
    } catch (error) {
      return { 
        success: false, 
        error: error.message,
        demo_streams: [] 
      }
    }
  }
}