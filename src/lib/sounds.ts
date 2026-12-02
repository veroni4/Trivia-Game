"use client";

import { Howl } from "howler";

type SoundName = "click" | "correct" | "wrong" | "tick" | "timeout" | "win";

function createSound(name: SoundName, volume: number): Howl {
  const sound = new Howl({
    src: [`/sounds/${name}.wav`],
    volume,
    preload: false,
    onloaderror: (_id, error) => {
      console.error(`Could not load the ${name} sound:`, error);
    },
    onplayerror: (_id, error) => {
      console.error(`Could not play the ${name} sound:`, error);
    },
  });
  return sound;
}

const sounds: Record<SoundName, Howl> = {
  click: createSound("click", 0.35),
  correct: createSound("correct", 0.45),
  wrong: createSound("wrong", 0.45),
  tick: createSound("tick", 0.25),
  timeout: createSound("timeout", 0.45),
  win: createSound("win", 0.5),
};

let soundEnabled = true;

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
  Object.values(sounds).forEach((sound) => sound.mute(!enabled));
}

export function preloadSounds() {
  Object.values(sounds).forEach((sound) => {
    if (sound.state() === "unloaded") sound.load();
  });
}

export function playSound(name: SoundName) {
  if (!soundEnabled) return;
  const sound = sounds[name];
  if (sound.state() === "unloaded") sound.load();
  sound.play();
}
