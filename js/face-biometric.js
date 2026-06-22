/* Face Biometrics Module using WebRTC or Sim fallback */

export class FaceBiometric {
  constructor(videoElement, containerElement, progressFill, progressText, onComplete) {
    this.video = videoElement;
    this.container = containerElement;
    this.progressFill = progressFill;
    this.progressText = progressText;
    this.onComplete = onComplete;
    this.stream = null;
    this.isScanning = false;
    this.scanInterval = null;
  }

  /**
   * Tries to start the camera feed.
   * If it fails (no permission, no camera), returns false.
   */
  async startCamera() {
    try {
      if (this.video && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: 400, height: 400 }
        });
        this.video.srcObject = this.stream;
        this.video.style.display = 'block';
        
        // Hide simulated facial avatar placeholder if camera was approved
        const placeholder = this.container.querySelector('.simulated-face');
        if (placeholder) placeholder.style.display = 'none';
        
        return true;
      }
    } catch (err) {
      console.warn("Camera access denied or unavailable. Falling back to sim graphic.", err);
    }
    
    // Fallback: Keep simulated face graphic visible
    if (this.video) this.video.style.display = 'none';
    const placeholder = this.container.querySelector('.simulated-face');
    if (placeholder) placeholder.style.display = 'block';
    
    return false;
  }

  /**
   * Stops the camera feed to free resource.
   */
  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    if (this.video) {
      this.video.srcObject = null;
    }
    this.stopScan();
  }

  /**
   * Starts the mock scan animation (3 seconds).
   */
  startScan() {
    if (this.isScanning) return;
    this.isScanning = true;
    
    // Add visual scan bar styling
    this.container.classList.add('scanning');
    
    // Reset progress bar
    this.progressFill.style.width = '0%';
    this.progressText.textContent = 'Iniciando escaneo... 0%';
    
    let progress = 0;
    const duration = 3000; // 3 seconds scan
    const stepTime = 100;
    const increment = (stepTime / duration) * 100;
    
    this.scanInterval = setInterval(() => {
      progress += increment;
      if (progress >= 100) {
        progress = 100;
        this.progressFill.style.width = '100%';
        this.progressText.textContent = '¡Listo! Rostro verificado 100%';
        
        clearInterval(this.scanInterval);
        setTimeout(() => {
          this.stopScan();
          if (this.onComplete) this.onComplete(true);
        }, 500);
      } else {
        this.progressFill.style.width = `${progress}%`;
        this.progressText.textContent = `Escaneando rostro... ${Math.round(progress)}%`;
      }
    }, stepTime);
  }

  stopScan() {
    this.isScanning = false;
    if (this.scanInterval) {
      clearInterval(this.scanInterval);
      this.scanInterval = null;
    }
    if (this.container) {
      this.container.classList.remove('scanning');
    }
  }
}
