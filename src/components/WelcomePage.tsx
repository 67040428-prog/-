import React, { useState } from 'react';
import { ArrowRight, BookOpen, Compass, Gamepad2, Trophy } from 'lucide-react';
import { WELCOME_HERO_IMAGE } from '../data/worlds';
import { AVATARS } from '../data/avatars';
import { PlayerProfile } from '../types';

interface WelcomePageProps {
  existingProfile: PlayerProfile | null;
  onStart: () => void;
  onContinue: () => void;
}

export const WelcomePage: React.FC<WelcomePageProps> = ({
  existingProfile,
  onStart,
  onContinue,
}) => {
  const [heroError, setHeroError] = useState(false);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-b from-sky-300 via-sky-200 to-emerald-100">
      {/* Full-bleed Fantasy World Background */}
      {!heroError && (
        <img
          src={WELCOME_HERO_IMAGE}
          alt="โลกแฟนตาซี English Adventure World พร้อมปราสาท ภูเขา และก้อนเมฆ"
          referrerPolicy="no-referrer"
          onError={() => setHeroError(true)}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      )}

      {/* Measured contrast scrim for crisp readability */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-sky-950/75 via-sky-900/45 to-sky-900/10"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col justify-between px-5 py-8 sm:px-8 sm:py-10">
        {/* Top simple brand row */}
        <div className="flex items-center justify-between gap-4">
          <span className="font-display text-xl font-bold text-white drop-shadow-sm whitespace-nowrap">
            English Adventure World
          </span>
          {existingProfile && (
            <button
              type="button"
              onClick={onContinue}
              className="btn-adventure rounded-full bg-white/95 px-4 py-2 text-sm font-bold text-sky-800 shadow-md whitespace-nowrap"
            >
              กลับเข้าสู่เกม ({existingProfile.nickname})
            </button>
          )}
        </div>

        {/* Main Hero Content */}
        <div className="my-auto max-w-2xl py-10">
          <h1
            className="font-display text-4xl font-bold leading-tight text-white drop-shadow-md sm:text-6xl"
            style={{ textWrap: 'balance' }}
          >
            English Adventure World
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-sky-50 drop-shadow sm:text-lg">
            ออกผจญภัยไปในอาณาจักรคำศัพท์ทั้ง 7 ดินแดน เรียนภาษาอังกฤษผ่านเรื่องราวสนุก ๆ
            เสียงอ่านชัดเจน มินิเกมสุดท้าทาย และภารกิจสะสมดาวที่ทำให้คุณอยากกลับมาเล่นทุกวัน
          </p>

          {/* Character preview row */}
          <div className="mt-6 flex items-center gap-3">
            <div className="flex -space-x-2.5">
              {AVATARS.map((av) => (
                <img
                  key={av.id}
                  src={av.image}
                  alt={av.name}
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 rounded-full border-2 border-white object-cover shadow-md bg-white"
                />
              ))}
            </div>
            <p className="text-sm font-semibold text-white/95 drop-shadow">
              เลือกตัวละครคู่ใจแล้วเริ่มเดินทางไปด้วยกัน
            </p>
          </div>

          {/* Single Primary CTA */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={existingProfile ? onContinue : onStart}
              className="btn-adventure btn-primary-amber inline-flex items-center gap-2.5 rounded-2xl px-8 py-4 font-display text-xl font-bold text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
            >
              <span>{existingProfile ? 'ผจญภัยต่อเลย' : 'Start Adventure'}</span>
              <ArrowRight className="h-6 w-6" />
            </button>

            {existingProfile && (
              <button
                type="button"
                onClick={onStart}
                className="btn-adventure rounded-2xl border-2 border-white/80 bg-white/15 px-6 py-4 text-sm font-bold text-white backdrop-blur-sm hover:bg-white/25"
              >
                แก้ไขโปรไฟล์
              </button>
            )}
          </div>
        </div>

        {/* Bottom concise feature strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {[
            { icon: Compass, title: '7 โลกคำศัพท์', desc: '56 คำพร้อมภาพและประโยค' },
            { icon: BookOpen, title: 'ฝึกฟังเสียงอ่าน', desc: 'ออกเสียงภาษาอังกฤษชัดเจน' },
            { icon: Gamepad2, title: 'มินิเกม 4 รูปแบบ', desc: 'สนุกได้ทุกวันไม่น่าเบื่อ' },
            { icon: Trophy, title: 'ดาว & เหรียญรางวัล', desc: 'อัปเลเวลพร้อมเหรียญตรา' },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="flex items-start gap-3 rounded-2xl bg-white/90 px-4 py-3 text-slate-800 shadow-lg backdrop-blur-sm"
              >
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold leading-snug text-slate-900">
                    {feat.title}
                  </p>
                  <p className="text-xs text-slate-600">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
