const MUSIC_TRACKS = [
  "01_Joy_to_the_World_loop.wav",
  "02_Deck_the_Halls_loop.wav",
  "03_O_Christmas_Tree_loop.wav",
  "04_Jingle_Bells_loop.wav",
  "05_God_Rest_Ye_Merry_Gentlemen_loop.wav",
  "06_The_First_Noel_loop.wav",
  "07_O_Holy_Night_loop.wav",
  "08_Silent_Night_loop.wav",
];

const EFFECT_FILES = {
  back: "back_001.ogg",
  chop: "glass_006.ogg",
  confirmation: "confirmation_001.ogg",
  fridgePick: "drop_003.ogg",
};

function toVolume(value) {
  return Number.isFinite(value)
    ? Math.max(0, Math.min(100, value)) / 100
    : 0.7;
}

export default class SoundController {
  constructor(settings = {}) {
    this.settings = {};
    this.audio = new Audio();
    this.trackIndex = -1;
    this.soundManager = null;
    this.musicRequested = false;
    this.disposed = false;

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    this.audioContext = AudioContext ? new AudioContext() : null;
    this.effectsGain = this.audioContext?.createGain();
    this.effectsGain?.connect(this.audioContext.destination);
    this.wrongActionGain = this.audioContext?.createGain();
    this.wrongActionGain?.connect(this.audioContext.destination);

    this.effects = Object.fromEntries(
      Object.entries(EFFECT_FILES).map(([name, file]) => {
        const audio = new Audio(`/assets/audio/interactive-sounds/Audio/${file}`);
        audio.preload = "auto";
        const gain = name === "back" ? this.wrongActionGain : this.effectsGain;
        if (gain) {
          this.audioContext.createMediaElementSource(audio).connect(gain);
        }
        return [name, audio];
      }),
    );

    this.onAudioInput = () => {
      this.removeAudioInputListeners();
      this.resumeEffects();
      if (this.musicRequested && this.audio.paused) this.tryMusicPlayback();
    };

    this.audio.onended = () => {
      if (this.musicRequested) this.playNextTrack();
    };

    this.applySettings(settings);
  }

  applySettings(settings = {}) {
    this.settings = { ...this.settings, ...settings };
    const { musicVolume, soundVolume, muted } = this.settings;
    const isMuted = Boolean(muted);
    const effectsVolume = toVolume(soundVolume);
    const boostedVolume = effectsVolume * 1.5;

    this.audio.volume = toVolume(musicVolume);
    this.audio.muted = isMuted;

    if (this.effectsGain) this.effectsGain.gain.value = boostedVolume;
    if (this.wrongActionGain) {
      this.wrongActionGain.gain.value = effectsVolume * 3;
    }
    for (const [name, audio] of Object.entries(this.effects)) {
      audio.volume = this.audioContext ? 1 : Math.min(1, name === "back" ? effectsVolume * 3 : boostedVolume);
      audio.muted = isMuted;
    }

    if (this.soundManager) {
      this.soundManager.volume = effectsVolume;
      this.soundManager.mute = isMuted;
    }
  }

  attachSoundManager(soundManager) {
    this.soundManager = soundManager;
    this.applySettings();
  }

  detachSoundManager(soundManager) {
    if (this.soundManager === soundManager) this.soundManager = null;
  }

  playWrongAction() {
    this.playBackSound();
  }

  playBackSound() {
    this.playEffect("back");
  }

  playChop() {
    this.playEffect("chop");
  }

  playStationComplete() {
    for (const [name, audio] of Object.entries(this.effects)) {
      if (name === "confirmation") continue;
      audio.pause();
      audio.currentTime = 0;
    }
    this.playEffect("confirmation");
  }

  playFridgePick() {
    this.playEffect("fridgePick");
  }

  playEffect(name) {
    if (this.disposed) return;
    const audio = this.effects[name];

    this.resumeEffects();
    audio.currentTime = 0;
    audio.play().catch((error) => {
      if (error.name !== "AbortError") {
        console.error(`Failed to play the ${name} sound.`, error);
      }
    });
  }

  resumeEffects() {
    if (this.audioContext?.state === "suspended") {
      this.audioContext.resume().catch((error) => {
        if (!this.disposed) console.error("Failed to resume sound effects.", error);
      });
    }
  }

  playMusic() {
    if (this.disposed) return;
    this.musicRequested = true;

    if (this.audioContext?.state === "suspended") this.listenForAudioInput();
    if (this.trackIndex < 0) {
      this.playNextTrack();
    } else {
      this.tryMusicPlayback();
    }
  }

  playNextTrack() {
    if (this.disposed) return;
    this.trackIndex = (this.trackIndex + 1) % MUSIC_TRACKS.length;
    this.audio.src = `/assets/audio/MUSIC/${MUSIC_TRACKS[this.trackIndex]}`;
    this.playMusic();
  }

  tryMusicPlayback() {
    this.audio.play().catch((error) => {
      if (!this.musicRequested || error.name === "AbortError") return;
      if (error.name === "NotAllowedError") {
        this.listenForAudioInput();
      } else {
        console.error("Failed to play background music.", error);
      }
    });
  }

  listenForAudioInput() {
    window.addEventListener("click", this.onAudioInput, true);
    window.addEventListener("keydown", this.onAudioInput, true);
  }

  removeAudioInputListeners() {
    window.removeEventListener("click", this.onAudioInput, true);
    window.removeEventListener("keydown", this.onAudioInput, true);
  }

  pauseMusic() {
    this.musicRequested = false;
    this.removeAudioInputListeners();
    this.audio.pause();
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.audio.onended = null;
    this.pauseMusic();
    for (const audio of Object.values(this.effects)) audio.pause();
    this.audioContext?.close().catch((error) => {
      console.error("Failed to close the audio context.", error);
    });
    this.soundManager = null;
  }
}