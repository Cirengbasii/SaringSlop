import type { Metadata } from 'next';
import '@fontsource-variable/outfit';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/jetbrains-mono';
import './globals.css';

export const metadata: Metadata = {
  title: 'SaringSlop — Anti-Slop Context & Architecture Compiler',
  description:
    'Compile deterministic AGENTS.md, CLAUDE.md, GEMINI.md, Cursor rules, and phased prompts from scratch or any public GitHub repository.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-[#18191C] text-[#141518]">
        {children}
      </body>
    </html>
  );
}
