import { useEffect, useState } from 'react';
import { Download, RefreshCw, Share, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const PWA_DISMISS_KEY = 'framvix_pwa_prompt_dismissed';

export function PwaManager() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);

      try {
        const dismissedAt = window.localStorage.getItem(PWA_DISMISS_KEY);
        if (!dismissedAt && !standalone) {
          setShowBanner(true);
        }
      } catch {
        // Ignore storage error
      }
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setShowBanner(false);
      setShowInstallModal(false);
      setDeferredPrompt(null);
    };

    const handleOpenInstall = () => setShowInstallModal(true);

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('framvix:open-install', handleOpenInstall);

    // Register Service Worker safely
    if ('serviceWorker' in navigator && import.meta.env.PROD) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/', updateViaCache: 'none' })
        .then((registration) => {
          if (registration.waiting) {
            setWaitingWorker(registration.waiting);
            setUpdateAvailable(true);
          }
          registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing;
            if (!newWorker) return;
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                setWaitingWorker(newWorker);
                setUpdateAvailable(true);
              }
            });
          });
        })
        .catch(() => {
          // Non-fatal if SW registration fails
        });
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('framvix:open-install', handleOpenInstall);
    };
  }, []);

  const dismissBanner = () => {
    setShowBanner(false);
    try {
      window.localStorage.setItem(PWA_DISMISS_KEY, new Date().toISOString());
    } catch {
      // Ignore
    }
  };

  const triggerNativeInstall = async () => {
    if (!deferredPrompt) {
      setShowInstallModal(true);
      return;
    }
    await deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;
    if (result.outcome === 'accepted') {
      setShowBanner(false);
      setShowInstallModal(false);
    }
    setDeferredPrompt(null);
  };

  const applyUpdate = () => {
    if (!waitingWorker) {
      window.location.reload();
      return;
    }
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    navigator.serviceWorker.addEventListener(
      'controllerchange',
      () => {
        window.location.reload();
      },
      { once: true }
    );
  };

  const isIos =
    typeof navigator !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !(window as { MSStream?: unknown }).MSStream;

  return (
    <>
      {/* Service Worker Update Notification (Non-disruptive) */}
      {updateAvailable && (
        <div
          role="status"
          className="fixed right-4 top-20 z-50 max-w-sm border border-copper bg-charcoal p-4 shadow-2xl"
        >
          <div className="flex items-start gap-3">
            <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-copper" />
            <div className="text-xs">
              <p className="font-medium uppercase tracking-editorial text-ivory">
                Update Available
              </p>
              <p className="mt-1 text-muted">
                A newer version of FRAMVIX is ready. Refresh safely when convenient.
              </p>
              <div className="mt-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={applyUpdate}
                  className="border border-copper bg-copper px-3 py-1.5 text-[10px] font-medium uppercase tracking-editorial text-void"
                >
                  Update Now
                </button>
                <button
                  type="button"
                  onClick={() => setUpdateAvailable(false)}
                  className="text-[10px] uppercase tracking-editorial text-muted hover:text-ivory"
                >
                  Later
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Native Install Banner (only when installable & not previously dismissed) */}
      {showBanner && !isInstalled && (
        <div className="fixed bottom-4 left-4 z-40 hidden max-w-xs border border-hairline bg-charcoal/95 p-4 backdrop-blur-md sm:block">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest2 text-copper">
              <Smartphone className="h-3.5 w-3.5" />
              <span>Install App</span>
            </div>
            <button
              type="button"
              onClick={dismissBanner}
              aria-label="Dismiss install prompt"
              className="text-muted hover:text-ivory"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-2 text-xs text-muted">
            Install FRAMVIX on your device for instant portal &amp; portfolio access.
          </p>
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={() => void triggerNativeInstall()}
              className="inline-flex items-center gap-1.5 border border-copper bg-copper px-3.5 py-2 text-[10px] font-medium uppercase tracking-editorial text-void"
            >
              <Download className="h-3 w-3" />
              <span>Install FRAMVIX</span>
            </button>
            <button
              type="button"
              onClick={() => setShowInstallModal(true)}
              className="text-[10px] uppercase tracking-editorial text-muted hover:text-ivory"
            >
              How It Works
            </button>
          </div>
        </div>
      )}

      {/* Custom Installation Instructions Modal (iOS Safari, Android, Desktop) */}
      {showInstallModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install FRAMVIX App"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowInstallModal(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-void/90 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg border border-hairline bg-charcoal p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
              <div>
                <span className="text-[10px] uppercase tracking-widest2 text-copper">
                  Progressive Web App
                </span>
                <h2 className="mt-1 font-serif text-3xl font-light text-ivory">
                  Install FRAMVIX
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                aria-label="Close install instructions"
                className="inline-flex h-9 w-9 items-center justify-center border border-hairline text-ivory hover:border-copper"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isInstalled ? (
              <p className="mt-5 text-sm text-ivory">
                FRAMVIX is already running in installed standalone app mode on this device.
              </p>
            ) : (
              <div className="mt-5 space-y-5 text-sm text-muted">
                {deferredPrompt && (
                  <div className="border border-copper/50 bg-void p-4">
                    <p className="text-ivory">Your browser supports direct one-tap installation.</p>
                    <button
                      type="button"
                      onClick={() => void triggerNativeInstall()}
                      className="mt-3 inline-flex items-center gap-2 border border-copper bg-copper px-5 py-2.5 text-xs font-medium uppercase tracking-editorial text-void"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Install Now</span>
                    </button>
                  </div>
                )}

                <div className={isIos ? 'border border-copper/40 bg-void p-4' : ''}>
                  <h3 className="text-xs font-medium uppercase tracking-editorial text-ivory">
                    iPhone &amp; iPad (Safari)
                  </h3>
                  <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs leading-relaxed">
                    <li>
                      Tap the <Share className="inline h-3.5 w-3.5 text-copper" />{' '}
                      <strong className="text-ivory">Share</strong> button in Safari&apos;s toolbar.
                    </li>
                    <li>
                      Scroll down and select{' '}
                      <strong className="text-ivory">Add to Home Screen</strong>.
                    </li>
                    <li>Tap <strong className="text-ivory">Add</strong> to launch FRAMVIX like a native app.</li>
                  </ol>
                </div>

                <div>
                  <h3 className="text-xs font-medium uppercase tracking-editorial text-ivory">
                    Android (Chrome / Edge)
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed">
                    Open the browser menu (<strong className="text-ivory">&#8942;</strong>) and tap{' '}
                    <strong className="text-ivory">Install app</strong> or{' '}
                    <strong className="text-ivory">Add to Home screen</strong>.
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-medium uppercase tracking-editorial text-ivory">
                    Desktop (Chrome / Edge)
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed">
                    Click the <strong className="text-ivory">Install FRAMVIX</strong> icon inside
                    your browser address bar.
                  </p>
                </div>

                <p className="border-t border-hairline pt-4 text-[11px] leading-relaxed text-muted">
                  Privacy Note: Only public studio pages and icons are cached offline. Private client
                  galleries and signed URLs always require an active authenticated connection.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export function triggerInstallModal() {
  window.dispatchEvent(new CustomEvent('framvix:open-install'));
}
