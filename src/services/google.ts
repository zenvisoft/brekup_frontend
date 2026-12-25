/**
 * Google sign-in. Google's own popup gives us a one-time code; the backend swaps it for the person's
 * identity. Only name-and-email access is requested, and the client secret never reaches the browser.
 */
import { ApiError, http } from './api';

interface CodeResponse { code?: string; state?: string; error?: string }
interface GoogleOauth {
  initCodeClient: (config: {
    client_id: string;
    scope: string;
    ux_mode: 'popup';
    state: string;
    select_account: boolean;
    callback: (r: CodeResponse) => void;
    error_callback: (e: { type: string }) => void;
  }) => { requestCode: () => void };
}
const oauth = () => (window as unknown as { google?: { accounts?: { oauth2?: GoogleOauth } } }).google?.accounts?.oauth2;

const loadScript = () =>
  new Promise<void>((resolve, reject) => {
    if (oauth()) return resolve();
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      s.remove();
      reject(new ApiError(0, 'google-blocked', 'Couldn’t load Google sign-in. An ad blocker may be stopping it. Try again, or use your phone number.'));
    };
    document.head.append(s);
  });

let ready: Promise<string | null> | null = null;
/** Loads what the popup needs ahead of the click, because browsers block popups that open late. */
export const prepareGoogle = () => {
  ready ??= http
    .get<{ googleClientId: string | null }>('/config')
    .then(async ({ googleClientId }) => {
      if (googleClientId) await loadScript();
      return googleClientId;
    })
    .catch((e) => {
      ready = null; // try again next time
      throw e;
    });
  return ready;
};

/** Opens Google's popup. Resolves to the one-time code, or null if they closed it. */
export const askGoogle = async (): Promise<string | null> => {
  // Google refuses to run on a bare network address such as 192.168.1.5.
  if (/^[\d.]+$/.test(window.location.hostname)) {
    throw new ApiError(0, 'google-needs-domain', 'Google sign-in doesn’t work on a network address. Use a phone number here; the code shows in the backend window.');
  }
  const clientId = await prepareGoogle();
  if (!clientId) throw new ApiError(501, 'provider-not-configured', 'Google sign-in isn’t set up yet. Use your phone number.');
  const state = crypto.randomUUID();
  return new Promise((resolve, reject) => {
    oauth()!
      .initCodeClient({
        client_id: clientId,
        scope: 'openid email profile',
        ux_mode: 'popup',
        state,
        select_account: true,
        callback: (r) => {
          if (r.error === 'access_denied') return resolve(null);
          if (!r.code || r.state !== state) return reject(new ApiError(401, 'google-failed', 'Google sign-in didn’t work. Try again, or use your phone number.'));
          resolve(r.code);
        },
        error_callback: (e) => {
          if (e.type === 'popup_closed') return resolve(null);
          reject(new ApiError(0, 'popup-blocked', 'Your browser blocked the Google window. Allow pop-ups for this site and try again.'));
        },
      })
      .requestCode();
  });
};
