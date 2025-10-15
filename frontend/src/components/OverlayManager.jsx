import React, { useState, useEffect } from 'react'
import { createOverlay, getOverlays, updateOverlay, deleteOverlay } from '../api/overlayApi'

const OverlayManager = ({ onOverlayUpdate }) => {
  const [overlays, setOverlays] = useState([])
  const [editingOverlay, setEditingOverlay] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    content: '',
    position: 'top-left',
    size: 'medium',
    backgroundColor: '#3498db',
    textColor: '#ffffff'
  })
  const [loading, setLoading] = useState(false)

  // Load overlays on component mount
  useEffect(() => {
    loadOverlays()
  }, [])

  const loadOverlays = async () => {
    try {
      setLoading(true)
      const result = await getOverlays()
      console.log('🔍 Overlays API response:', result) // Debug log
      
      // SAFE: Ensure overlays is always an array
      if (result.success) {
        if (Array.isArray(result.data)) {
          setOverlays(result.data)
        } else if (result.data) {
          // If data exists but is not array, wrap it in array
          console.warn('Overlays data is not an array, wrapping:', result.data)
          setOverlays([result.data])
        } else {
          // If no data, set empty array
          setOverlays([])
        }
      } else {
        alert(`❌ Failed to load overlays: ${result.error}`)
        setOverlays([]) // Set empty array on error
      }
    } catch (error) {
      console.error('Failed to load overlays:', error)
      alert('❌ Error loading overlays. Make sure backend is running.')
      setOverlays([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  // SAFE: Ensure we always use an array for mapping
  const safeOverlays = Array.isArray(overlays) ? overlays : []

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.name || !formData.content) {
      alert('Please fill in name and content fields')
      return
    }

    try {
      let result
      
      if (editingOverlay) {
        // Update existing overlay
        result = await updateOverlay(editingOverlay._id, formData)
        if (result.success) {
          alert('✅ Overlay updated successfully!')
        }
      } else {
        // Create new overlay
        result = await createOverlay(formData)
        if (result.success) {
          alert('✅ Overlay created successfully!')
        }
      }
      
      if (result.success) {
        resetForm()
        loadOverlays()
        onOverlayUpdate()
      } else {
        alert(`❌ Failed to ${editingOverlay ? 'update' : 'create'} overlay: ${result.error}`)
      }
    } catch (error) {
      alert(`❌ Error ${editingOverlay ? 'updating' : 'creating'} overlay. Make sure backend is running.`)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const resetForm = () => {
    setFormData({
      name: '',
      content: '',
      position: 'top-left',
      size: 'medium',
      backgroundColor: '#3498db',
      textColor: '#ffffff'
    })
    setEditingOverlay(null)
  }

  const handleEdit = (overlay) => {
    setFormData({
      name: overlay.name || '',
      content: overlay.content || '',
      position: overlay.position || 'top-left',
      size: overlay.size || 'medium',
      backgroundColor: overlay.backgroundColor || '#3498db',
      textColor: overlay.textColor || '#ffffff'
    })
    setEditingOverlay(overlay)
  }

  const handleDelete = async (overlayId) => {
    if (window.confirm('Are you sure you want to delete this overlay? This action cannot be undone.')) {
      try {
        const result = await deleteOverlay(overlayId)
        
        if (result.success) {
          alert('✅ Overlay deleted successfully!')
          loadOverlays()
          onOverlayUpdate()
        } else {
          alert(`❌ Failed to delete overlay: ${result.error}`)
        }
      } catch (error) {
        alert('❌ Error deleting overlay. Make sure backend is running.')
      }
    }
  }

  const getSizeStyles = (size) => {
    const sizes = {
      small: { fontSize: '12px', padding: '4px 8px' },
      medium: { fontSize: '14px', padding: '8px 16px' },
      large: { fontSize: '18px', padding: '12px 20px' }
    }
    return sizes[size] || sizes.medium
  }

  return (
    <div className="overlay-manager">
      {/* Create/Edit Overlay Form */}
      <div className="card">
        <div className="card-header">
          <i className={editingOverlay ? "fas fa-edit" : "fas fa-plus-circle"}></i>
          <h3>{editingOverlay ? 'Edit Overlay' : 'Create New Overlay'}</h3>
        </div>
        <form onSubmit={handleSubmit} className="overlay-form">
          <div className="form-group">
            <label htmlFor="overlayName">Overlay Name *</label>
            <input
              type="text"
              id="overlayName"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="form-control"
              placeholder="Enter overlay name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="overlayContent">Content *</label>
            <textarea
              id="overlayContent"
              name="content"
              value={formData.content}
              onChange={handleChange}
              className="form-control"
              placeholder="Enter text content"
              rows="3"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="overlayPosition">Position</label>
              <select 
                id="overlayPosition"
                name="position"
                value={formData.position}
                onChange={handleChange}
                className="form-control"
              >
                <option value="top-left">Top Left</option>
                <option value="top-right">Top Right</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="bottom-right">Bottom Right</option>
                <option value="center">Center</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="overlaySize">Size</label>
              <select 
                id="overlaySize"
                name="size"
                value={formData.size}
                onChange={handleChange}
                className="form-control"
              >
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="overlayColor">Background Color</label>
              <input
                type="color"
                id="overlayColor"
                name="backgroundColor"
                value={formData.backgroundColor}
                onChange={handleChange}
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label htmlFor="overlayTextColor">Text Color</label>
              <input
                type="color"
                id="overlayTextColor"
                name="textColor"
                value={formData.textColor}
                onChange={handleChange}
                className="form-control"
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-success">
              <i className={editingOverlay ? "fas fa-save" : "fas fa-plus"}></i>
              {editingOverlay ? ' Update Overlay' : ' Create Overlay'}
            </button>
            
            {editingOverlay && (
              <button 
                type="button" 
                onClick={resetForm}
                className="btn btn-secondary"
              >
                <i className="fas fa-times"></i> Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Overlays List - USE safeOverlays INSTEAD OF overlays */}
      <div className="card" style={{ marginTop: '20px' }}>
        <div className="card-header">
          <i className="fas fa-layer-group"></i>
          <h3>Saved Overlays ({safeOverlays.length})</h3> {/* Use safeOverlays */}
        </div>
        
        <div className="overlays-list">
          {loading ? (
            <div className="loading-state">
              <i className="fas fa-spinner fa-spin"></i>
              <p>Loading overlays...</p>
            </div>
          ) : safeOverlays.length === 0 ? ( // Use safeOverlays
            <div className="empty-state">
              <i className="fas fa-layer-group"></i>
              <p>No overlays created yet</p>
              <p>Create your first overlay using the form above</p>
            </div>
          ) : (
            safeOverlays.map(overlay => ( // Use safeOverlays
              <div key={overlay._id} className="overlay-item">
                <div className="overlay-preview">
                  <div
                    className="preview-content"
                    style={{
                      ...getSizeStyles(overlay.size),
                      backgroundColor: overlay.backgroundColor,
                      color: overlay.textColor,
                      borderRadius: '4px',
                      display: 'inline-block'
                    }}
                  >
                    {overlay.content}
                  </div>
                </div>
                
                <div className="overlay-details">
                  <div className="overlay-info">
                    <h4>{overlay.name}</h4>
                    <div className="overlay-meta">
                      <span>Position: {overlay.position}</span>
                      <span>Size: {overlay.size}</span>
                      <span>Created: {new Date(overlay.createdAt || Date.now()).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <div className="overlay-actions">
                    <button 
                      onClick={() => handleEdit(overlay)}
                      className="btn btn-sm btn-outline"
                      title="Edit overlay"
                    >
                      <i className="fas fa-edit"></i> Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(overlay._id)}
                      className="btn btn-sm btn-danger"
                      title="Delete overlay"
                    >
                      <i className="fas fa-trash"></i> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <style jsx>{`
        .overlay-manager {
          padding: 20px;
        }
        
        .form-row {
          display: flex;
          gap: 15px;
        }
        
        .form-row .form-group {
          flex: 1;
        }
        
        .form-actions {
          display: flex;
          gap: 10px;
          margin-top: 20px;
        }
        
        .form-actions .btn {
          flex: 1;
        }
        
        .overlays-list {
          max-height: 500px;
          overflow-y: auto;
        }
        
        .overlay-item {
          display: flex;
          align-items: center;
          padding: 15px;
          border-bottom: 1px solid #eee;
          gap: 15px;
        }
        
        .overlay-item:last-child {
          border-bottom: none;
        }
        
        .overlay-preview {
          flex-shrink: 0;
        }
        
        .preview-content {
          font-weight: bold;
          white-space: nowrap;
        }
        
        .overlay-details {
          flex: 1;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .overlay-info h4 {
          margin: 0 0 5px 0;
          color: #333;
        }
        
        .overlay-meta {
          display: flex;
          gap: 15px;
          font-size: 12px;
          color: #666;
        }
        
        .overlay-meta span {
          background: #f5f5f5;
          padding: 2px 8px;
          border-radius: 12px;
        }
        
        .overlay-actions {
          display: flex;
          gap: 8px;
        }
        
        .loading-state, .empty-state {
          text-align: center;
          padding: 40px 20px;
          color: #666;
        }
        
        .loading-state i, .empty-state i {
          font-size: 48px;
          margin-bottom: 15px;
          opacity: 0.5;
        }
        
        @media (max-width: 768px) {
          .form-row {
            flex-direction: column;
            gap: 0;
          }
          
          .overlay-details {
            flex-direction: column;
            align-items: flex-start;
            gap: 10px;
          }
          
          .overlay-meta {
            flex-direction: column;
            gap: 5px;
          }
        }
      `}</style>
    </div>
  )
}

export default OverlayManager