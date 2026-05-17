"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Car, Wrench } from "lucide-react";
import { Button } from "@/shared/ui/button";

export function HeroBanner() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-blue-600 p-6 text-white shadow-card md:p-8"
    >
      <div className="relative z-10 max-w-md">
        <h1 className="mb-2 text-2xl font-bold md:text-3xl">
          Всё для вашего авто в одном месте
        </h1>
        <p className="mb-5 text-sm text-blue-100 md:text-base">
          Запчасти, сервисы, онлайн-запись и доставка — быстро и удобно
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" asChild className="bg-white text-primary hover:bg-white/90">
            <Link href="/catalog">
              <Car className="h-4 w-4" />
              Запчасти
            </Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            asChild
            className="border-white/30 bg-transparent text-white hover:bg-white/10"
          >
            <Link href="/services">
              <Wrench className="h-4 w-4" />
              Сервисы
            </Link>
          </Button>
        </div>
      </div>
      <motion.div
        className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10"
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 4 }}
      />
      <Link
        href="/search"
        className="absolute bottom-4 right-4 flex items-center gap-1 text-sm font-medium text-white/90 hover:text-white"
      >
        Найти <ArrowRight className="h-4 w-4" />
      </Link>
    </motion.div>
  );
}
