import type { Metadata, Viewport } from 'next';
import {
  Instrument_Serif,
  DM_Sans,
} from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { AssistiveProvider } from '@/context/AssistiveContext';
import { TelemetryProvider } from '@/context/TelemetryContext';
import { CareLinkThreeProvider } from '@/components/three/CareLinkThreeProvider';
import { AutonomousDemoProvider } from '@/context/AutonomousDemoContext';
import { DemoDirectorOverlay } from '@/components/DemoDirectorOverlay';
import { PersistentShell } from '@/components/layout/PersistentShell';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#f5f7f4',
};

const instrumentSerif = Instrument_Serif({
  variable: '--font-instrument-serif',
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const dmSans = DM_Sans({
  variable: '--font-dm-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'MediSync CareLink | Technology That Cares. Healthcare That Reaches Everyone.',
  description:
    'Assistive healthcare ecosystem combining ESP32 wearable hardware, an ABDM and HL7 FHIR digital health vault, and a consent-driven care network for emergency response and longitudinal care.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${dmSans.variable} h-full antialiased overflow-x-clip`}
    >
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col overflow-x-clip w-full max-w-full bg-[var(--paper)] text-[var(--ink)] font-body selection:bg-[#c7dfd5] selection:text-[#102e31]">
        <AuthProvider>
          <AssistiveProvider>
            <TelemetryProvider>
              <CareLinkThreeProvider>
                <AutonomousDemoProvider>
                  <PersistentShell>{children}</PersistentShell>
                  <DemoDirectorOverlay />
                </AutonomousDemoProvider>
              </CareLinkThreeProvider>
            </TelemetryProvider>
          </AssistiveProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
