/**
 * Advanced Multi-Tier Speech Engine for Arabic Educational Content
 * Supports Web Speech API (with best Arabic voice auto-discovery) & Server-side AI TTS
 * Guaranteed single-voice playback with strict cancellation & abort controllers
 */

import { prepareForSpeech } from './arabicPhonetics';
import { AudioSettings } from '../types';

type SpeechListener = (speaking: boolean, text: string) => void;

class SpeechEngine {
  private static instance: SpeechEngine;
  private settings: AudioSettings = {
    enabled: true,
    rate: 0.82, // ideal clear educational pacing
    pitch: 1.0,
    volume: 1.0,
    voiceURI: '',
    useGeminiTTS: true,
    autoPlayQuestion: true,
  };

  private listeners: Set<SpeechListener> = new Set();
  private availableVoices: SpeechSynthesisVoice[] = [];
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isSpeaking = false;
  private currentText = '';

  // Concurrency & overlap prevention
  private currentRequestId = 0;
  private currentAbortController: AbortController | null = null;
  private activeAudioContext: AudioContext | null = null;
  private activeAudioSource: AudioBufferSourceNode | null = null;

  private constructor() {
    this.initVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => this.initVoices();
    }
  }

  public static getInstance(): SpeechEngine {
    if (!SpeechEngine.instance) {
      SpeechEngine.instance = new SpeechEngine();
    }
    return SpeechEngine.instance;
  }

  private initVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    // Filter for Arabic voices
    this.availableVoices = voices.filter(v => v.lang.toLowerCase().startsWith('ar'));
    
    // Auto-select preferred voice if not set
    if (!this.settings.voiceURI && this.availableVoices.length > 0) {
      const preferred = this.availableVoices.find(v => 
        v.name.toLowerCase().includes('google') ||
        v.name.toLowerCase().includes('natural') ||
        v.name.toLowerCase().includes('maged') ||
        v.name.toLowerCase().includes('laila') ||
        v.name.toLowerCase().includes('tarik') ||
        v.name.toLowerCase().includes('zeina')
      );
      this.settings.voiceURI = preferred ? preferred.voiceURI : this.availableVoices[0].voiceURI;
    }
  }

  public getVoices(): SpeechSynthesisVoice[] {
    if (this.availableVoices.length === 0) {
      this.initVoices();
    }
    return this.availableVoices;
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  public updateSettings(newSettings: Partial<AudioSettings>) {
    this.settings = { ...this.settings, ...newSettings };
    if (!this.settings.enabled) {
      this.stop();
    }
  }

  public subscribe(listener: SpeechListener): () => void {
    this.listeners.add(listener);
    listener(this.isSpeaking, this.currentText);
    return () => this.listeners.delete(listener);
  }

  private notify(speaking: boolean, text: string) {
    this.isSpeaking = speaking;
    this.currentText = text;
    this.listeners.forEach(fn => fn(speaking, text));
  }

  /**
   * Completely stops all active speech synthesis, Web Audio playback, and aborts pending network TTS requests
   */
  public stop() {
    this.currentRequestId++;

    // Abort pending fetch requests
    if (this.currentAbortController) {
      try {
        this.currentAbortController.abort();
      } catch (e) {}
      this.currentAbortController = null;
    }

    // Stop and disconnect Web Audio Source if playing
    if (this.activeAudioSource) {
      try {
        this.activeAudioSource.stop();
        this.activeAudioSource.disconnect();
      } catch (e) {}
      this.activeAudioSource = null;
    }

    // Close active Web Audio Context
    if (this.activeAudioContext) {
      try {
        if (this.activeAudioContext.state !== 'closed') {
          this.activeAudioContext.close();
        }
      } catch (e) {}
      this.activeAudioContext = null;
    }

    // Cancel browser SpeechSynthesis
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
    this.currentUtterance = null;

    this.notify(false, '');
  }

  /**
   * Speak Arabic text with full phonetics, tashkeel, and grammatical integrity.
   * Completely prevents overlapping voices by cancelling previous utterances.
   */
  public async speak(rawText: string, customVocalized?: string): Promise<void> {
    if (!this.settings.enabled || !rawText) {
      this.stop();
      return;
    }

    // Hard stop any ongoing speech or network requests immediately
    this.stop();

    // Prepare phonetically vocalized text
    const textToSpeak = customVocalized || prepareForSpeech(rawText);
    if (!textToSpeak.trim()) return;

    const requestId = this.currentRequestId;
    const abortController = new AbortController();
    this.currentAbortController = abortController;

    this.notify(true, textToSpeak);

    // Try Server-side Gemini TTS if enabled
    if (this.settings.useGeminiTTS) {
      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: textToSpeak }),
          signal: abortController.signal,
        });

        // If another speech request was initiated during the fetch, abort immediately
        if (requestId !== this.currentRequestId) {
          return;
        }

        if (res.ok) {
          const data = await res.json();
          if (data.audioData && requestId === this.currentRequestId) {
            await this.playPcmAudio(data.audioData, requestId);
            return;
          }
        }
      } catch (err: any) {
        if (err?.name === 'AbortError' || requestId !== this.currentRequestId) {
          return;
        }
        // Fallback gracefully to Web Speech API
      }
    }

    // Double-check that we are still the active request
    if (requestId !== this.currentRequestId) {
      return;
    }

    // Fallback: Web Speech API with Arabic diacritics
    this.speakWithWebSpeech(textToSpeak, requestId);
  }

  private speakWithWebSpeech(vocalizedText: string, requestId: number) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (requestId === this.currentRequestId) {
        this.notify(false, '');
      }
      return;
    }

    if (requestId !== this.currentRequestId) {
      return;
    }

    try {
      window.speechSynthesis.cancel();
    } catch (e) {}

    const utterance = new SpeechSynthesisUtterance(vocalizedText);
    this.currentUtterance = utterance;

    utterance.lang = 'ar-SA';
    utterance.rate = this.settings.rate;
    utterance.pitch = this.settings.pitch;
    utterance.volume = this.settings.volume;

    // Pick selected Arabic voice if available
    const voice = this.availableVoices.find(v => v.voiceURI === this.settings.voiceURI) 
      || this.availableVoices[0];
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }

    utterance.onend = () => {
      if (requestId === this.currentRequestId) {
        this.notify(false, '');
        this.currentUtterance = null;
      }
    };

    utterance.onerror = (e) => {
      if (e.error !== 'canceled' && e.error !== 'interrupted') {
        console.warn('SpeechSynthesis error:', e);
      }
      if (requestId === this.currentRequestId) {
        this.notify(false, '');
        this.currentUtterance = null;
      }
    };

    window.speechSynthesis.speak(utterance);
  }

  private async playPcmAudio(base64: string, requestId: number): Promise<void> {
    if (requestId !== this.currentRequestId) return;

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass({ sampleRate: 24000 });
      this.activeAudioContext = ctx;

      const binaryString = atob(base64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      // Convert 16-bit PCM little-endian to Float32
      const numSamples = Math.floor(len / 2);
      const audioBuffer = ctx.createBuffer(1, numSamples, 24000);
      const channelData = audioBuffer.getChannelData(0);
      const dataView = new DataView(bytes.buffer);

      for (let i = 0; i < numSamples; i++) {
        const int16 = dataView.getInt16(i * 2, true);
        channelData[i] = int16 < 0 ? int16 / 32768 : int16 / 32767;
      }

      if (requestId !== this.currentRequestId) {
        try { ctx.close(); } catch (e) {}
        return;
      }

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      this.activeAudioSource = source;
      
      const gainNode = ctx.createGain();
      gainNode.gain.value = this.settings.volume;
      
      source.connect(gainNode);
      gainNode.connect(ctx.destination);

      source.onended = () => {
        if (requestId === this.currentRequestId) {
          this.activeAudioSource = null;
          this.notify(false, '');
          try {
            ctx.close();
          } catch (e) {}
        }
      };

      source.start();
    } catch (err) {
      if (requestId === this.currentRequestId) {
        console.warn('PCM audio playback failed, falling back to Web Speech API', err);
        this.speakWithWebSpeech(this.currentText, requestId);
      }
    }
  }
}

export const speechEngine = SpeechEngine.getInstance();

