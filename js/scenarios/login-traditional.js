import { voiceEngine } from '../voice-engine.js';
import { coNav } from '../co-navigation.js';

export class LoginTraditionalScenario {
  constructor(app) {
    this.app = app;
    this.userId = '';
    this.userPin = '';
    this.activeField = 'user'; // 'user' | 'pin'
    this.attempts = 3;
    this.isInitialized = false;
  }

  init() {
    if (this.isInitialized) return;

    const keypad = document.querySelector('.keypad');
    const userField = document.getElementById('input-user-id');
    const pinDots = document.querySelectorAll('.pin-dot');
    const errorMsg = document.getElementById('login-error');
    const enterBtn = document.getElementById('btn-login-submit');
    const returnBtn = document.getElementById('btn-back-traditional');

    // Prevent virtual keyboard from opening on touch screen
    userField.addEventListener('focus', (e) => {
      e.target.blur();
      this.setActiveField('user');
    });

    document.getElementById('input-pin-container').addEventListener('click', () => {
      this.setActiveField('pin');
    });

    // Keypad binding
    keypad.addEventListener('click', (e) => {
      const btn = e.target.closest('.keypad-btn');
      if (!btn) return;

      const val = btn.dataset.val;
      errorMsg.style.display = 'none';

      if (val === 'clear') {
        this.clearActive();
      } else if (val === 'backspace') {
        this.backspaceActive();
      } else if (val !== undefined) {
        this.appendActive(val);
      }
    });

    enterBtn.addEventListener('click', () => {
      this.validateLogin();
    });

    returnBtn.addEventListener('click', () => {
      this.app.navigateTo('auth-choice');
    });

    this.isInitialized = true;
  }

  setActiveField(field) {
    this.activeField = field;
    const userField = document.getElementById('input-user-id');
    const pinContainer = document.getElementById('input-pin-container');

    if (field === 'user') {
      userField.style.borderColor = 'var(--color-primary)';
      pinContainer.style.borderColor = 'var(--color-border)';
      coNav.pointTo('#input-user-id');
    } else {
      userField.style.borderColor = 'var(--color-border)';
      pinContainer.style.borderColor = 'var(--color-primary)';
      coNav.pointTo('#input-pin-container');
    }
  }

  appendActive(val) {
    const userField = document.getElementById('input-user-id');
    const pinDots = document.querySelectorAll('.pin-dot');

    if (this.activeField === 'user') {
      if (this.userId.length < 10) {
        this.userId += val;
        userField.value = this.userId;
      }
      if (this.userId.length >= 6) {
        // Auto jump to PIN if username looks complete
        setTimeout(() => this.setActiveField('pin'), 300);
      }
    } else {
      if (this.userPin.length < 4) {
        this.userPin += val;
        pinDots[this.userPin.length - 1].classList.add('filled');
      }
      if (this.userPin.length === 4) {
        coNav.pointTo('#btn-login-submit');
      }
    }
  }

  backspaceActive() {
    const userField = document.getElementById('input-user-id');
    const pinDots = document.querySelectorAll('.pin-dot');

    if (this.activeField === 'user') {
      this.userId = this.userId.slice(0, -1);
      userField.value = this.userId;
    } else {
      if (this.userPin.length > 0) {
        pinDots[this.userPin.length - 1].classList.remove('filled');
        this.userPin = this.userPin.slice(0, -1);
      }
    }
  }

  clearActive() {
    const userField = document.getElementById('input-user-id');
    const pinDots = document.querySelectorAll('.pin-dot');

    if (this.activeField === 'user') {
      this.userId = '';
      userField.value = '';
    } else {
      this.userPin = '';
      pinDots.forEach(dot => dot.classList.remove('filled'));
    }
  }

  start() {
    this.init();
    this.userId = '';
    this.userPin = '';
    document.getElementById('input-user-id').value = '';
    document.querySelectorAll('.pin-dot').forEach(dot => dot.classList.remove('filled'));
    document.getElementById('login-error').style.display = 'none';

    this.attempts = 3;

    voiceEngine.speak(
      "Por favor, use el teclado de abajo para escribir su número de usuario. Luego, presione en el recuadro del PIN para ingresar sus cuatro números de seguridad.",
      null,
      () => {
        this.setActiveField('user');
      }
    );
  }

  validateLogin() {
    const errorMsg = document.getElementById('login-error');
    
    if (!this.userId) {
      voiceEngine.speak("Por favor, ingrese su número de usuario primero.");
      errorMsg.textContent = "Ingrese su número de usuario";
      errorMsg.style.display = 'flex';
      this.setActiveField('user');
      return;
    }

    if (this.userPin.length < 4) {
      voiceEngine.speak("El PIN debe tener cuatro números. Inténtelo de nuevo.");
      errorMsg.textContent = "El PIN debe tener 4 dígitos";
      errorMsg.style.display = 'flex';
      this.setActiveField('pin');
      return;
    }

    const mockPin = this.app.mockData.usuario.pin_valido;

    if (this.userPin === mockPin) {
      coNav.clearAll();
      voiceEngine.speak("Acceso correcto. Bienvenido Don Carlos Ramírez.", null, () => {
        this.app.loginUser();
      });
    } else {
      this.attempts--;
      this.clearActive();
      this.userPin = '';
      this.setActiveField('pin');

      if (this.attempts > 0) {
        voiceEngine.speak(`El PIN es incorrecto. Volvamos a intentarlo juntos. Le quedan ${this.attempts} intentos.`);
        errorMsg.textContent = `PIN incorrecto. Volvamos a intentarlo juntos. Intentos: ${this.attempts}`;
        errorMsg.style.display = 'flex';
      } else {
        coNav.clearAll();
        voiceEngine.speak("Se han agotado los intentos. Por seguridad, vamos a contactar a un asesor para ayudarle.");
        setTimeout(() => {
          this.app.navigateTo('auth-support');
        }, 1500);
      }
    }
  }

  stop() {
    coNav.clearAll();
    voiceEngine.stop();
  }
}
