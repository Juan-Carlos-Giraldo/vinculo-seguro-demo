/* App Orquestador Principal - Vínculo Seguro */

import { voiceEngine } from './voice-engine.js';
import { coNav } from './co-navigation.js';
import { LoginBiometricScenario } from './scenarios/login-biometric.js';
import { LoginTraditionalScenario } from './scenarios/login-traditional.js';
import { TransactionScenario } from './scenarios/transaction.js';
import { initFacilitator } from './facilitator.js';

class AppController {
  constructor() {
    this.currentScreen = 'welcome';
    this.isLoggedIn = false;
    this.mockData = null;
    this.voiceEngine = voiceEngine;
    this.coNav = coNav;
    
    // Scenarios
    this.bioScenario = new LoginBiometricScenario(this);
    this.traditionalScenario = new LoginTraditionalScenario(this);
    this.txScenario = new TransactionScenario(this);
  }

  async init() {
    // 1. Fetch Mock Database
    try {
      const response = await fetch('./data/bank-mock.json');
      this.mockData = await response.json();
    } catch (err) {
      console.warn("Failed to load JSON data via fetch. Fallback object loaded locally.", err);
      // Hardcoded fallback data in case of file protocol restrictions
      this.mockData = {
        "usuario": {
          "id": "demo-001",
          "nombre": "Don Carlos",
          "apellido": "Ramírez",
          "edad": 72,
          "banco": "BancoSeguro Demo",
          "cuenta": "4093 5769 1140",
          "saldo": 850000,
          "pin_valido": "1234",
          "avatar": "👴"
        },
        "destinatarios": [
          {
            "id": "dest-001",
            "nombre": "Fantasma Ruiz",
            "cuenta": "1234 5678 9012",
            "banco": "BancoColombia Demo"
          }
        ]
      };
    }

    // 2. Global Accessibility Bindings
    const contrastBtn = document.getElementById('btn-accessibility-contrast');
    contrastBtn.addEventListener('click', () => {
      document.body.classList.toggle('high-contrast');
      contrastBtn.classList.toggle('active');
    });

    const voiceToggleBtn = document.getElementById('btn-accessibility-voice');
    voiceToggleBtn.addEventListener('click', () => {
      const active = this.voiceEngine.toggle();
      voiceToggleBtn.classList.toggle('active', active);
    });

    // Assistant Subtitle bubble UI binding
    const subtitleToggle = document.getElementById('btn-voice-subtitle');
    const bubbleContainer = document.getElementById('assistant-bubble-container');
    subtitleToggle.addEventListener('click', () => {
      const active = bubbleContainer.style.display !== 'none';
      bubbleContainer.style.display = active ? 'none' : 'flex';
      subtitleToggle.classList.toggle('active', !active);
    });

    // Assistant Pause Voice button inside bubble
    const pauseBtn = document.getElementById('btn-voice-pause');
    pauseBtn.addEventListener('click', () => {
      if (this.voiceEngine.synth.paused) {
        this.voiceEngine.resume();
        pauseBtn.textContent = '⏸️ Pausar Voz';
      } else {
        this.voiceEngine.pause();
        pauseBtn.textContent = '▶️ Reanudar';
      }
    });

    // 3. Welcome screen button binds
    document.getElementById('btn-start-ia').addEventListener('click', () => {
      this.navigateTo('auth-choice');
    });

    document.getElementById('btn-call-now').addEventListener('click', () => {
      this.navigateTo('auth-support');
    });

    // 4. Auth Choice screen binds
    document.getElementById('btn-choice-bio').addEventListener('click', () => {
      this.navigateTo('auth-biometric');
    });

    document.getElementById('btn-choice-trad').addEventListener('click', () => {
      this.navigateTo('auth-traditional');
    });

    document.getElementById('btn-call-support').addEventListener('click', () => {
      this.navigateTo('auth-support');
    });

    // Support screen close
    document.getElementById('btn-end-call').addEventListener('click', () => {
      this.navigateTo('welcome');
    });

    // 5. Initialize scenarios
    this.bioScenario.init();
    this.traditionalScenario.init();
    this.txScenario.init();

    // 6. Setup Facilitator Panel
    initFacilitator(this);

    // 7. Render Welcome Screen
    this.navigateTo('welcome');
  }

