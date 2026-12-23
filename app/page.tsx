"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, GraduationCap, BookOpen, Brain, Award } from "lucide-react";
import TiltCard from "@/components/TiltCard";

const PaperScene = dynamic(() => import("@/components/three/PaperScene"), { ssr: false });

const features = [
  {
    icon: BookOpen,
    title: "30本の解説動画",
    description: "志望理由書14本・活動報告書10本・自由記述3本・任意提出資料3本の完全解説",
    color: "text-blue-400",
  },
  {
    icon: Brain,
    title: "自己分析シート 全40問",
    description: "8カテゴリ・40問の深掘り問いで、すべての書類の土台となる自己分析を完成させる",
    color: "text-amber-400",
  },
  {
    icon: Award,
    title: "合格者の本質構造",
    description: "合格者の志望理由書を分解して見えてくる「研究者の卵」としての論理構造を完全公開",
    color: "text-green-400",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[oklch(0.07_0.01_265)] flex flex-col overflow-x-clip">
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 72% 38%, oklch(0.24 0.07 265 / 0.7) 0%, transparent 55%)",
        }}
      />

      <header className="relative z-10 flex items-center justify-between px-6 md:px-8 py-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-white tracking-wide">湘南義塾</span>
        </div>
        <Link
          href="/login"
          className="px-5 py-2 text-sm font-medium rounded-lg border border-amber-500/40 text-amber-400 hover:bg-amber-500/10 transition-colors"
        >
          ログイン
        </Link>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-6 md:px-8 pb-20">
        <div className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:min-h-[calc(100svh-5.5rem)]">
          <div className="h-[19rem] sm:h-[24rem] -mx-6 lg:mx-0 lg:h-[min(40rem,80svh)] lg:order-2 lg:-mr-8">
            <PaperScene />
          </div>

          <motion.div
            initial={{ y: 24 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="lg:order-1"
          >
            <p className="text-sm font-medium text-amber-400 mb-4">慶應義塾大学 SFC AO入試</p>
            <h1
              className="text-5xl md:text-6xl xl:text-7xl font-bold text-white leading-[1.2] mb-6"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              合格への
              <br />
              <span className="gold-text">最短ルート</span>
            </h1>
            <p className="text-base md:text-lg text-white/65 max-w-md mb-9 leading-relaxed">
              志望理由書・活動報告書・自由記述・任意提出資料を、このプラットフォーム一つで完全攻略する。
            </p>
            <Link
              href="/login"
              className="btn-3d inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-sm"
            >
              学習を始める
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>

        <div className="grid md:grid-cols-3 gap-4 md:gap-6 mt-16 lg:mt-8">
          {features.map((f) => (
            <TiltCard key={f.title} className="glass-card rounded-2xl p-6">
              <f.icon className={`w-6 h-6 mb-5 ${f.color}`} />
              <h2 className="font-semibold text-white mb-2">{f.title}</h2>
              <p className="text-sm text-white/60 leading-relaxed">{f.description}</p>
            </TiltCard>
          ))}
        </div>
      </main>
    </div>
  );
}
