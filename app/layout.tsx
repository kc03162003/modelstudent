import type { Metadata } from 'next';
import { Noto_Sans_TC, Noto_Serif_TC } from 'next/font/google';
import './globals.css';

const sans = Noto_Sans_TC({ variable: '--font-sans-tc', subsets: ['latin'], weight: ['400','500','700','900'] });
const serif = Noto_Serif_TC({ variable: '--font-serif-tc', subsets: ['latin'], weight: ['700','900'] });
export const metadata: Metadata = { title: '感謝小卡｜把謝意，好好說出來', description: '選一位同學，做一張專屬感謝卡，完成後下載留存。' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-Hant"><body className={`${sans.variable} ${serif.variable}`}>{children}</body></html>;
}
