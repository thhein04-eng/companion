import './global.css';
import type { ReactNode } from 'react';
import {
  Inter,
  JetBrains_Mono,
  Noto_Sans_Myanmar,
  Space_Grotesk,
} from 'next/font/google';
import { I18nProvider, LOCALE_STORAGE_KEY } from 'shared-i18n';
import { DealEditsProvider, ScenariosProvider } from 'shared-data-access';
import { AppShell, DealSheetProvider, ThemePreferences } from 'shared-ui';
import { NAV_ITEMS } from './_nav';

const display = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-space-grotesk',
  display: 'swap',
});
const body = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});
const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

// Spec 016 research D3: only fetched when a page actually shows Burmese text.
const myanmar = Noto_Sans_Myanmar({
  subsets: ['myanmar'],
  weight: ['400', '500', '600'],
  variable: '--font-myanmar',
  display: 'swap',
  preload: false,
});

/**
 * Sets `<html lang>` from the saved choice (or the browser's language) before first paint, so the
 * Burmese font and line height apply immediately (spec 016 research D2). Same idea as the
 * theme's pre-hydration write; the provider reconciles state right after mount.
 */
const LANG_SCRIPT = `try{var l=localStorage.getItem(${JSON.stringify(LOCALE_STORAGE_KEY)});if(l!=='en'&&l!=='my'){l=null;var a=navigator.languages||[navigator.language];for(var i=0;i<a.length;i++){var p=String(a[i]).toLowerCase().split('-')[0];if(p==='my'||p==='en'){l=p;break}}}if(l)document.documentElement.lang=l}catch(e){}`;

export const metadata = {
  title: { default: 'Companion', template: '%s · Companion' },
  description:
    'Real-estate calculators: mortgage amortization and rental deal analysis.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable} ${myanmar.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: LANG_SCRIPT }} />
      </head>
      <body
        className="min-h-screen bg-bg font-body text-fg antialiased"
        suppressHydrationWarning
      >
        <I18nProvider>
          <ThemePreferences>
            <ScenariosProvider>
              <DealEditsProvider>
                <DealSheetProvider>
                  <AppShell navItems={NAV_ITEMS}>
                    <main
                      id="main-content"
                      className="page-grid w-full pt-10 pb-10"
                    >
                      {children}
                    </main>
                  </AppShell>
                </DealSheetProvider>
              </DealEditsProvider>
            </ScenariosProvider>
          </ThemePreferences>
        </I18nProvider>
      </body>
    </html>
  );
}
