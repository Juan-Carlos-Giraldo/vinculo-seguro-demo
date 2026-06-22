import { voiceEngine } from '../voice-engine.js';
import { coNav } from '../co-navigation.js';

export class TransactionScenario {
  constructor(app) {
    this.app = app;
    this.step = 0; // 0: select, 1: inputs, 2: vocal validation, 3: privacy confirm, 4: success
    this.txType = null;
    this.accountNum = '';
    this.amountNum = '';
    this.isInitialized = false;
  }

  init() {
    if (this.isInitialized) return;

    // STEP 0 Element bindings
    const typeList = document.getElementById('tx-type-list');
    typeList.addEventListener('click', (e) => {
      const item = e.target.closest('.menu-item');
      if (!item) return;

      this.txType = item.dataset.type;
      if (this.txType === 'enviar') {
        this.goToStep(1);
      } else {
        voiceEngine.speak("Para este ejemplo práctico, por favor seleccione la opción Enviar dinero.");
        coNav.pointTo('[data-type="enviar"]');
      }
    });

    // STEP 1 Element bindings
    const accountInput = document.getElementById('input-tx-account');
    const amountInput = document.getElementById('input-tx-amount');
    const step1Btn = document.getElementById('btn-tx-step1-next');
    const step1Back = document.getElementById('btn-tx-step1-back');

    // Prevent direct mobile keypad open if needed, but since it's normal inputs we format them
    accountInput.addEventListener('input', (e) => {
      // Force numerical and group by 4
      let clean = e.target.value.replace(/\D/g, '');
      if (clean.length > 12) clean = clean.slice(0, 12);
      this.accountNum = clean;
      
      // Format visually: 1234 5678 9012
      const matches = clean.match(/\d{1,4}/g);
      e.target.value = matches ? matches.join(' ') : '';
    });

    amountInput.addEventListener('input', (e) => {
      let clean = e.target.value.replace(/\D/g, '');
      this.amountNum = clean;
      e.target.value = clean ? parseInt(clean, 10).toLocaleString('es-CO') : '';
    });

    step1Btn.addEventListener('click', () => {
      this.validateStep1();
    });

    step1Back.addEventListener('click', () => {
      this.goToStep(0);
    });

    // STEP 2 Element bindings
    const step2Btn = document.getElementById('btn-tx-step2-next');
    const step2Back = document.getElementById('btn-tx-step2-back');

    step2Btn.addEventListener('click', () => {
      this.goToStep(3);
    });

    step2Back.addEventListener('click', () => {
      this.goToStep(1);
    });

    // STEP 3 Element bindings
    const step3Confirm = document.getElementById('btn-tx-step3-confirm');
    const step3Back = document.getElementById('btn-tx-step3-back');
    const amountEye = document.getElementById('toggle-amount-visibility');

    step3Confirm.addEventListener('click', () => {
      this.goToStep(4);
    });

    step3Back.addEventListener('click', () => {
      this.goToStep(1);
    });

    amountEye.addEventListener('click', () => {
      const maskedEl = document.getElementById('confirm-masked-amount');
      const realAmount = parseInt(this.amountNum, 10).toLocaleString('es-CO') + " Pesos";
      
      if (maskedEl.classList.contains('private-masked')) {
        maskedEl.textContent = realAmount;
        maskedEl.classList.remove('private-masked');
        amountEye.textContent = '👁️ Ocultar';
      } else {
        maskedEl.textContent = '● ● ● ● ● ●';
        maskedEl.classList.add('private-masked');
        amountEye.textContent = '👁️ Ver monto';
      }
    });

    // STEP 4 Element bindings
    const successBtn = document.getElementById('btn-tx-success-finish');
    successBtn.addEventListener('click', () => {
      this.resetTx();
      this.goToStep(0);
    });

    this.isInitialized = true;
  }

  start() {
    this.init();
    this.resetTx();
    this.goToStep(0);
  }

  resetTx() {
    this.step = 0;
    this.txType = null;
    this.accountNum = '';
    this.amountNum = '';
    
    document.getElementById('input-tx-account').value = '';
    document.getElementById('input-tx-amount').value = '';
    document.getElementById('confirm-masked-amount').textContent = '● ● ● ● ● ●';
    document.getElementById('confirm-masked-amount').classList.add('private-masked');
    document.getElementById('toggle-amount-visibility').textContent = '👁️ Ver monto';
  }

