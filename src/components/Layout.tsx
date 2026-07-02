import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ShortlistButton } from "@/features/shortlist/ShortlistButton";
import { ShortlistDrawer } from "@/features/shortlist/ShortlistDrawer";

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

export function Layout({ children, title }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-gray-200 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 font-bold text-lg text-gray-900 hover:text-violet-600 transition-colors"
          >
            <span className="text-violet-600 text-xl">*</span>
            Wobb Search
          </Link>
          <ShortlistButton />
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
        {title && (
          <h1 className="text-2xl font-bold text-gray-900 mb-4">{title}</h1>
        )}
        {children}
      </main>

      <ShortlistDrawer />
    </div>
  );
}
