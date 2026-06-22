/* Facilitator panel utility for evaluation and demo runs */

class FacilitatorPanel {
  constructor(app) {
    this.app = app;
    this.panel = null;
    this.visible = false;
  }

  init() {
    // Inject custom styles for facilitator panel
    const style = document.createElement('style');
    style.textContent = `
      .facilitator-toggle-btn {
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 10000;
        background-color: #334155;
        color: white;
        border: none;
        border-radius: 50%;
        width: 50px;
        height: 50px;
        font-size: 1.5rem;
        cursor: pointer;
        box-shadow: 0 4px 10px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.2s;
      }
      .facilitator-toggle-btn:hover {
        transform: scale(1.05);
      }
      .facilitator-panel {
        position: fixed;
        bottom: 80px;
        right: 20px;
        width: 320px;
        background-color: #1e293b;
        color: #f8fafc;
        border: 2px solid #475569;
        border-radius: 16px;
        padding: 20px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.4);
        z-index: 10000;
        display: none;
        flex-direction: column;
        gap: 15px;
        font-size: 0.95rem;
        font-family: sans-serif;
      }
      .facilitator-panel.active {
        display: flex;
      }
      .facilitator-title {
        font-size: 1.1rem;
        font-weight: 700;
        border-bottom: 1px solid #475569;
        padding-bottom: 8px;
        color: #38bdf8;
        display: flex;
        justify-content: space-between;
      }
      .facilitator-section {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .facilitator-section-title {
        font-size: 0.8rem;
        text-transform: uppercase;
        letter-spacing: 1px;
        color: #94a3b8;
        font-weight: bold;
      }
      .facilitator-btn-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
      }
      .fac-btn {
        background-color: #334155;
        color: white;
        border: 1px solid #475569;
        padding: 8px 10px;
        font-size: 0.8rem;
        border-radius: 6px;
        cursor: pointer;
        transition: background-color 0.2s;
        text-align: center;
      }
      .fac-btn:hover {
        background-color: #475569;
      }
      .fac-btn-active {
        background-color: #0284c7;
        border-color: #0ea5e9;
      }
      .fac-slider-group {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .fac-slider {
        flex: 1;
      }
    `;
    document.head.appendChild(style);

    // Create Toggle Button
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'facilitator-toggle-btn';
    toggleBtn.innerHTML = '⚙️';
    toggleBtn.title = "Panel de Facilitador (Ctrl+Shift+F)";
    document.body.appendChild(toggleBtn);

    // Create Panel
    this.panel = document.createElement('div');
    this.panel.className = 'facilitator-panel';
    this.panel.innerHTML = `
      <div class="facilitator-title">
        <span>Evaluador Vínculo Seguro</span>
        <span style="font-size:0.75rem; color:#94a3b8;">v1.0</span>
      </div>
      <div class="facilitator-section">
        <div class="facilitator-section-title">Saltar a Pantalla</div>
        <div class="facilitator-btn-grid">
          <button class="fac-btn" data-screen="welcome">Bienvenida</button>
          <button class="fac-btn" data-screen="auth-choice">Auth Opción</button>
          <button class="fac-btn" data-screen="auth-biometric">Scan Rostro</button>
          <button class="fac-btn" data-screen="auth-traditional">Login PIN</button>
          <button class="fac-btn" data-screen="dashboard">Dashboard</button>
          <button class="fac-btn" data-screen="auth-support">Llamar Soporte</button>
        </div>
      </div>
      <div class="facilitator-section">
        <div class="facilitator-section-title">Pasos Transferencia</div>
        <div class="facilitator-btn-grid">
          <button class="fac-btn" data-tx-step="0">Paso 0: Elegir</button>
          <button class="fac-btn" data-tx-step="1">Paso 1: Datos</button>
          <button class="fac-btn" data-tx-step="2">Paso 2: Vocal</button>
          <button class="fac-btn" data-tx-step="3">Paso 3: Seguro</button>
          <button class="fac-btn" data-tx-step="4">Paso 4: Éxito</button>
        </div>
      </div>
      <div class="facilitator-section">
        <div class="facilitator-section-title">Acciones Rápidas</div>
        <div class="facilitator-btn-grid" style="grid-template-columns:1fr;">
          <button class="fac-btn" id="fac-prefill-tx">Autocompletar Formulario Tx</button>
          <button class="fac-btn" id="fac-reset-balance">Restablecer Saldo ($850.000)</button>
        </div>
      </div>
      <div class="facilitator-section">
        <div class="facilitator-section-title">Ajustes Asistente</div>
        <div class="fac-slider-group">
          <span>Voz:</span>
          <input type="range" min="0.5" max="1.5" step="0.1" value="0.85" class="fac-slider" id="fac-voice-rate">
          <span id="fac-rate-val">0.85x</span>
        </div>
        <div class="fac-slider-group">
          <span>Co-Nav:</span>
          <button class="fac-btn fac-btn-active" id="fac-toggle-conav" style="flex:1;">Activo</button>
        </div>
      </div>
    `;
    document.body.appendChild(this.panel);

    // Event Listeners
    toggleBtn.addEventListener('click', () => this.togglePanel());
    
    // Screen buttons click handler
    this.panel.querySelectorAll('[data-screen]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const screenName = e.target.dataset.screen;
        if (screenName === 'dashboard') {
          this.app.loginUser();
        } else {
          this.app.navigateTo(screenName);
        }
      });
    });

    // Transaction Step handler
    this.panel.querySelectorAll('[data-tx-step]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const stepNum = parseInt(e.target.dataset.tx-step, 10);
        // Force navigate to dashboard first if not logged in
        if (!this.app.isLoggedIn) {
          this.app.loginUser();
        }
        this.app.navigateTo('dashboard');
        this.app.txScenario.goToStep(stepNum);
      });
    });

    // Prefill form
    document.getElementById('fac-prefill-tx').addEventListener('click', () => {
      if (this.app.currentScreen !== 'dashboard' || this.app.txScenario.step !== 1) {
        this.app.loginUser();
        this.app.navigateTo('dashboard');
        this.app.txScenario.goToStep(1);
      }
      
      const accField = document.getElementById('input-tx-account');
      const amtField = document.getElementById('input-tx-amount');
      
      this.app.txScenario.accountNum = '409357691140';
      accField.value = '4093 5769 1140';
      
      this.app.txScenario.amountNum = '100000';
      amtField.value = '100.000';
      
      this.app.txScenario.validateStep1();
    });

    // Reset balance
    document.getElementById('fac-reset-balance').addEventListener('click', () => {
      this.app.mockData.usuario.saldo = 850000;
      this.app.updateUserHeader();
    });

    // Voice rate controller
    const slider = document.getElementById('fac-voice-rate');
    const valText = document.getElementById('fac-rate-val');
    slider.addEventListener('input', (e) => {
      const val = e.target.value;
      valText.textContent = `${val}x`;
      this.app.voiceEngine.setRate(val);
    });

    // Co-navigation toggle
    const conavToggle = document.getElementById('fac-toggle-conav');
    conavToggle.addEventListener('click', () => {
      const active = this.app.coNav.enabled;
      this.app.coNav.toggle(!active);
      if (active) {
        conavToggle.textContent = 'Inactivo';
        conavToggle.classList.remove('fac-btn-active');
      } else {
        conavToggle.textContent = 'Activo';
        conavToggle.classList.add('fac-btn-active');
      }
    });

    // Keyboard trigger Ctrl+Shift+F
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'F') {
        e.preventDefault();
        this.togglePanel();
      }
    });

    // Auto-show panel if URL contains query param
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('facilitator') === '1') {
      this.togglePanel(true);
    }
  }

  togglePanel(state) {
    this.visible = (state !== undefined) ? state : !this.visible;
    if (this.visible) {
      this.panel.classList.add('active');
    } else {
      this.panel.classList.remove('active');
    }
  }
}

export const initFacilitator = (app) => {
  const panel = new FacilitatorPanel(app);
  panel.init();
  return panel;
};
