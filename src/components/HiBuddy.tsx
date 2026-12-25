"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import SpeakButton from "./SpeakButton";
import { sfx } from "@/lib/sfx";

type Word = { word: string; ipa: string | null; meaningVi: string; example: string | null } | null;

const TIPS = [
  "Mỗi ngày 15 phút còn hơn 2 tiếng một lần mỗi tuần 💪",
  "Ôn lại từ cũ trước khi học từ mới nhé 🧠",
  "Đọc to câu ví dụ giúp nhớ từ lâu hơn 🗣️",
  "Sai không sao, Sổ lỗi sai sẽ giúp bạn ôn lại 📒",
  "Nghe lại một bài Listening cũ, bạn sẽ thấy mình tiến bộ 🎧",
  "Viết 3 câu với từ mới học hôm nay ✍️",
  "Uống nước, vươn vai rồi học tiếp nào 🌿",
];

function greet(h: number) {
  if (h < 5) return "Khuya rồi, học xong nhớ ngủ sớm nha 🌙";
  if (h < 11) return "Chào buổi sáng ☀️";
  if (h < 14) return "Chào buổi trưa 🍱";
  if (h < 18) return "Chào buổi chiều 🌤️";
  return "Chào buổi tối 🌙";
}

/** Bạn đồng hành nhỏ trên trang Tổng quan: lời chào theo giờ, chuỗi ngày học, mẹo và "từ của ngày" */
export default function HiBuddy({ name, streak, word }: { name: string; streak: number; word: Word }) {
  const [hello, setHello] = useState("Chào bạn 👋");
  const [tip, setTip] = useState(0);
  const [jump, setJump] = useState(false);
  useEffect(() => {
    const h = Number(new Date().toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Ho_Chi_Minh" }));
    setHello(greet(h));
    setTip(Math.floor(Math.random() * TIPS.length));
  }, []);
  function poke() {
    sfx("match");
    setJump(true); setTimeout(() => setJump(false), 400);
    setTip((t) => (t + 1) % TIPS.length);
  }
  return (
    <div className="card flex flex-col gap-4 bg-gradient-to-r from-white to-powder/60 sm:flex-row sm:items-center">
      <button type="button" onClick={poke} title="Chọc mình đi!" className={`shrink-0 self-start ${jump ? "fx-pop" : "fx-bounce"}`}>
        <Image src="/logo.png" alt="" width={64} height={64} className="rounded-2xl shadow" />
      </button>
      <div className="relative flex-1 rounded-2xl bg-white p-3 text-sm shadow-sm ring-1 ring-powder">
        <p className="font-semibold">{hello}, {name}!</p>
        <p className="mt-0.5 text-denim">
          {streak > 0 ? <>Bạn đã học <b className="text-midnight">{streak} ngày liên tục</b> <span className="fx-flicker">🔥</span> Giữ chuỗi nhé! </> : <>Hôm nay học một chút để bắt đầu chuỗi ngày học nhé 🌱 </>}
          {TIPS[tip]}
        </p>
      </div>
      {word && (
        <div className="rounded-2xl bg-midnight p-3 text-white sm:w-64">
          <p className="text-xs uppercase tracking-wide text-ocean">Từ của ngày</p>
          <p className="text-xl font-bold">{word.word} <span className="text-sm font-normal text-powder">{word.ipa}</span></p>
          <p className="text-sm text-powder">{word.meaningVi}</p>
          <div className="mt-1 [&_button]:text-powder [&_button:hover]:bg-white/10"><SpeakButton text={word.word} label="UK" /> <SpeakButton text={word.word} accent="en-US" label="US" /></div>
        </div>
      )}
    </div>
  );
}
