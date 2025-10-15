const API_BASE = 'http://localhost:5000/api';

// Overlay API
export const overlayApi = {
  getAll: async () => {
    const response = await fetch(`${API_BASE}/overlays`);
    return response.json();
  },
  
  create: async (overlayData) => {
    const response = await fetch(`${API_BASE}/overlays`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(overlayData),
    });
    return response.json();
  },
  
  update: async (id, overlayData) => {
    const response = await fetch(`${API_BASE}/overlays/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(overlayData),
    });
    return response.json();
  },
  
  delete: async (id) => {
    const response = await fetch(`${API_BASE}/overlays/${id}`, {
      method: 'DELETE',
    });
    return response.json();
  }
};

// Stream API
export const streamApi = {
  setStreamUrl: async (streamUrl) => {
    const response = await fetch(`${API_BASE}/streams`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ stream_url: streamUrl }),
    });
    return response.json();
  },
  
  getStreams: async () => {
    const response = await fetch(`${API_BASE}/streams`);
    return response.json();
  },
  
  controlStream: async (streamId, action) => {
    const response = await fetch(`${API_BASE}/streams/${streamId}/control`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ action }),
    });
    return response.json();
  }
};