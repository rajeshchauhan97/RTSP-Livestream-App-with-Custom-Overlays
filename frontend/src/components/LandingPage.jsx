import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const navigate = useNavigate();
  const [rtspUrl, setRtspUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeFeature, setActiveFeature] = useState(null);

  const handleStartStreaming = () => {
    if (!rtspUrl.trim()) {
      setError('Please enter an RTSP URL to get started');
      return;
    }

    setIsLoading(true);
    setError('');
    
    // Simulate loading and navigate to stream page
    setTimeout(() => {
      navigate(`/stream?url=${encodeURIComponent(rtspUrl)}`);
      setIsLoading(false);
    }, 1500);
  };

  const useDemoStream = () => {
    const demoUrl = 'rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov';
    navigate(`/stream?url=${encodeURIComponent(demoUrl)}&demo=true`);
  };

  // Handle feature card clicks - NOW WITH PROPER NAVIGATION
  const handleFeatureClick = (feature) => {
    setActiveFeature(feature);
    
    switch(feature) {
      case 'Custom Overlays':
        // Navigate to overlays management page
        if (rtspUrl) {
          navigate(`/stream?url=${encodeURIComponent(rtspUrl)}&showOverlays=true`);
        } else {
          navigate('/overlays');
        }
        break;
        
      case 'RTSP Support':
        navigate('/rtsp-guide');
        break;
        
      case 'Easy Management':
        navigate('/management');
        break;
        
      case 'Browser Compatible':
        navigate('/browser-support');
        break;
        
      default:
        // Fallback to alert for unknown features
        const messages = {
          'RTSP Support': '✅ Supports all RTSP-compatible devices: IP cameras, OBS, security systems, and more!',
          'Custom Overlays': '🎨 Add text, logos, watermarks with drag-and-drop positioning and real-time preview!',
          'Easy Management': '💾 Save multiple overlay configurations and switch between them instantly!',
          'Browser Compatible': '🌐 Automatic RTSP to HLS conversion works in Chrome, Firefox, Safari, Edge!'
        };
        alert(messages[feature] || `Feature: ${feature}`);
    }
  };

  // Enhanced IP Camera setup with better UX
  const handleIPCameraClick = () => {
    const sampleURLs = [
      'rtsp://admin:password@192.168.1.100:554/stream1',
      'rtsp://admin:admin@192.168.1.101:554/cam/realmonitor',
      'rtsp://192.168.1.102:554/live1'
    ];
    
    const randomURL = sampleURLs[Math.floor(Math.random() * sampleURLs.length)];
    
    const userInput = prompt(
      `🔐 IP Camera RTSP Setup\n\n` +
      `Common RTSP URL formats:\n` +
      `• rtsp://username:password@192.168.1.100:554/stream1\n` +
      `• rtsp://admin:admin@192.168.1.101:554/cam/realmonitor\n\n` +
      `Replace with your camera's actual IP and credentials\n\n` +
      `Enter your IP camera RTSP URL:`,
      randomURL
    );
    
    if (userInput && userInput.trim()) {
      setRtspUrl(userInput.trim());
      setError('');
    }
  };

  // Enhanced OBS Studio setup
  const handleOBSClick = () => {
    const userInput = prompt(
      `🖥️ OBS Studio RTSP Setup\n\n` +
      `1. Install OBS Studio\n` +
      `2. Install OBS-RTSP-Plugin\n` +
      `3. Configure RTSP server in OBS\n` +
      `4. Start streaming and use URL like:\n` +
      `   rtsp://localhost:554/live\n\n` +
      `Enter your OBS RTSP URL:`,
      'rtsp://localhost:554/live'
    );
    
    if (userInput && userInput.trim()) {
      setRtspUrl(userInput.trim());
      setError('');
    }
  };

  // Enhanced RTSP.me with better instructions
  const handleRTSPmeClick = () => {
    const userInput = prompt(
      `🌐 RTSP.me Temporary Streams\n\n` +
      `1. Visit https://rtsp.me\n` +
      `2. Upload a video or use a URL\n` +
      `3. Copy the generated RTSP URL\n` +
      `4. Paste it below to start streaming\n\n` +
      `Example: rtsp://rtsp.me/your-stream-id\n\n` +
      `Paste your RTSP.me URL:`,
      'rtsp://rtsp.me/your-stream-id'
    );
    
    if (userInput && userInput.trim()) {
      setRtspUrl(userInput.trim());
      setError('');
      
      // Also open RTSP.me in new tab
      setTimeout(() => {
        window.open('https://rtsp.me', '_blank', 'noopener,noreferrer');
      }, 500);
    }
  };

  // Quick demo stream options
  const quickDemoStreams = [
    {
      name: 'MP4 Demo Video',
      type: 'MP4',
      url: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      description: '✅ Most reliable - works in all browsers'
    },
    {
      name: 'Big Buck Bunny (HLS)',
      type: 'HLS',
      url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
      description: '⚠️ May not work in some browsers'
    },
    {
      name: 'RTSP Test Stream',
      type: 'RTSP',
      url: 'rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov',
      description: '🔄 Converts to HLS for playback'
    }
  ];

  const handleQuickDemo = (url) => {
    navigate(`/stream?url=${encodeURIComponent(url)}&demo=true`);
  };

  // Handle Enter key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleStartStreaming();
    }
  };

  // Clear error when user starts typing
  const handleInputChange = (e) => {
    setRtspUrl(e.target.value);
    setError('');
  };

  return (
    <div style={styles.landingPage}>
      <header style={styles.landingHeader}>
        <div style={styles.container}>
          <h1 style={styles.logo}>
            <i className="fas fa-broadcast-tower" style={styles.logoIcon}></i>
            LiveStream Pro
          </h1>
          <p style={styles.tagline}>Professional Livestreaming with Custom Overlays</p>
        </div>
      </header>

      <main style={styles.landingMain}>
        <section style={styles.heroSection}>
          <div style={styles.container}>
            <div style={styles.heroContent}>
              <h2 style={styles.heroTitle}>Start Your Livestream in Seconds</h2>
              <p style={styles.heroSubtitle}>
                Broadcast RTSP streams with custom overlays, logos, and text directly in your browser
              </p>
              
              <div style={styles.streamInputSection}>
                <div style={styles.inputContainer}>
                  <input
                    type="text"
                    placeholder="Enter your RTSP stream URL (e.g., rtsp://your-stream-url)"
                    value={rtspUrl}
                    onChange={handleInputChange}
                    onKeyPress={handleKeyPress}
                    style={{
                      ...styles.streamInput,
                      ...(error ? styles.inputError : {})
                    }}
                  />
                  <button 
                    onClick={handleStartStreaming}
                    disabled={isLoading}
                    style={{
                      ...styles.primaryButton,
                      ...(isLoading ? styles.loadingButton : {})
                    }}
                  >
                    {isLoading ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i>
                        Starting...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-play"></i>
                        Start Streaming
                      </>
                    )}
                  </button>
                </div>
                
                {error && (
                  <div style={styles.errorMessage}>
                    <i className="fas fa-exclamation-triangle"></i>
                    {error}
                  </div>
                )}
                
                <div style={styles.demoSection}>
                  <p style={styles.demoText}>Or try with a demo stream</p>
                  <button onClick={useDemoStream} style={styles.secondaryButton}>
                    <i className="fas fa-play-circle"></i>
                    Use Demo Stream
                  </button>
                </div>

                {/* Quick Demo Stream Options */}
                <div style={styles.quickDemos}>
                  <p style={styles.quickDemosTitle}>Try Working Demo Streams:</p>
                  <div style={styles.quickDemosGrid}>
                    {quickDemoStreams.map((demo, index) => (
                      <div 
                        key={index}
                        style={styles.demoCard}
                        onClick={() => handleQuickDemo(demo.url)}
                      >
                        <div style={styles.demoCardHeader}>
                          <span style={styles.demoName}>{demo.name}</span>
                          <span style={styles.demoType}>{demo.type}</span>
                        </div>
                        <div style={styles.demoUrl}>{demo.url}</div>
                        <div style={styles.demoDescription}>{demo.description}</div>
                      </div>
                    ))}
                    <div style={styles.demoCard}>
                      <div style={styles.demoCardHeader}>
                        <span style={styles.demoName}>RTSP Stream (Your URL)</span>
                        <span style={styles.demoType}>RTSP</span>
                      </div>
                      <div style={styles.demoUrl}>rtsp://your-rtsp-stream-here</div>
                      <div style={styles.demoDescription}>
                        🔄 Converts to HLS for playback
                        <br />
                        <small>Paste your RTSP URL above and click Connect Stream</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section style={styles.featuresSection}>
          <div style={styles.container}>
            <h3 style={styles.sectionTitle}>Powerful Features</h3>
            <div style={styles.featuresGrid}>
              {[
                { 
                  icon: '🎥', 
                  title: 'RTSP Support', 
                  description: 'Stream directly from IP cameras, OBS, or any RTSP-compatible source' 
                },
                { 
                  icon: '🖼️', 
                  title: 'Custom Overlays', 
                  description: 'Add logos, text, and graphics with drag-and-drop positioning' 
                },
                { 
                  icon: '⚙️', 
                  title: 'Easy Management', 
                  description: 'Save and manage multiple overlay configurations' 
                },
                { 
                  icon: '🌐', 
                  title: 'Browser Compatible', 
                  description: 'Works in all modern browsers with automatic RTSP to HLS conversion' 
                }
              ].map((feature, index) => (
                <div 
                  key={index}
                  style={{
                    ...styles.featureCard,
                    ...(activeFeature === feature.title ? styles.activeFeatureCard : {})
                  }}
                  onClick={() => handleFeatureClick(feature.title)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-8px)';
                    e.currentTarget.style.boxShadow = '0 15px 35px rgba(0,0,0,0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(-5px)';
                    e.currentTarget.style.boxShadow = '0 5px 20px rgba(0,0,0,0.2)';
                  }}
                >
                  <div style={styles.featureIcon}>{feature.icon}</div>
                  <h4 style={styles.featureTitle}>{feature.title}</h4>
                  <p style={styles.featureText}>{feature.description}</p>
                  <div style={styles.clickHint}>
                    <i className="fas fa-mouse-pointer"></i> Click to explore
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section style={styles.rtspHelpSection}>
          <div style={styles.container}>
            <h3 style={styles.sectionTitle}>Need an RTSP Stream?</h3>
            <div style={styles.rtspOptions}>
              <div 
                style={styles.option}
                onClick={handleRTSPmeClick}
              >
                <h4 style={styles.optionTitle}>RTSP.me - Free Temporary Streams</h4>
                <p style={styles.optionText}>
                  Create instant RTSP streams from online videos for testing
                </p>
                <div style={styles.optionButton}>
                  <i className="fas fa-external-link-alt"></i>
                  Visit RTSP.me
                </div>
              </div>
              
              <div 
                style={styles.option}
                onClick={handleIPCameraClick}
              >
                <h4 style={styles.optionTitle}>IP Camera</h4>
                <p style={styles.optionText}>
                  Use your IP camera's RTSP URL (usually starts with rtsp://)
                </p>
                <div style={styles.optionButton}>
                  <i className="fas fa-camera"></i>
                  Click to setup →
                </div>
              </div>
              
              <div 
                style={styles.option}
                onClick={handleOBSClick}
              >
                <h4 style={styles.optionTitle}>OBS Studio</h4>
                <p style={styles.optionText}>
                  Stream from OBS using the RTSP output plugin
                </p>
                <div style={styles.optionButton}>
                  <i className="fas fa-desktop"></i>
                  Click to setup →
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer style={styles.landingFooter}>
        <div style={styles.container}>
          <p style={styles.footerText}>
            © 2024 LiveStream Pro. Built with Flask, React, and MongoDB.
          </p>
        </div>
      </footer>
    </div>
  );
};

