/**
 * Mobile / Android PWA device capabilities:
 * - Service Worker registration (offline Airplane Mode)
 * - Native Chrome "Install App" prompt handling (beforeinstallprompt)
 * - Screen Wake Lock API (keeps phone screen awake during study flights)
 * - Android Haptic feedback (navigator.vibrate)
 * - Touchdown notifications
 */

class MobileDeviceServices {
  constructor() {
    this.deferredInstallPrompt = null;
    this.isInstalled =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    this.wakeLockSentinel = null;
    this.wakeLockWanted = false;
    this.swRegistration = null;
    this.listeners = new Set();

    this._initInstallListener();
    this._initVisibilityWakeLock();
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _notify() {
    for (const fn of this.listeners) fn(this.getStatus());
  }

  getStatus() {
    return {
      isInstalled: this.isInstalled,
      canInstall: Boolean(this.deferredInstallPrompt) && !this.isInstalled,
      wakeLockActive: Boolean(this.wakeLockSentinel),
      wakeLockSupported: 'wakeLock' in navigator
    };
  }

  async registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return null;
    try {
      this.swRegistration = await navigator.serviceWorker.register('./sw.js', { scope: './' });
      return this.swRegistration;
    } catch {
      return null;
    }
  }

  _initInstallListener() {
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      this._notify();
    });

    window.addEventListener('appinstalled', () => {
      this.deferredInstallPrompt = null;
      this.isInstalled = true;
      this.haptic('purchase');
      this._notify();
    });
  }

  async promptInstall() {
    if (!this.deferredInstallPrompt) return false;
    this.deferredInstallPrompt.prompt();
    const { outcome } = await this.deferredInstallPrompt.userChoice;
    this.deferredInstallPrompt = null;
    if (outcome === 'accepted') {
      this.isInstalled = true;
    }
    this._notify();
    return outcome === 'accepted';
  }

  _initVisibilityWakeLock() {
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.wakeLockWanted) {
        this.acquireWakeLock();
      }
    });
  }

  async acquireWakeLock() {
    this.wakeLockWanted = true;
    if (!('wakeLock' in navigator) || this.wakeLockSentinel) return false;
    try {
      this.wakeLockSentinel = await navigator.wakeLock.request('screen');
      this.wakeLockSentinel.addEventListener('release', () => {
        this.wakeLockSentinel = null;
        this._notify();
      });
      this._notify();
      return true;
    } catch {
      return false;
    }
  }

  async releaseWakeLock() {
    this.wakeLockWanted = false;
    if (!this.wakeLockSentinel) return;
    try {
      await this.wakeLockSentinel.release();
    } catch {}
    this.wakeLockSentinel = null;
    this._notify();
  }

  haptic(kind = 'tap') {
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    const patterns = {
      tap: [12],
      takeoff: [22, 35, 32],
      purchase: [16, 28, 22],
      touchdown: [28, 45, 28, 45, 65],
      warning: [50, 35, 50]
    };
    try {
      navigator.vibrate(patterns[kind] || patterns.tap);
    } catch {}
  }

  async requestNotificationPermission() {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {}
    }
  }

  sendTouchdownNotification(city, milesEarned) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const title = `✈ Touchdown in ${city}!`;
    const options = {
      body: `Flight completed — +${milesEarned.toLocaleString()} Air Miles credited to your cabin balance.`,
      icon: './assets/icon-192.png',
      badge: './assets/icon-192.png',
      vibrate: [30, 50, 30]
    };
    try {
      if (this.swRegistration && this.swRegistration.showNotification) {
        this.swRegistration.showNotification(title, options);
      } else {
        new Notification(title, options);
      }
    } catch {}
  }
}

export const deviceServices = new MobileDeviceServices();
