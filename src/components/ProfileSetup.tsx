import React, { useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { AGE_GROUPS, AVATARS, LEARNING_INTERESTS } from '../data/avatars';
import { PlayerProfile, WorldId } from '../types';
import { playClickSound } from '../utils/audio';

interface ProfileSetupProps {
  initialProfile: PlayerProfile | null;
  hasPlacement: boolean;
  onSave: (profile: PlayerProfile, goToPlacement: boolean) => void;
  onResetAll?: () => void;
}

export const ProfileSetup: React.FC<ProfileSetupProps> = ({
  initialProfile,
  hasPlacement,
  onSave,
  onResetAll,
}) => {
  const [nickname, setNickname] = useState(initialProfile?.nickname || '');
  const [ageGroup, setAgeGroup] = useState(initialProfile?.ageGroup || '9-11');
  const [avatarId, setAvatarId] = useState(initialProfile?.avatarId || AVATARS[0].id);
  const [interests, setInterests] = useState<WorldId[]>(
    initialProfile?.interests?.length ? initialProfile.interests : ['animals', 'food']
  );
  const [error, setError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const toggleInterest = (id: WorldId) => {
    playClickSound();
    setInterests((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent, goToPlacement: boolean) => {
    e.preventDefault();
    const cleaned = nickname.trim();
    if (!cleaned) {
      setError('กรุณากรอกชื่อเล่นของคุณก่อนออกผจญภัย');
      return;
    }
    setError('');
    playClickSound();
    onSave(
      {
        nickname: cleaned,
        ageGroup,
        avatarId,
        interests,
        createdAt: initialProfile?.createdAt || new Date().toISOString(),
      },
      goToPlacement
    );
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 text-center">
        <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          {initialProfile ? 'แก้ไขโปรไฟล์นักผจญภัย' : 'สร้างตัวละครของคุณ'}
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          เลือกชื่อเล่น ตัวละครคู่ใจ และหัวข้อที่คุณอยากเริ่มต้นเรียนรู้ภาษาอังกฤษ
        </p>
      </div>

      <form
        onSubmit={(e) => handleSubmit(e, !hasPlacement)}
        className="card-storybook space-y-8 rounded-3xl p-6 sm:p-8"
      >
        {/* 1. Nickname */}
        <div>
          <label
            htmlFor="nickname-input"
            className="block font-display text-lg font-bold text-slate-900"
          >
            1. ชื่อเล่นของคุณ
          </label>
          <input
            id="nickname-input"
            type="text"
            maxLength={18}
            value={nickname}
            onChange={(e) => {
              setNickname(e.target.value);
              if (error) setError('');
            }}
            placeholder="เช่น น้องมินนี่, ก้อง, Leo..."
            className="mt-2.5 w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3.5 text-base font-semibold text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
          />
          {error && <p className="mt-2 text-sm font-semibold text-rose-600">{error}</p>}
        </div>

        {/* 2. Avatar Selection */}
        <div>
          <p className="font-display text-lg font-bold text-slate-900">2. เลือกตัวละคร Avatar</p>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {AVATARS.map((av) => {
              const selected = avatarId === av.id;
              return (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setAvatarId(av.id);
                  }}
                  className={`btn-adventure relative flex flex-col items-center rounded-2xl border-2 p-3 text-center transition-colors ${
                    selected
                      ? 'border-sky-500 bg-sky-50 shadow-[0_4px_0_#0284c7]'
                      : 'border-slate-200 bg-white hover:border-sky-300'
                  }`}
                >
                  {selected && (
                    <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-white">
                      <Check className="h-4 w-4" />
                    </span>
                  )}
                  <img
                    src={av.image}
                    alt={av.name}
                    referrerPolicy="no-referrer"
                    className={`h-24 w-24 rounded-2xl object-cover ${av.bgClass}`}
                  />
                  <span className="mt-2.5 font-display text-base font-bold text-slate-900">
                    {av.name}
                  </span>
                  <span className="text-xs text-slate-600">{av.titleTh}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Age Group */}
        <div>
          <p className="font-display text-lg font-bold text-slate-900">3. ช่วงอายุ</p>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {AGE_GROUPS.map((age) => {
              const selected = ageGroup === age.id;
              return (
                <button
                  key={age.id}
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setAgeGroup(age.id);
                  }}
                  className={`btn-adventure rounded-2xl border-2 px-3 py-3 text-left ${
                    selected
                      ? 'border-violet-500 bg-violet-50 shadow-[0_4px_0_#7c3aed]'
                      : 'border-slate-200 bg-white hover:border-violet-300'
                  }`}
                >
                  <p className="font-display text-base font-bold text-slate-900">{age.label}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{age.subtitle}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Learning Interests */}
        <div>
          <p className="font-display text-lg font-bold text-slate-900">
            4. ความสนใจในการเรียนภาษาอังกฤษ
          </p>
          <p className="mt-0.5 text-xs text-slate-500">เลือกได้มากกว่า 1 หัวข้อ</p>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
            {LEARNING_INTERESTS.map((item) => {
              const selected = interests.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleInterest(item.id)}
                  className={`btn-adventure flex flex-col items-start rounded-2xl border-2 px-3.5 py-2.5 text-left ${
                    selected
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
                  }`}
                >
                  <span className="text-sm font-bold leading-snug">{item.label}</span>
                  <span className="text-xs text-slate-500">{item.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="btn-adventure btn-primary-blue inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-3.5 font-display text-lg font-bold text-white"
            >
              <span>{hasPlacement ? 'บันทึกโปรไฟล์' : 'บันทึกและไปทดสอบวัดระดับ'}</span>
              <ArrowRight className="h-5 w-5" />
            </button>

            {!hasPlacement && (
              <button
                type="button"
                onClick={(e) => handleSubmit(e, false)}
                className="btn-adventure rounded-2xl border-2 border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                ข้ามไปดูแผนที่โลก
              </button>
            )}
          </div>

          {initialProfile && onResetAll && (
            <div>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rose-600"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>รีเซ็ตความก้าวหน้าทั้งหมด</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-rose-700">ยืนยันล้างข้อมูล?</span>
                  <button
                    type="button"
                    onClick={onResetAll}
                    className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    ล้างข้อมูล
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600"
                  >
                    ยกเลิก
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </form>
    </div>
  );
};