// Enhanced CSS Styles
const styles = {
  landingPage: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 20px',
  },
  landingHeader: {
    padding: '30px 0',
    textAlign: 'center',
    background: 'rgba(0, 0, 0, 0.1)',
    backdropFilter: 'blur(10px)',
  },
  logo: {
    fontSize: '2.5rem',
    margin: '0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '15px',
    fontWeight: '700',
  },
  logoIcon: {
    fontSize: '2rem',
  },
  tagline: {
    fontSize: '1.1rem',
    opacity: '0.9',
    marginTop: '8px',
    fontWeight: '300',
  },
  heroSection: {
    padding: '60px 0',
    textAlign: 'center',
  },
  heroTitle: {
    fontSize: '2.5rem',
    marginBottom: '15px',
    fontWeight: '700',
  },
  heroSubtitle: {
    fontSize: '1.2rem',
    marginBottom: '30px',
    opacity: '0.9',
    maxWidth: '600px',
    marginLeft: 'auto',
    marginRight: 'auto',
    lineHeight: '1.5',
  },
  streamInputSection: {
    maxWidth: '800px',
    margin: '0 auto',
  },
  inputContainer: {
    display: 'flex',
    gap: '12px',
    marginBottom: '15px',
  },
  streamInput: {
    flex: '1',
    padding: '12px 18px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    background: 'white',
    color: '#333',
    outline: 'none',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
  },
  inputError: {
    border: '2px solid #ff6b6b',
    boxShadow: '0 0 10px rgba(255, 107, 107, 0.3)',
  },
  primaryButton: {
    padding: '12px 25px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    background: '#ff6b6b',
    color: 'white',
    cursor: 'pointer',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(255, 107, 107, 0.3)',
  },
  loadingButton: {
    opacity: '0.8',
    cursor: 'not-allowed',
  },
  secondaryButton: {
    padding: '12px 25px',
    border: '2px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '8px',
    fontSize: '1rem',
    background: 'rgba(255, 255, 255, 0.2)',
    color: 'white',
    cursor: 'pointer',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.3s ease',
  },
  demoSection: {
    marginTop: '20px',
  },
  demoText: {
    marginBottom: '12px',
    opacity: '0.8',
    fontSize: '1rem',
  },
  quickDemos: {
    marginTop: '30px',
    padding: '20px',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '12px',
    backdropFilter: 'blur(10px)',
  },
  quickDemosTitle: {
    marginBottom: '15px',
    fontWeight: '600',
    fontSize: '1.1rem',
  },
  quickDemosGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '15px',
  },
  demoCard: {
    background: 'rgba(255, 255, 255, 0.05)',
    padding: '15px',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    border: '1px solid rgba(255, 255, 255, 0.1)',
  },
  demoCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  demoName: {
    fontWeight: '600',
    fontSize: '0.9rem',
  },
  demoType: {
    background: 'rgba(255, 255, 255, 0.2)',
    padding: '2px 8px',
    borderRadius: '12px',
    fontSize: '0.7rem',
    fontWeight: '600',
  },
  demoUrl: {
    fontSize: '0.8rem',
    opacity: '0.8',
    fontFamily: 'monospace',
    marginBottom: '5px',
    wordBreak: 'break-all',
  },
  demoDescription: {
    fontSize: '0.8rem',
    opacity: '0.7',
    lineHeight: '1.3',
  },
  errorMessage: {
    background: 'rgba(255, 107, 107, 0.2)',
    border: '1px solid rgba(255, 107, 107, 0.5)',
    padding: '10px 15px',
    borderRadius: '8px',
    margin: '10px 0',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '0.9rem',
  },
  featuresSection: {
    padding: '60px 0',
    background: 'rgba(255, 255, 255, 0.1)',
  },
  sectionTitle: {
    textAlign: 'center',
    fontSize: '2rem',
    marginBottom: '40px',
    fontWeight: '700',
  },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '25px',
  },
  featureCard: {
    background: 'rgba(255, 255, 255, 0.1)',
    padding: '30px 25px',
    borderRadius: '12px',
    textAlign: 'center',
    backdropFilter: 'blur(10px)',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    transform: 'translateY(-5px)',
    boxShadow: '0 5px 20px rgba(0,0,0,0.2)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
  },
  activeFeatureCard: {
    background: 'rgba(255, 255, 255, 0.15)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    boxShadow: '0 8px 25px rgba(0,0,0,0.3)',
  },
  featureIcon: {
    fontSize: '2.5rem',
    marginBottom: '15px',
  },
  featureTitle: {
    fontSize: '1.3rem',
    marginBottom: '12px',
    fontWeight: '600',
  },
  featureText: {
    opacity: '0.8',
    lineHeight: '1.5',
    margin: '0',
    fontSize: '0.95rem',
  },
  clickHint: {
    fontSize: '0.8rem',
    opacity: '0.6',
    marginTop: '12px',
    fontStyle: 'italic',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '5px',
  },
  rtspHelpSection: {
    padding: '60px 0',
  },
  rtspOptions: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '25px',
  },
  option: {
    background: 'rgba(255, 255, 255, 0.1)',
    padding: '25px',
    borderRadius: '12px',
    textAlign: 'center',
    backdropFilter: 'blur(10px)',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    border: '1px solid rgba(255, 255, 255, 0.1)',
  },
  optionTitle: {
    fontSize: '1.2rem',
    marginBottom: '12px',
    margin: '0 0 12px 0',
  },
  optionText: {
    opacity: '0.8',
    marginBottom: '18px',
    lineHeight: '1.5',
    margin: '0 0 18px 0',
    fontSize: '0.95rem',
  },
  optionButton: {
    padding: '10px 20px',
    border: '2px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '8px',
    background: 'rgba(255, 255, 255, 0.1)',
    color: 'white',
    fontSize: '0.9rem',
    fontWeight: '600',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.3s ease',
  },
  landingFooter: {
    padding: '30px 0',
    textAlign: 'center',
    borderTop: '1px solid rgba(255, 255, 255, 0.2)',
    opacity: '0.7',
    background: 'rgba(0, 0, 0, 0.1)',
  },
  footerText: {
    margin: '0',
    fontSize: '0.9rem',
  },
};

// Add hover effects via JavaScript in the component
export default LandingPage;