  goToStep(stepNum) {
    this.step = stepNum;
    
    // Hide all step panels inside transaction screen container
    document.querySelectorAll('.tx-step-panel').forEach(p => p.style.display = 'none');
    
    // Show active step panel
    const activePanel = document.getElementById(`tx-step-${stepNum}`);
    if (activePanel) activePanel.style.display = 'block';

    coNav.clearAll();

    switch (stepNum) {
      case 0:
        voiceEngine.speak(
          "¿Qué tipo de transacción desea hacer? Puede Retirar, Consignar o Enviar dinero. Seleccione la opción Enviar para continuar con este ejercicio.",
          null,
          () => {
            coNav.pointTo('[data-type="enviar"]');
          }
        );
        break;

      case 1:
        voiceEngine.speak(
          "Paso uno. Escriba el número de cuenta a la que enviará el dinero. Luego, escriba el valor o monto que mandará.",
          null,
          () => {
            // Auto fill option in facilitator panel or co-nav point
            coNav.pointTo('#input-tx-account');
          }
        );
        break;

      case 2:
        const formattedAcct = this.accountNum.match(/\d{1,4}/g).join(' ');
        const formattedAmt = parseInt(this.amountNum, 10).toLocaleString('es-CO');
        
        // Load data in display tags
        document.getElementById('verify-account-display').textContent = formattedAcct;
        document.getElementById('verify-amount-display').textContent = `$ ${formattedAmt} Pesos`;

        // Read out loud with slow voice pacing
        const spokenAccount = this.accountNum.split('').join(' ');
        const spokenText = `Según el saldo, el número de cuenta destino es: ${spokenAccount}. Y el monto a mandar son: ${formattedAmt} pesos colombianos. ¿Todo se ve bien? ¿Continuamos?`;
        
        voiceEngine.speak(spokenText, null, () => {
          coNav.pointTo('#btn-tx-step2-next');
        });
        break;

      case 3:
        // Set values for step 3 privacy confirm
        const formattedAcct3 = this.accountNum.match(/\d{1,4}/g).join(' ');
        document.getElementById('confirm-account-display').textContent = formattedAcct3;
        document.getElementById('confirm-recipient-display').textContent = this.app.mockData.destinatarios[0].nombre;

        voiceEngine.speak(
          "Último paso de seguridad. Por su privacidad, he ocultado el valor de envío con puntos. Confirme el nombre del destinatario, que es Fantasma Ruiz, y luego presione el botón verde de abajo para enviar el dinero.",
          null,
          () => {
            coNav.pointTo('#btn-tx-step3-confirm');
          }
        );
        break;

      case 4:
        // Set success parameters
        const formattedAmt4 = parseInt(this.amountNum, 10).toLocaleString('es-CO');
        document.getElementById('success-amount-display').textContent = `$ ${formattedAmt4}`;
        document.getElementById('success-recipient-display').textContent = this.app.mockData.destinatarios[0].nombre;

        // Deduct from local user profile balance to show live state!
        this.app.mockData.usuario.saldo -= parseInt(this.amountNum, 10);
        this.app.updateUserHeader();

        voiceEngine.speak(
          "¡Dinero enviado correctamente! Todo salió perfecto. Ha sido un placer acompañarle y ayudarle en esta tarea.",
          null,
          () => {
            coNav.pointTo('#btn-tx-success-finish');
          }
        );
        break;
    }
  }

  validateStep1() {
    const accountInput = document.getElementById('input-tx-account');
    const amountInput = document.getElementById('input-tx-amount');

    if (this.accountNum.length < 12) {
      voiceEngine.speak("El número de cuenta debe tener doce números. Por favor complete los números.");
      coNav.pointTo('#input-tx-account');
      accountInput.focus();
      return;
    }

    const amt = parseInt(this.amountNum, 10);
    if (isNaN(amt) || amt <= 0) {
      voiceEngine.speak("Por favor, ingrese un monto válido mayor a cero.");
      coNav.pointTo('#input-tx-amount');
      amountInput.focus();
      return;
    }

    if (amt > this.app.mockData.usuario.saldo) {
      voiceEngine.speak("El monto a enviar es mayor a su saldo disponible. Por favor ingrese un valor menor.");
      coNav.pointTo('#input-tx-amount');
      amountInput.focus();
      return;
    }

    // Advance to vocal validation step 2
    this.goToStep(2);
  }

  stop() {
    coNav.clearAll();
    voiceEngine.stop();
  }
}
