"use client";

import { useEffect, useState } from "react";
import "./CookieConsent.css";

type Preferences = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
};

const STORAGE_KEY = "codm-cookie-consent";

const defaultPreferences: Preferences = {
  necessary: true,
  analytics: false,
  marketing: false,
};

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] =
    useState<Preferences>(defaultPreferences);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Preferences;
        setPreferences({
          necessary: true,
          analytics: parsed.analytics === true,
          marketing: parsed.marketing === true,
        });
      } catch {
        localStorage.removeItem(STORAGE_KEY);
        setVisible(true);
      }
    } else {
      setVisible(true);
    }
  }, []);

  function savePreferences(next: Preferences) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setPreferences(next);
    setVisible(false);
    setShowSettings(false);

    // Other parts of the website can listen for this event.
    window.dispatchEvent(
      new CustomEvent("cookieConsentUpdated", { detail: next })
    );
  }

  function acceptAll() {
    savePreferences({
      necessary: true,
      analytics: true,
      marketing: true,
    });
  }

  function rejectOptional() {
    savePreferences({
      necessary: true,
      analytics: false,
      marketing: false,
    });
  }

  function openSettings() {
    setShowSettings(true);
    setVisible(true);
  }

  if (!visible) return null;

  return (
    <div className="cookie-consent" role="dialog" aria-label="Cookie consent">
      <div className="cookie-consent__content">
        <div className="cookie-consent__heading">
          <span className="cookie-consent__icon">🍪</span>
          <h2>We value your privacy</h2>
        </div>

        <p>
          We use cookies to make our website work, improve your experience,
          analyse website traffic and support our marketing activities.
          You can accept all cookies, reject optional cookies or manage
          your preferences.
        </p>

        {showSettings && (
          <div className="cookie-consent__settings">
            <div className="cookie-consent__option">
              <div>
                <strong>Necessary cookies</strong>
                <small>Required for the website to function.</small>
              </div>
              <input type="checkbox" checked disabled aria-label="Necessary cookies always enabled" />
            </div>

            <div className="cookie-consent__option">
              <div>
                <strong>Analytics cookies</strong>
                <small>Help us understand how visitors use our website.</small>
              </div>
              <input
                type="checkbox"
                checked={preferences.analytics}
                onChange={(e) =>
                  setPreferences((old) => ({
                    ...old,
                    analytics: e.target.checked,
                  }))
                }
                aria-label="Allow analytics cookies"
              />
            </div>

            <div className="cookie-consent__option">
              <div>
                <strong>Marketing cookies</strong>
                <small>Used to measure and personalise advertising.</small>
              </div>
              <input
                type="checkbox"
                checked={preferences.marketing}
                onChange={(e) =>
                  setPreferences((old) => ({
                    ...old,
                    marketing: e.target.checked,
                  }))
                }
                aria-label="Allow marketing cookies"
              />
            </div>
          </div>
        )}

        <div className="cookie-consent__actions">
          {!showSettings ? (
            <>
              <button className="cookie-btn cookie-btn--outline" onClick={rejectOptional}>
                Reject All
              </button>
              <button className="cookie-btn cookie-btn--outline" onClick={openSettings}>
                Preferences
              </button>
              <button className="cookie-btn cookie-btn--primary" onClick={acceptAll}>
                Accept All
              </button>
            </>
          ) : (
            <>
              <button className="cookie-btn cookie-btn--outline" onClick={rejectOptional}>
                Reject All
              </button>
              <button
                className="cookie-btn cookie-btn--primary"
                onClick={() => savePreferences(preferences)}
              >
                Save Preferences
              </button>
            </>
          )}
        </div>

        <div className="cookie-consent__links">
          <a href="/privacy-policy">Privacy Policy</a>
          <span>·</span>
          <a href="/cookie-policy">Cookie Policy</a>
        </div>
      </div>
    </div>
  );
}
