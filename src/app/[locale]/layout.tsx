import type { Metadata } from "next";

import { Providers } from "../providers";
import "../globals.css";
import "../cookie-preferences.css";

import { CookiePreferences } from "@/components/CookiePreferences";
// import TimezoneRedirect from "@/shared-components/TimezoneRedirect";

import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';

import Script from "next/script";

export const metadata: Metadata = {
  title: {
    template: '%s | BonZuttner',
    default: 'BonZuttner',
  },
  description: "BonZuttner",
};

interface Props {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function RootLayout({
  children,
  params,
}: Props) {
  // Ensure that the incoming `locale` is valid
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <html lang={locale} dir={(locale as string) === 'ar' ? 'rtl' : 'ltr'} data-lang={locale} data-theme="business" data-turnstile-site-key={process.env.TURNSTILE_SITE_KEY} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" href="/images/bonzuttner_fabicon.png" />
        <Script src="/assets/display-state.js?v=7" strategy="beforeInteractive" />
      </head>
      <body>
        <NextIntlClientProvider locale={locale}>
          <Providers>
            <CookiePreferences locale={locale} />
            {children}
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
