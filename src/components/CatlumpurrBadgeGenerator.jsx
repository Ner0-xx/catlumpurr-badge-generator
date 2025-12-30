import React, { useState, useRef, useEffect } from 'react';
import { Download, Upload, X, Move, ZoomIn, Twitter } from 'lucide-react';

const CatlumpurrBadgeGenerator = () => {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [imagePosition, setImagePosition] = useState({ x: 0, y: 0 });
  const [imageScale, setImageScale] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [attendeeName, setAttendeeName] = useState('');
  const [stampColor, setStampColor] = useState('white');
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          // Create a canvas to resize the image to 480x480
          const resizeCanvas = document.createElement('canvas');
          resizeCanvas.width = 480;
          resizeCanvas.height = 480;
          const resizeCtx = resizeCanvas.getContext('2d');
          
          // Calculate scaling to cover 480x480 (crop if needed)
          const scale = Math.max(480 / img.width, 480 / img.height);
          const scaledWidth = img.width * scale;
          const scaledHeight = img.height * scale;
          const x = (480 - scaledWidth) / 2;
          const y = (480 - scaledHeight) / 2;
          
          // Draw resized image
          resizeCtx.drawImage(img, x, y, scaledWidth, scaledHeight);
          
          // Create new image from resized canvas
          const resizedImg = new Image();
          resizedImg.onload = () => {
            setUploadedImage(resizedImg);
            setImagePosition({ x: 0, y: 0 });
            setImageScale(1);
          };
          resizedImg.src = resizeCanvas.toDataURL();
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMouseDown = (e) => {
    if (!uploadedImage) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    setIsDragging(true);
    setDragStart({
      x: (e.clientX - rect.left) * scaleX - imagePosition.x,
      y: (e.clientY - rect.top) * scaleY - imagePosition.y
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    setImagePosition({
      x: (e.clientX - rect.left) * scaleX - dragStart.x,
      y: (e.clientY - rect.top) * scaleY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragStart]);

  const drawBadge = (ctx, canvas) => {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Dark background gradient (navy to dark teal)
    const bgGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bgGradient.addColorStop(0, '#0a1a2e');
    bgGradient.addColorStop(0.5, '#0f2744');
    bgGradient.addColorStop(1, '#132e3d');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Stars background - more concentrated in upper area
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    for (let i = 0; i < 200; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height * 0.6; // Upper 60%
      const size = Math.random() * 2.5;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Location pin (top left)
    ctx.fillStyle = '#7FFF00';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('📍 Kuala Lumpur, Malaysia', 40, 45);

    // Draw circular stripes for Jupiter logo (moved left)
    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(canvas.width - 180, 32, 20 - i * 5, 0, Math.PI * 2);
      ctx.stroke();
    }
    
    // Jupiter logo (top right)
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'right';
    ctx.fillText('Jupiter', canvas.width - 50, 45);

    // Main CATLUMPURR title
    ctx.textAlign = 'center';
    ctx.fillStyle = '#C8FF00';
    ctx.font = 'bold 72px Arial';
    ctx.shadowColor = '#C8FF00';
    ctx.shadowBlur = 25;
    ctx.fillText('CATLUMPURR', canvas.width / 2, 130);
    ctx.shadowBlur = 0;

    // Skyline silhouette background
    drawSkyline(ctx, canvas);

    // Photo frame with person
    const photoSize = 280;
    const photoX = 80;
    const photoY = 200;
    
    // Neon frame
    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 5;
    ctx.shadowColor = '#00ff88';
    ctx.shadowBlur = 20;
    ctx.strokeRect(photoX, photoY, photoSize, photoSize);
    ctx.shadowBlur = 0;

    // Clip and draw photo
    ctx.save();
    ctx.beginPath();
    ctx.rect(photoX + 3, photoY + 3, photoSize - 6, photoSize - 6);
    ctx.clip();

    if (uploadedImage) {
      const imgWidth = uploadedImage.width * imageScale;
      const imgHeight = uploadedImage.height * imageScale;
      const imgX = photoX + photoSize/2 + imagePosition.x - imgWidth/2;
      const imgY = photoY + photoSize/2 + imagePosition.y - imgHeight/2;
      ctx.drawImage(uploadedImage, imgX, imgY, imgWidth, imgHeight);
    } else {
      ctx.fillStyle = '#1a3a4a';
      ctx.fillRect(photoX + 3, photoY + 3, photoSize - 6, photoSize - 6);
      ctx.fillStyle = '#ffffff';
      ctx.font = '20px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Your Photo Here', photoX + photoSize/2, photoY + photoSize/2);
    }
    ctx.restore();

    // Attendee name below photo
    if (attendeeName.trim()) {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 28px Arial';
      ctx.textAlign = 'center';
      ctx.shadowColor = '#00ff88';
      ctx.shadowBlur = 10;
      ctx.fillText(attendeeName.trim(), photoX + photoSize/2, photoY + photoSize + 45);
      ctx.shadowBlur = 0;
    }

    // "I'M ATTENDING" stamp (moved to top left corner intersecting photo frame)
    ctx.save();
    ctx.translate(photoX + 30, photoY + 30);
    ctx.rotate(-0.15);
    
    // Stamp circle
    ctx.strokeStyle = stampColor === 'white' ? '#FFFFFF' : '#000000';
    ctx.lineWidth = 8;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.arc(0, 0, 70, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    
    ctx.fillStyle = stampColor === 'white' ? '#FFFFFF' : '#000000';
    ctx.font = 'bold 22px Arial';
    ctx.textAlign = 'center';
    ctx.fillText("I'M", 0, -8);
    ctx.font = 'bold 20px Arial';
    ctx.fillText("ATTENDING", 0, 15);
    ctx.restore();

    // Bottom section - "SEE YOU AT" (adjusted for better visibility)
    const bottomY = 530;
    const bottomTextX = canvas.width / 2 + 100;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 24px Arial';
    ctx.fillText('SEE YOU AT', bottomTextX, bottomY);

    // Decorative lines (adjusted for new position)
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bottomTextX - 120, bottomY + 5);
    ctx.lineTo(bottomTextX - 40, bottomY + 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bottomTextX + 40, bottomY + 5);
    ctx.lineTo(bottomTextX + 120, bottomY + 5);
    ctx.stroke();

    // CATLUMPURR '26
    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 48px Arial';
    ctx.shadowColor = '#00ff88';
    ctx.shadowBlur = 20;
    ctx.fillText("CATLUMPURR '26", bottomTextX, bottomY + 55);
    ctx.shadowBlur = 0;

    // Event date
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 18px Arial';
    ctx.fillText('JAN 31 - FEB 2, 2026', bottomTextX, bottomY + 82);

    // THE JUPIVERSE GATHERING
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Arial';
    ctx.fillText('THE JUPIVERSE GATHERING', bottomTextX, bottomY + 105);

    // Decorative line
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bottomTextX - 160, bottomY + 115);
    ctx.lineTo(bottomTextX + 160, bottomY + 115);
    ctx.stroke();

    // Bottom glow effect
    const glowGradient = ctx.createLinearGradient(0, canvas.height - 100, 0, canvas.height);
    glowGradient.addColorStop(0, 'rgba(0, 255, 136, 0)');
    glowGradient.addColorStop(1, 'rgba(0, 255, 136, 0.3)');
    ctx.fillStyle = glowGradient;
    ctx.fillRect(0, canvas.height - 100, canvas.width, 100);
  };

  const drawSkyline = (ctx, canvas) => {
    // Petronas Towers (center)
    const towerX = canvas.width / 2 - 30;
    const towerY = 180;
    
    // Tower 1
    const tower1Gradient = ctx.createLinearGradient(towerX, towerY, towerX, 500);
    tower1Gradient.addColorStop(0, '#00ffaa');
    tower1Gradient.addColorStop(0.5, '#00aa77');
    tower1Gradient.addColorStop(1, '#005544');
    ctx.fillStyle = tower1Gradient;
    ctx.fillRect(towerX, towerY, 25, 320);
    
    // Tower 1 tiers
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = '#00ffcc';
      ctx.lineWidth = 2;
      ctx.strokeRect(towerX - 3, towerY + 50 * i, 31, 45);
    }
    
    // Tower 1 spire
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.moveTo(towerX + 12.5, towerY - 20);
    ctx.lineTo(towerX + 7, towerY);
    ctx.lineTo(towerX + 18, towerY);
    ctx.fill();

    // Tower 2
    const tower2X = towerX + 35;
    const tower2Gradient = ctx.createLinearGradient(tower2X, towerY, tower2X, 500);
    tower2Gradient.addColorStop(0, '#00ffaa');
    tower2Gradient.addColorStop(0.5, '#00aa77');
    tower2Gradient.addColorStop(1, '#005544');
    ctx.fillStyle = tower2Gradient;
    ctx.fillRect(tower2X, towerY, 25, 320);
    
    // Tower 2 tiers
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = '#00ffcc';
      ctx.lineWidth = 2;
      ctx.strokeRect(tower2X - 3, towerY + 50 * i, 31, 45);
    }
    
    // Tower 2 spire
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.moveTo(tower2X + 12.5, towerY - 20);
    ctx.lineTo(tower2X + 7, towerY);
    ctx.lineTo(tower2X + 18, towerY);
    ctx.fill();

    // KL Tower (right side)
    ctx.fillStyle = '#00aacc';
    ctx.fillRect(680, 250, 15, 250);
    
    // Tower observation deck
    ctx.fillStyle = '#00ffcc';
    ctx.beginPath();
    ctx.arc(687.5, 250, 25, 0, Math.PI * 2);
    ctx.fill();
    
    // Tower rings
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = '#FFD700';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(687.5, 250, 15 + i * 8, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Additional buildings
    const buildings = [
      { x: 450, y: 350, w: 40, h: 150, color: '#00aa88' },
      { x: 500, y: 320, w: 45, h: 180, color: '#0088aa' },
      { x: 600, y: 360, w: 35, h: 140, color: '#00aa99' },
      { x: 650, y: 340, w: 30, h: 160, color: '#008899' }
    ];

    buildings.forEach(b => {
      const buildingGradient = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
      buildingGradient.addColorStop(0, b.color);
      buildingGradient.addColorStop(1, '#003344');
      ctx.fillStyle = buildingGradient;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      
      // Building windows
      ctx.fillStyle = '#FFD700';
      for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 3; j++) {
          if (Math.random() > 0.5) {
            ctx.fillRect(b.x + 5 + j * 10, b.y + 10 + i * 18, 6, 10);
          }
        }
      }
    });

    // Palm trees silhouettes (left and right)
    drawPalmTree(ctx, 30, 480);
    drawPalmTree(ctx, 760, 470);
  };

  const drawPalmTree = (ctx, x, y) => {
    // Trunk
    ctx.fillStyle = '#1a4a3a';
    ctx.fillRect(x - 8, y, 16, 100);
    
    // Fronds
    ctx.fillStyle = '#2a5a4a';
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((Math.PI / 3) * i);
      ctx.beginPath();
      ctx.ellipse(0, -30, 15, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      drawBadge(ctx, canvas);
    }
  }, [uploadedImage, imagePosition, imageScale, attendeeName, stampColor]);

  const downloadImage = () => {
    const canvas = canvasRef.current;
    const link = document.createElement('a');
    link.download = 'catlumpurr-26-badge.png';
    link.href = canvas.toDataURL('image/png', 1.0);
    link.click();
  };

  const shareToTwitter = () => {
    const text = encodeURIComponent(
      "I'm attending CATLUMPURR '26 in Kuala Lumpur! 🐱✨\n\nJan 31 - Feb 2, 2026\nThe Jupiverse Gathering\n\n#CatLumpurr #CatLumpurr26 #Jupiter #Jupiverse #Solana"
    );
    window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
  };

  const resetImage = () => {
    setUploadedImage(null);
    setImagePosition({ x: 0, y: 0 });
    setImageScale(1);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a1628 0%, #1a2f4a 100%)',
      padding: '40px 20px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{
            fontSize: '48px',
            fontWeight: 'bold',
            background: 'linear-gradient(90deg, #C8FF00, #00ff88)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '10px'
          }}>
            CATLUMPURR '26
          </h1>
          <p style={{ color: '#00ff88', fontSize: '20px' }}>
            Create Your Attendee Badge
          </p>
        </div>

        {/* Main Content */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '40px',
          alignItems: 'start'
        }}>
          {/* Controls Panel */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '16px',
            padding: '30px',
            border: '1px solid rgba(0, 255, 136, 0.3)'
          }}>
            <h2 style={{ color: '#ffffff', marginBottom: '20px', fontSize: '24px' }}>
              Upload Your Photo
            </h2>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              style={{ display: 'none' }}
              id="photo-upload"
            />
            
            <label htmlFor="photo-upload">
              <div style={{
                background: 'linear-gradient(135deg, #00ff88, #00cc6a)',
                color: '#0a1628',
                padding: '16px 32px',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                fontWeight: 'bold',
                fontSize: '16px',
                marginBottom: '20px'
              }}>
                <Upload size={20} />
                Choose Photo
              </div>
            </label>

            {/* Name Input */}
            <div style={{ marginBottom: '30px' }}>
              <label style={{ color: '#00ff88', display: 'block', marginBottom: '8px', fontSize: '16px', fontWeight: 'bold' }}>
                Your Name
              </label>
              <input
                type="text"
                value={attendeeName}
                onChange={(e) => setAttendeeName(e.target.value)}
                placeholder="Enter your name"
                maxLength={30}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: '2px solid rgba(0, 255, 136, 0.3)',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: '#ffffff',
                  fontSize: '16px',
                  outline: 'none',
                  transition: 'border-color 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#00ff88'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(0, 255, 136, 0.3)'}
              />
            </div>

            {/* Stamp Color Toggle */}
            <div style={{ marginBottom: '30px' }}>
              <label style={{ color: '#00ff88', display: 'block', marginBottom: '8px', fontSize: '16px', fontWeight: 'bold' }}>
                Stamp Color
              </label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => setStampColor('white')}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: '8px',
                    border: stampColor === 'white' ? '3px solid #00ff88' : '2px solid rgba(255, 255, 255, 0.2)',
                    background: stampColor === 'white' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                    color: '#ffffff',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#ffffff', border: '2px solid #333' }}></div>
                  White
                </button>
                <button
                  onClick={() => setStampColor('black')}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: '8px',
                    border: stampColor === 'black' ? '3px solid #00ff88' : '2px solid rgba(255, 255, 255, 0.2)',
                    background: stampColor === 'black' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                    color: '#ffffff',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#000000', border: '2px solid #666' }}></div>
                  Black
                </button>
              </div>
            </div>

            {uploadedImage && (
              <>
                <div style={{ marginBottom: '30px' }}>
                  <h3 style={{ color: '#ffffff', marginBottom: '15px', fontSize: '18px' }}>
                    Adjust Your Photo
                  </h3>
                  
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ color: '#00ff88', display: 'block', marginBottom: '8px' }}>
                      <ZoomIn size={16} style={{ display: 'inline', marginRight: '8px' }} />
                      Zoom: {Math.round(imageScale * 100)}%
                    </label>
                    <input
                      type="range"
                      min="0.5"
                      max="3"
                      step="0.1"
                      value={imageScale}
                      onChange={(e) => setImageScale(parseFloat(e.target.value))}
                      style={{
                        width: '100%',
                        accentColor: '#00ff88'
                      }}
                    />
                  </div>

                  <div style={{
                    background: 'rgba(0, 255, 136, 0.1)',
                    padding: '15px',
                    borderRadius: '8px',
                    border: '1px solid rgba(0, 255, 136, 0.3)',
                    marginBottom: '20px'
                  }}>
                    <div style={{ color: '#00ff88', fontSize: '14px', marginBottom: '5px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Move size={16} />
                      Position Your Photo
                    </div>
                    <div style={{ color: '#ffffff', fontSize: '13px' }}>
                      Click and drag on the canvas to reposition
                    </div>
                  </div>

                  <button
                    onClick={resetImage}
                    style={{
                      background: 'rgba(255, 0, 102, 0.2)',
                      color: '#ff0066',
                      border: '1px solid #ff0066',
                      padding: '12px 24px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontWeight: 'bold',
                      width: '100%',
                      justifyContent: 'center'
                    }}
                  >
                    <X size={16} />
                    Remove Photo
                  </button>
                </div>

                <div style={{
                  borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                  paddingTop: '30px'
                }}>
                  <h3 style={{ color: '#ffffff', marginBottom: '15px', fontSize: '18px' }}>
                    Share Your Badge
                  </h3>
                  
                  <button
                    onClick={downloadImage}
                    style={{
                      background: 'linear-gradient(135deg, #ffd700, #ffaa00)',
                      color: '#0a1628',
                      border: 'none',
                      padding: '16px 32px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontWeight: 'bold',
                      fontSize: '16px',
                      width: '100%',
                      justifyContent: 'center',
                      marginBottom: '15px'
                    }}
                  >
                    <Download size={20} />
                    Download Badge
                  </button>

                  <button
                    onClick={shareToTwitter}
                    style={{
                      background: '#1DA1F2',
                      color: '#ffffff',
                      border: 'none',
                      padding: '16px 32px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontWeight: 'bold',
                      fontSize: '16px',
                      width: '100%',
                      justifyContent: 'center'
                    }}
                  >
                    <Twitter size={20} />
                    Share on X (Twitter)
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Canvas Preview */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '16px',
            padding: '20px',
            border: '1px solid rgba(0, 255, 136, 0.3)'
          }}>
            <h3 style={{ color: '#ffffff', marginBottom: '15px', fontSize: '18px' }}>
              Preview
            </h3>
            <canvas
              ref={canvasRef}
              width={800}
              height={650}
              onMouseDown={handleMouseDown}
              style={{
                width: '100%',
                height: 'auto',
                borderRadius: '8px',
                cursor: uploadedImage ? (isDragging ? 'grabbing' : 'grab') : 'default',
                border: '2px solid rgba(0, 255, 136, 0.3)'
              }}
            />
          </div>
        </div>

        {/* Footer */}
        <div style={{
          textAlign: 'center',
          marginTop: '60px',
          padding: '30px',
          borderTop: '1px solid rgba(0, 255, 136, 0.3)'
        }}>
          <p style={{ color: '#00ff88', fontSize: '16px', marginBottom: '10px' }}>
            ✨ See you at CATLUMPURR '26 ✨
          </p>
          <p style={{ color: '#ffffff', fontSize: '14px', opacity: 0.7 }}>
            Jan 31 - Feb 2, 2026 • The Arch Galeries, Kuala Lumpur, Malaysia
          </p>
        </div>
      </div>
    </div>
  );
};

export default CatlumpurrBadgeGenerator;