/* Co-Navigation Helper Module */

class CoNavigation {
  constructor() {
    this.enabled = true;
    this.overlay = null;
    this.highlight = null;
    this.pointer = null;
    this.init();
  }

  init() {
    // Create elements if they do not exist
    this.overlay = document.querySelector('.co-nav-spotlight-overlay');
    if (!this.overlay) {
      this.overlay = document.createElement('div');
      this.overlay.className = 'co-nav-spotlight-overlay';
      document.body.appendChild(this.overlay);
    }

    this.highlight = document.querySelector('.co-nav-highlight');
    if (!this.highlight) {
      this.highlight = document.createElement('div');
      this.highlight.className = 'co-nav-highlight';
      this.overlay.appendChild(this.highlight);
    }

    this.pointer = document.querySelector('.agent-pointer');
    if (!this.pointer) {
      this.pointer = document.createElement('div');
      this.pointer.className = 'agent-pointer';
      this.pointer.innerHTML = '<span class="pointer-finger">🫵</span>';
      document.body.appendChild(this.pointer);
    }
  }

  /**
   * Guides user to a specific CSS selector by rendering spotlight and moving the hand cursor.
   * @param {string} selector CSS selector of target element
   */
  pointTo(selector) {
    if (!this.enabled) {
      this.clearAll();
      return;
    }

    const element = document.querySelector(selector);
    if (!element) {
      this.clearAll();
      return;
    }

    // Scroll element into view smoothly if offscreen
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Wait slightly for scroll to end before aligning spotlight
    setTimeout(() => {
      const rect = element.getBoundingClientRect();
      const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

      // Position the highlight box
      const padding = 8;
      this.highlight.style.width = `${rect.width + padding * 2}px`;
      this.highlight.style.height = `${rect.height + padding * 2}px`;
      this.highlight.style.left = `${rect.left + scrollLeft - padding}px`;
      this.highlight.style.top = `${rect.top + scrollTop - padding}px`;
      
      this.overlay.classList.add('active');
      this.highlight.classList.add('active');

      // Place pointer cursor slightly bottom-right of target element center
      const pointerX = rect.left + rect.width / 2 + 10;
      const pointerY = rect.top + rect.height / 2 + 25;

      this.pointer.style.left = `${pointerX}px`;
      this.pointer.style.top = `${pointerY}px`;
      this.pointer.classList.add('active');

      // Pulse style highlight helper
      element.classList.add('btn-ia-target');
    }, 350);
  }

  /**
   * Clears spotlight highlights and hides pointer.
   */
  clearAll() {
    // Remove pulse styling
    document.querySelectorAll('.btn-ia-target').forEach(el => {
      el.classList.remove('btn-ia-target');
    });

    if (this.overlay) this.overlay.classList.remove('active');
    if (this.highlight) this.highlight.classList.remove('active');
    if (this.pointer) this.pointer.classList.remove('active');
  }

  toggle(state) {
    this.enabled = (state !== undefined) ? state : !this.enabled;
    if (!this.enabled) {
      this.clearAll();
    }
  }
}

export const coNav = new CoNavigation();
window.coNav = coNav; // Bind to window for debugging or manual developer triggering
