/**
 * Language Switcher Component for 智影AI助手
 * Simple dropdown UI for language selection
 */

class LanguageSwitcher {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.currentLang = window.i18n ? window.i18n.currentLanguage : 'zh-CN';
    this.isOpen = false;

    this.init();
  }

  init() {
    if (!this.container) {
      console.error('Language switcher container not found');
      return;
    }

    this.render();
    this.attachEvents();

    // Listen for language changes
    if (window.i18n) {
      window.i18n.onLanguageChange((lang) => {
        this.currentLang = lang;
        this.updateDisplay();
      });
    }
  }

  render() {
    const languages = window.i18nConfig?.languages || {};

    const html = `
            <div class="language-switcher relative">
                <button class="language-toggle flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors" aria-label="Select language">
                    <span class="language-flag text-xl">${languages[this.currentLang]?.flag || '🌐'}</span>
                    <span class="language-name text-sm font-medium text-gray-700">${this.getShortName(this.currentLang)}</span>
                    <svg class="w-4 h-4 text-gray-500 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                    </svg>
                </button>
                
                <div class="language-dropdown absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 hidden z-50">
                    ${Object.entries(languages)
                      .map(
                        ([code, lang]) => `
                        <button class="language-option w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-3 ${code === this.currentLang ? 'bg-indigo-50 text-indigo-600' : ''}" data-lang="${code}">
                            <span class="text-xl">${lang.flag}</span>
                            <span class="text-sm font-medium">${lang.nativeName}</span>
                        </button>
                    `
                      )
                      .join('')}
                </div>
            </div>
        `;

    this.container.innerHTML = html;
  }

  attachEvents() {
    const toggle = this.container.querySelector('.language-toggle');
    const dropdown = this.container.querySelector('.language-dropdown');
    const options = this.container.querySelectorAll('.language-option');

    // Toggle dropdown
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleDropdown();
    });

    // Select language
    options.forEach((option) => {
      option.addEventListener('click', (e) => {
        e.stopPropagation();
        const lang = option.getAttribute('data-lang');
        this.selectLanguage(lang);
      });
    });

    // Close on outside click
    document.addEventListener('click', () => {
      if (this.isOpen) {
        this.closeDropdown();
      }
    });

    // Keyboard navigation
    toggle.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.toggleDropdown();
      }
    });
  }

  toggleDropdown() {
    const dropdown = this.container.querySelector('.language-dropdown');
    const chevron = this.container.querySelector('svg');

    if (this.isOpen) {
      this.closeDropdown();
    } else {
      dropdown.classList.remove('hidden');
      chevron.classList.add('rotate-180');
      this.isOpen = true;
    }
  }

  closeDropdown() {
    const dropdown = this.container.querySelector('.language-dropdown');
    const chevron = this.container.querySelector('svg');

    dropdown.classList.add('hidden');
    chevron.classList.remove('rotate-180');
    this.isOpen = false;
  }

  selectLanguage(lang) {
    if (lang === this.currentLang) {
      this.closeDropdown();
      return;
    }

    // Show loading state
    this.showLoading();

    // Change language
    if (window.i18n) {
      window.i18n
        .changeLanguage(lang)
        .then(() => {
          this.currentLang = lang;
          this.updateDisplay();
          this.closeDropdown();
          this.hideLoading();

          // Show success notification
          this.showNotification('语言已切换', 'success');
        })
        .catch((error) => {
          console.error('Failed to change language:', error);
          this.hideLoading();
          this.showNotification('切换失败，请重试', 'error');
        });
    }
  }

  updateDisplay() {
    const languages = window.i18nConfig?.languages || {};
    const flag = this.container.querySelector('.language-flag');
    const name = this.container.querySelector('.language-name');
    const options = this.container.querySelectorAll('.language-option');

    if (flag) flag.textContent = languages[this.currentLang]?.flag || '🌐';
    if (name) name.textContent = this.getShortName(this.currentLang);

    // Update active state
    options.forEach((option) => {
      const optionLang = option.getAttribute('data-lang');
      if (optionLang === this.currentLang) {
        option.classList.add('bg-indigo-50', 'text-indigo-600');
      } else {
        option.classList.remove('bg-indigo-50', 'text-indigo-600');
      }
    });
  }

  getShortName(lang) {
    const shortNames = {
      'zh-CN': '中文',
      en: 'EN',
      ja: '日本語',
      ko: '한국어',
      es: 'ES',
      fr: 'FR',
      de: 'DE',
      pt: 'PT',
      ru: 'РУ',
      ar: 'AR',
      hi: 'HI',
      th: 'TH',
    };

    return shortNames[lang] || lang;
  }

  showLoading() {
    const toggle = this.container.querySelector('.language-toggle');
    toggle.classList.add('opacity-50', 'cursor-wait');
    toggle.disabled = true;
  }

  hideLoading() {
    const toggle = this.container.querySelector('.language-toggle');
    toggle.classList.remove('opacity-50', 'cursor-wait');
    toggle.disabled = false;
  }

  showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `fixed bottom-4 right-4 px-4 py-3 rounded-lg shadow-lg transform transition-all duration-300 translate-y-full ${
      type === 'success'
        ? 'bg-green-500 text-white'
        : type === 'error'
          ? 'bg-red-500 text-white'
          : 'bg-gray-800 text-white'
    }`;
    notification.textContent = message;

    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => {
      notification.classList.remove('translate-y-full');
    }, 10);

    // Remove after 3 seconds
    setTimeout(() => {
      notification.classList.add('translate-y-full');
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
}

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    // Look for language switcher containers
    const containers = document.querySelectorAll('[data-language-switcher]');
    containers.forEach((container) => {
      new LanguageSwitcher(container.id);
    });
  });
} else {
  // DOM already loaded
  const containers = document.querySelectorAll('[data-language-switcher]');
  containers.forEach((container) => {
    new LanguageSwitcher(container.id);
  });
}

// Export for manual initialization
window.LanguageSwitcher = LanguageSwitcher;
