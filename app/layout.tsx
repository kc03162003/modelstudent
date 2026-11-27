import type { Metadata } from 'next';
import { Noto_Sans_TC, Noto_Serif_TC } from 'next/font/google';
import './globals.css';

const sans = Noto_Sans_TC({ variable: '--font-sans-tc', subsets: ['latin'], weight: ['400','500','700','900'] });
const serif = Noto_Serif_TC({ variable: '--font-serif-tc', subsets: ['latin'], weight: ['700','900'] });
export const metadata: Metadata = { title: '六年12班模範生感謝小卡', description: '感謝林軒辰、鄭艾芸、簡與辰三位模範生的幫助與榜樣。' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-Hant"><body className={`${sans.variable} ${serif.variable}`}>{children}</body></html>;
}
