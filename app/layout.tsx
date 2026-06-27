import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  title: 'InvestIQ — AI-Powered Investment Research Platform',
  description:
    'Professional investment research and analysis powered by advanced AI. Get comprehensive financial reports, risk scores, and analyst recommendations for any publicly traded company.',
  keywords: ['investment', 'stock analysis', 'financial research', 'portfolio management', 'AI investing'],
  openGraph: {
    title: 'InvestIQ — AI-Powered Investment Research Platform',
    description: 'Professional investment research and analysis powered by advanced AI.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="dark-theme">{children}</body>
    </html>
  );
}
