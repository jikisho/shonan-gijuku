"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  BookOpen,
  Brain,
  ChevronRight,
  FileText,
  PenLine,
  Paperclip,
  Trophy,
  X,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "ダッシュボード" },
  { href: "/courses/statement", icon: FileText, label: "志望理由書", color: "text-blue-400" },
  { href: "/courses/activity", icon: BookOpen, label: "活動報告書", color: "text-green-400" },
  { href: "/courses/free-writing", icon: PenLine, label: "自由記述", color: "text-orange-400" },
  { href: "/courses/optional", icon: Paperclip, label: "任意提出資料", color: "text-purple-400" },
  { href: "/analysis", icon: Brain, label: "自己分析シート" },
  { href: "/samples", icon: Trophy, label: "合格者資料", color: "text-amber-400" },
];

interface SidebarContentProps {
  onClose?: () => void;
  isTeacher?: boolean;
}

export default function SidebarContent({ onClose, isTeacher }: SidebarContentProps) {
  const handleClose = onClose ?? (() => {});
  const pathname = usePathname();

  return (
    <aside className="w-64 h-full flex flex-col border-r border-white/10 bg-[#0d1640]">
      {/* Logo */}
      <div className="flex items-center justify-between bg-[#f6f3ec] px-5 py-5">
        <Link href="/dashboard" onClick={handleClose}>
          <Image src="/art/logo.webp" alt="湘南義塾" width={900} height={222} unoptimized priority className="w-40" />
        </Link>
        <button
          onClick={handleClose}
          className="md:hidden p-2 text-[#001e62] transition-colors"
        >
          <span className="sr-only">メニューを閉じる</span>
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link key={item.href} href={item.href} onClick={handleClose}>
              <motion.div
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 text-sm transition-colors",
                  isActive
                    ? "bg-(image:--brand) text-white font-bold"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                )}
              >
                <item.icon
                  className={cn(
                    "w-4 h-4 shrink-0",
                    isActive ? "text-white" : (item.color ?? "text-white/70")
                  )}
                />
                <span className="flex-1">{item.label}</span>
                {isActive && <ChevronRight className="w-3 h-3 text-white" />}
              </motion.div>
            </Link>
          );
        })}

        {/* 管理画面（講師のみ） */}
        {isTeacher && (() => {
          const isActive = pathname === "/admin" || pathname.startsWith("/admin/");
          return (
            <Link href="/admin" onClick={handleClose}>
              <motion.div
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 text-sm transition-colors",
                  isActive
                    ? "bg-(image:--brand) text-white font-bold"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                )}
              >
                <ShieldCheck
                  className={cn(
                    isActive ? "w-4 h-4 shrink-0 text-white" : "w-4 h-4 shrink-0 text-amber-400"
                  )}
                />
                <span className="flex-1">管理画面</span>
                {isActive && <ChevronRight className="w-3 h-3 text-white" />}
              </motion.div>
            </Link>
          );
        })()}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-white/5">
        <p className="text-xs text-white/60 text-center">© 2026 湘南義塾</p>
      </div>
    </aside>
  );
}
