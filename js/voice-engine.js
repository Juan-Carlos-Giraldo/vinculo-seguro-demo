/* Voice Engine Wrapper for Web Speech API */

class VoiceEngine {
  constructor() {
    this.synth = window.speechSynthesis;
    this.voice = null;
    this.enabled = true;
    this.rate = 0.85; // Despacio y claro para personas mayores
    this.pitch = 1.0;
    this.currentUtterance = null;
    
    // Bind voices loaded event
    if (this.synth) {
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = () => this.loadVoices();
      }
      this.loadVoices();
    }
  }

  loadVoices() {
    if (!this.synth) return;
    const voices = this.synth.getVoices();
    // Preferencia: Español (Colombia) -> Español (España) -> Cualquiera de España
    this.voice = voices.find(v => v.lang === 'es-CO') 
      || voices.find(v => v.lang === 'es-ES')
      || voices.find(v => v.lang.startsWith('es'))
      || null;
  }

  speak(text, onStartCallback = null, onEndCallback = null) {
    if (!this.synth) {
      if (onEndCallback) onEndCallback();
      return;
    }

    this.stop(); // Stop any current speech

    if (!this.enabled) {
      if (onEndCallback) onEndCallback();
      return;
    }

    // Clean text (remove brackets/extra symbols)
    const cleanText = text.replace(/[\*\_\#]/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    if (this.voice) {
      utterance.voice = this.voice;
    }
    utterance.rate = this.rate;
    utterance.pitch = this.pitch;
    utterance.lang = this.voice ? this.voice.lang : 'es-ES';

    utterance.onstart = () => {
      this.currentUtterance = utterance;
      // Toggle speaking visual indicator
      const avatar = document.getElementById('assistant-avatar');
      if (avatar) avatar.classList.add('speaking');
      if (onStartCallback) onStartCallback();
    };

    utterance.onend = () => {
      this.currentUtterance = null;
      const avatar = document.getElementById('assistant-avatar');
      if (avatar) avatar.classList.remove('speaking');
      if (onEndCallback) onEndCallback();
    };

    utterance.onerror = (event) => {
      console.warn('Voice Engine Error:', event);
      this.currentUtterance = null;
      const avatar = document.getElementById('assistant-avatar');
      if (avatar) avatar.classList.remove('speaking');
      if (onEndCallback) onEndCallback();
    };

    this.synth.speak(utterance);
  }

  pause() {
    if (this.synth && this.synth.speaking && !this.synth.paused) {
      this.synth.pause();
      return true;
    }
    return false;
  }

  resume() {
    if (this.synth && this.synth.paused) {
      this.synth.resume();
      return true;
    }
    return false;
  }

  stop() {
    if (this.synth) {
      this.synth.cancel();
      const avatar = document.getElementById('assistant-avatar');
      if (avatar) avatar.classList.remove('speaking');
    }
  }

  toggle(state) {
    this.enabled = (state !== undefined) ? state : !this.enabled;
    if (!this.enabled) {
      this.stop();
    }
    return this.enabled;
  }

  setRate(value) {
    this.rate = parseFloat(value);
  }
}

export const voiceEngine = new VoiceEngine();
