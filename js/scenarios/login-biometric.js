import { voiceEngine } from '../voice-engine.js';
import { coNav } from '../co-navigation.js';
import { FaceBiometric } from '../face-biometric.js';

export class LoginBiometricScenario {
  constructor(app) {
    this.app = app;
    this.biometric = null;
    this.isInitialized = false;
  }

  init() {
    if (this.isInitialized) return;
    
    const video = document.getElementById('video-stream');
    const container = document.getElementById('face-oval-container');
    const progressFill = document.querySelector('.scan-progress-fill');
    const progressText = document.querySelector('.scan-progress-text');
    const startBtn = document.getElementById('btn-start-scan');
    const altBtn = document.getElementById('btn-alt-method');
    const cancelBtn = document.getElementById('btn-cancel-scan');
    const progressContainer = document.querySelector('.scan-progress-container');

    this.biometric = new FaceBiometric(
      video,
      container,
      progressFill,
      progressText,
      (success) => {
        if (success) {
          this.handleSuccess();
        }
      }
    );

    // Button Bindings
    startBtn.addEventListener('click', () => {
      progressContainer.classList.add('active');
      coNav.clearAll();
      voiceEngine.speak("Por favor, quédese quieto mirando el círculo mientras revisamos su rostro.");
      this.biometric.startScan();
    });

    altBtn.addEventListener('click', () => {
      this.biometric.stopCamera();
      this.app.navigateTo('auth-traditional');
    });

    cancelBtn.addEventListener('click', () => {
      this.biometric.stopCamera();
      this.app.navigateTo('auth-choice');
    });

    this.isInitialized = true;
  }

  async start() {
    this.init();
    
    // Clear old state
    const progressContainer = document.querySelector('.scan-progress-container');
    if (progressContainer) progressContainer.classList.remove('active');
    this.biometric.stopScan();

    // Trigger voice guide
    voiceEngine.speak(
      "Vamos a ingresar con su rostro. Mire al círculo de la pantalla. Si tiene problemas, puede presionar el botón rojo para usar su PIN.",
      null,
      () => {
        // Point helper finger to scan button
        coNav.pointTo('#btn-start-scan');
      }
    );

    // Initialize Camera
    const cameraSuccess = await this.biometric.startCamera();
    if (!cameraSuccess) {
      // Auto fallback if camera denied and user has facilitator options or just alert
      console.log("No camera detected or permission denied. Staying in simulation mode.");
    }
  }

  handleSuccess() {
    this.biometric.stopCamera();
    voiceEngine.speak("¡Excelente! Le he reconocido. Bienvenido Don Carlos Ramírez.", null, () => {
      this.app.loginUser(); // Set session state to Carlos
    });
  }

  stop() {
    if (this.biometric) {
      this.biometric.stopCamera();
    }
    coNav.clearAll();
    voiceEngine.stop();
  }
}
