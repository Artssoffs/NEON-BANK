import { getAccessToken, googleSignIn } from './firebase';

export interface PickedGoogleDriveFile {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  sizeBytes?: number;
  iconUrl?: string;
  embedUrl?: string;
}

interface OpenPickerOptions {
  accessToken?: string;
  title?: string;
  mimeTypes?: string;
  viewId?: string; // e.g. DOCS, DOCS_IMAGES, etc.
}

let isGapiLoading = false;

/**
 * Dynamically loads Google API JavaScript client (gapi) and the 'picker' module.
 */
function loadPickerApi(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      return reject(new Error('Google Picker is only available in browser environment'));
    }

    // Check if google.picker is already loaded
    if (window.google && window.google.picker) {
      return resolve();
    }

    const onGapiLoaded = () => {
      if (!window.gapi) {
        return reject(new Error('Failed to load gapi SDK'));
      }
      window.gapi.load('picker', {
        callback: () => {
          if (window.google && window.google.picker) {
            resolve();
          } else {
            reject(new Error('Google Picker failed to initialize'));
          }
        },
        onerror: () => reject(new Error('Failed to load gapi.picker module')),
      });
    };

    if (window.gapi) {
      onGapiLoaded();
      return;
    }

    if (isGapiLoading) {
      // Poll briefly for gapi load
      const interval = setInterval(() => {
        if (window.gapi) {
          clearInterval(interval);
          onGapiLoaded();
        }
      }, 100);
      return;
    }

    isGapiLoading = true;
    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/api.js';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      isGapiLoading = false;
      onGapiLoaded();
    };
    script.onerror = () => {
      isGapiLoading = false;
      reject(new Error('Failed to load Google API script'));
    };
    document.body.appendChild(script);
  });
}

/**
 * Opens Google Picker UI to let the user select a file from their Google Drive.
 */
export async function openGooglePicker(
  options: OpenPickerOptions = {}
): Promise<PickedGoogleDriveFile | null> {
  let token = options.accessToken || (await getAccessToken());

  // If no token cached, prompt user to sign in
  if (!token) {
    const authResult = await googleSignIn();
    if (!authResult?.accessToken) {
      throw new Error('Для використання Google Picker потрібний вхід в обліковий запис Google');
    }
    token = authResult.accessToken;
  }

  await loadPickerApi();

  return new Promise((resolve, reject) => {
    try {
      const pickerOrigin =
        window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0
          ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
          : window.location.origin;

      const docsView = new window.google.picker.DocsView();
      docsView.setIncludeFolders(true);

      if (options.mimeTypes) {
        docsView.setMimeTypes(options.mimeTypes);
      }

      const builder = new window.google.picker.PickerBuilder()
        .addView(docsView)
        .setOAuthToken(token)
        .setOrigin(pickerOrigin)
        .setCallback((data: any) => {
          if (data.action === window.google.picker.Action.PICKED) {
            const doc = data.docs[0];
            const file: PickedGoogleDriveFile = {
              id: doc.id,
              name: doc.name || 'Обраний файл',
              url: doc.url || `https://drive.google.com/file/d/${doc.id}/view`,
              mimeType: doc.mimeType || 'application/octet-stream',
              sizeBytes: doc.sizeBytes,
              iconUrl: doc.iconUrl,
              embedUrl: doc.embedUrl
            };
            resolve(file);
          } else if (data.action === window.google.picker.Action.CANCEL) {
            resolve(null);
          }
        });

      if (options.title) {
        builder.setTitle(options.title);
      } else {
        builder.setTitle('Оберіть документ з Google Drive');
      }

      const picker = builder.build();
      picker.setVisible(true);
    } catch (err: any) {
      console.error('Picker error:', err);
      reject(err);
    }
  });
}

// Global TypeScript declarations for Google Picker API
declare global {
  interface Window {
    gapi: any;
    google: any;
  }
}
