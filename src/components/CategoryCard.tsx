"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { playSound } from "@/lib/sounds";
import type { CATEGORIES } from "@/lib/categories";

type Category = (typeof CATEGORIES)[number];

function CategoryIcon({ name }: { name: Category["icon"] }) {
  const paths: Record<Category["icon"], ReactNode> = {
    hourglass: <path d="M7 3h10M7 21h10M8 4c0 4 8 4 8 8s-8 4-8 8" />,
    world: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
    flask: <path d="M9 3h6m-5 0v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7 16h10" />,
    music: <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></>,
    bulb: <><path d="M9 18h6m-5 3h4m-2-19a7 7 0 0 0-4 12.7c.8.6 1 1.2 1 2.3h6c0-1.1.2-1.7 1-2.3A7 7 0 0 0 12 2Z" /></>,
    palette: <><path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.6-3.2l-.4-.5a1.8 1.8 0 0 1 1.4-2.9H18a3 3 0 0 0 3-3c0-4.6-4-8.4-9-8.4Z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10" cy="7.5" r="1" /><circle cx="15" cy="8" r="1" /></>,
  };
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-[22px] w-[22px]">
      {paths[name]}
    </svg>
  );
}

export function CategoryCard({ category, wide = false }: { category: Category; wide?: boolean }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div
      whileHover={reducedMotion ? undefined : { y: -4 }}
      transition={{ duration: 0.15 }}
    >
      <Link
        href={`/play/${category.slug}`}
        onClick={() => playSound("click")}
        className={`flex min-h-24 items-center gap-3 rounded-xl px-5 py-4 text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
          wide ? "md:col-span-2" : ""
        }`}
        style={{ backgroundColor: category.color }}
      >
        <CategoryIcon name={category.icon} />
        <span className="flex-1">
          <span className="block text-[15px] font-medium">{category.name}</span>
          <span className="mt-1 block text-sm leading-snug text-white/90">
            {category.description}
          </span>
        </span>
        <span className="ml-auto text-lg" aria-hidden="true">→</span>
      </Link>
    </motion.div>
  );
}