  navigateTo(screenId) {
    // Stop scenarios
    this.bioScenario.stop();
    this.traditionalScenario.stop();
    this.txScenario.stop();
    this.coNav.clearAll();

    // Reset screen DOM activation classes
    document.querySelectorAll('.screen').forEach(scr => {
      scr.classList.remove('active');
    });

    const target = document.getElementById(`screen-${screenId}`);
    if (target) {
      target.classList.add('active');
      this.currentScreen = screenId;
    }

    // Trigger scenario entry scripts
    if (screenId === 'welcome') {
      this.isLoggedIn = false;
      document.getElementById('header-user-badge').style.display = 'none';
      this.updateAssistantBubble("¡Hola! Bienvenido a Vínculo Seguro. Estoy aquí para acompañarle paso a paso. ¿Cómo le gustaría continuar hoy?");
      this.voiceEngine.speak("¡Hola! Bienvenido a Vínculo Seguro. Estoy aquí para acompañarle paso a paso. ¿Cómo le gustaría continuar hoy?", null, () => {
        this.coNav.pointTo('#btn-start-ia');
      });
    } 
    else if (screenId === 'auth-choice') {
      this.updateAssistantBubble("Para ingresar a su banco, puede usar su rostro con la cámara, o usar su clave tradicional. ¿Cuál prefiere?");
      this.voiceEngine.speak("Para ingresar a su banco, puede usar su rostro con la cámara, o usar su clave tradicional. ¿Cuál prefiere?", null, () => {
        this.coNav.pointTo('#btn-choice-bio');
      });
    }
    else if (screenId === 'auth-biometric') {
      this.updateAssistantBubble("Posicione su cara frente a la pantalla.");
      this.bioScenario.start();
    }
    else if (screenId === 'auth-traditional') {
      this.updateAssistantBubble("Ingrese su número y PIN de seguridad.");
      this.traditionalScenario.start();
    }
    else if (screenId === 'auth-support') {
      this.updateAssistantBubble("Llamando a soporte técnico. Un asesor le atenderá enseguida.");
      this.startSupportCall();
    }
    else if (screenId === 'dashboard') {
      this.updateAssistantBubble("Ya ingresó de forma segura. ¿Qué operación bancaria desea hacer hoy?");
      this.txScenario.start();
    }
  }

  updateAssistantBubble(text) {
    const textEl = document.getElementById('assistant-speech-text');
    if (textEl) {
      textEl.textContent = text;
    }
  }

  loginUser() {
    this.isLoggedIn = true;
    this.updateUserHeader();
    this.navigateTo('dashboard');
  }

  updateUserHeader() {
    const badge = document.getElementById('header-user-badge');
    const user = this.mockData.usuario;
    
    // User profile updates
    document.getElementById('header-user-name').textContent = user.nombre;
    document.getElementById('dashboard-greeting').textContent = `Buenas tardes, ${user.nombre} 👴`;
    
    // Balance displays
    const balanceStr = `$ ${user.saldo.toLocaleString('es-CO')}`;
    document.getElementById('dashboard-balance').textContent = balanceStr;
    
    badge.style.display = 'flex';
  }

  startSupportCall() {
    this.voiceEngine.speak("Conectando videollamada con soporte en vivo. Por favor espere...");
    const timerEl = document.getElementById('support-timer');
    let seconds = 0;
    
    if (this.supportInterval) clearInterval(this.supportInterval);
    
    this.supportInterval = setInterval(() => {
      seconds++;
      const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
      const secs = (seconds % 60).toString().padStart(2, '0');
      timerEl.textContent = `${mins}:${secs}`;
    }, 1000);
  }
}

// Start App when DOM loaded
window.addEventListener('DOMContentLoaded', () => {
  const app = new AppController();
  app.init();
  window.app = app; // Accessible on window for debugging or facilitator manual control
});
