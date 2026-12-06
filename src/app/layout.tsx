import { Suspense } from "react";
import type { Metadata } from "next";
import { Noto_Sans_Sinhala, Noto_Sans_Tamil, Source_Serif_4 } from "next/font/google";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/components/auth-provider";
import { LanguageProvider } from "@/components/language-provider";
import { OnboardingGate } from "@/components/onboarding-gate";
import { SiteLoadingScreen } from "@/components/site-loading-screen";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
});

const notoSinhala = Noto_Sans_Sinhala({
  variable: "--font-sinhala",
  subsets: ["sinhala"],
  weight: ["400", "500", "600", "700"],
});

const notoTamil = Noto_Sans_Tamil({
  variable: "--font-tamil",
  subsets: ["tamil"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "AL Notes",
    template: "%s · AL Notes",
  },
  description: "A moderated library of Advanced Level notes shared by students.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${sourceSerif.variable} ${notoSinhala.variable} ${notoTamil.variable} h-full antialiased`}
    >
      <head>
        <script
          id="strip-extension-attrs"
          dangerouslySetInnerHTML={{
            __html: `(function(){var ATTR="bis_skin_checked";function strip(el){if(el&&el.removeAttribute&&el.hasAttribute&&el.hasAttribute(ATTR))el.removeAttribute(ATTR)}function sweep(root){strip(root);if(!root||!root.querySelectorAll)return;var found=root.querySelectorAll("["+ATTR+"]");for(var i=0;i<found.length;i++)strip(found[i])}try{new MutationObserver(function(list){for(var i=0;i<list.length;i++){var m=list[i];if(m.type==="attributes")strip(m.target);var nodes=m.addedNodes;if(!nodes)continue;for(var j=0;j<nodes.length;j++){if(nodes[j].nodeType===1)sweep(nodes[j])}}}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:[ATTR]})}catch(e){}})();`,
          }}
        />
        <script
          id="theme-init"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var theme=localStorage.getItem("theme");if(theme==="dark"||theme==="light")document.documentElement.dataset.theme=theme;var language=localStorage.getItem("language");if(language==="si"||language==="ta"||language==="en")document.documentElement.lang=language}catch(e){}})()`,
          }}
        />
      </head>
      <body className="min-h-dvh bg-paper" suppressHydrationWarning>
        <SiteLoadingScreen />
        <LanguageProvider>
        <AuthProvider>
          {/* usePathname() in the gate must sit behind a Suspense boundary (cacheComponents) */}
          <Suspense
            fallback={
              <div className="flex min-h-dvh flex-col md:flex-row">
                <div className="hidden h-dvh w-[4.75rem] shrink-0 border-r border-line bg-sidebar md:flex lg:w-60" />
                <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                  <div className="h-14 border-b border-line bg-paper md:hidden" />
                  <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-8 sm:px-6 md:pb-10 lg:px-10 lg:py-10" />
                </div>
              </div>
            }
          >
            <OnboardingGate>
              <div className="flex min-h-dvh flex-col md:flex-row">
                <Suspense
                  fallback={
                    <div className="h-14 border-b border-line bg-paper md:h-dvh md:w-[4.75rem] md:border-r lg:w-60" />
                  }
                >
                  <SiteHeader />
                </Suspense>
                <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                  <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-8 sm:px-6 md:pb-10 lg:px-10 lg:py-10">
                    {children}
                  </main>
                  <Suspense fallback={null}>
                    <SiteFooter />
                  </Suspense>
                </div>
              </div>
            </OnboardingGate>
          </Suspense>
        </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
