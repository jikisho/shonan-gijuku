"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import SidebarContent from "@/components/SidebarContent";

interface MobileHeaderProps {
  isTeacher?: boolean;
}

export default function MobileHeader({ isTeacher }: MobileHeaderProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      {/* Mobile-only top bar */}
      <header className="md:hidden sticky top-0 z-30 flex items-center gap-3 px-4 py-3 bg-[#f6f3ec]">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-1.5 text-[#001e62] transition-colors"
        >
          <span className="sr-only">メニューを開く</span>
          <Menu className="w-5 h-5" />
        </button>
        <Link href="/dashboard">
          <Image src="/art/logo.webp" alt="湘南義塾" width={900} height={222} unoptimized priority className="w-32" />
        </Link>
      </header>

      {/* Mobile: sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/60 z-40 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
            />
            <motion.div
              className="fixed inset-y-0 left-0 w-64 z-50 md:hidden"
              initial={{ x: -264 }}
              animate={{ x: 0 }}
              exit={{ x: -264 }}
              transition={{ type: "spring", damping: 28, stiffness: 250 }}
            >
              <SidebarContent
                onClose={() => setSidebarOpen(false)}
                isTeacher={isTeacher}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
