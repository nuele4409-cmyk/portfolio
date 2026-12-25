"use client";

import { useState } from "react";
import { CardModal, type CardFor } from "./Card";
import { People } from "./People";
import { Story } from "./Story";
import { useWrappedSound } from "./sound";

/** /wrapped: the cover, the story (tap through), then the people (scroll). */
export function Wrapped() {
  const sound = useWrappedSound();
  const [mode, setMode] = useState<"story" | "people">("story");
  const [at, setAt] = useState(0);
  const [card, setCard] = useState<CardFor | null>(null);
  const openCard = (p: CardFor) => {
    sound.play("open");
    setCard(p);
  };

  const toPeople = () => {
    sound.start(); // "Find your name" on the cover is a tap too: the music can start there
    setMode("people");
    window.scrollTo(0, 0);
  };

  return (
    <>
      <style>{`
        @keyframes wr-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        @keyframes wr-pop { from { opacity: 0; transform: scale(.94); } to { opacity: 1; transform: none; } }
        @keyframes wr-breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
        @keyframes wr-hint { 0%, 100% { opacity: .35; } 50% { opacity: 1; } }
        @keyframes wr-demo { 0%, 100% { scale: 1; } 30% { scale: 1.12; } 45% { scale: .96; } 60% { scale: 1.06; } }
        @keyframes wr-finger { 0% { opacity: 0; translate: 10px 14px; } 25% { opacity: 1; translate: 0 0; } 40% { translate: 0 -4px; } 55%, 80% { opacity: 1; translate: 0 0; } 100% { opacity: 0; } }
        @keyframes wr-card { 0%, 25% { opacity: 0; translate: -50% 10px; } 40%, 85% { opacity: 1; translate: -50% 0; } 100% { opacity: 0; } }
        .wr-in { animation: wr-in .45s ease-out both; }
        .wr-pop { animation: wr-pop .3s ease-out both; }
        .wr-breathe { animation: wr-breathe 2.4s ease-in-out infinite; }
        .wr-hint { animation: wr-hint 1.8s ease-in-out infinite; }
        .wr-demo { animation: wr-demo 1.4s ease-in-out .3s 1 both; }
        .wr-finger { animation: wr-finger 2.2s ease-out both; }
        .wr-demo-card { animation: wr-card 2.4s ease-out both; translate: -50% 0; transform: none; }
        @keyframes wr-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes wr-twinkle { 0%, 100% { opacity: .15; } 50% { opacity: .75; } }
        @keyframes wr-snow { from { transform: translate3d(0, 0, 0) rotate(0deg); } 50% { transform: translate3d(14px, 55svh, 0) rotate(90deg); } to { transform: translate3d(-6px, 112svh, 0) rotate(180deg); } }
        @keyframes wr-confetti { from { transform: translate3d(0, 0, 0) rotate(0deg); } to { transform: translate3d(20px, 112svh, 0) rotate(540deg); } }
        @keyframes wr-burst { 0% { opacity: 0; scale: .3; } 18% { opacity: 1; } 60% { opacity: .9; scale: 1; } 100% { opacity: 0; scale: 1.08; } }
        @keyframes wr-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -12px; } }
        @keyframes wr-nudge { 0%, 100% { translate: 0 0; } 50% { translate: 5px 0; } }
        .wr-fade { animation: wr-fade .6s ease-out both; }
        .wr-twinkle { animation: wr-twinkle 2.4s ease-in-out infinite; }
        .wr-snow { animation-name: wr-snow; animation-timing-function: linear; animation-iteration-count: infinite; }
        .wr-confetti { animation-name: wr-confetti; animation-timing-function: linear; animation-iteration-count: infinite; }
        .wr-burst { animation: wr-burst 3.2s ease-out infinite; transform-box: fill-box; }
        .wr-float { animation-name: wr-float; animation-timing-function: ease-in-out; animation-iteration-count: infinite; }
        .wr-nudge { animation: wr-nudge 1.6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .wr-in, .wr-pop, .wr-breathe, .wr-hint, .wr-demo, .wr-finger, .wr-demo-card, .wr-fade, .wr-twinkle, .wr-burst, .wr-float, .wr-nudge { animation: none !important; }
          .wr-snow, .wr-confetti { display: none !important; }
        }
      `}</style>
      {mode === "story" ? (
        <Story
          at={at}
          setAt={setAt}
          onStart={() => {
            sound.start();
            sound.play("tap");
            setAt(1);
          }}
          onPeople={toPeople}
          playing={sound.playing}
          onSound={sound.toggle}
          tap={() => sound.play("tap")}
          onCard={openCard}
          cardOpen={!!card}
        />
      ) : (
        <People
          playing={sound.playing}
          onSound={sound.toggle}
          play={sound.play}
          onReplay={() => {
            setAt(1);
            setMode("story");
          }}
          onCard={setCard}
          cardOpen={!!card}
        />
      )}
      {card && <CardModal p={card} onClose={() => setCard(null)} play={sound.play} />}
    </>
  );
}
