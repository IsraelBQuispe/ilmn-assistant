import { useEffect, useRef, useState } from 'react';
import { Check, MicOff, X } from 'lucide-react';

import type { UiTranslations } from '../i18n/translations';

interface VoiceOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (transcribedText: string) => void;
  t: UiTranslations;
  speechLang: string;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function VoiceOverlay({
  isOpen,
  onClose,
  onComplete,
  t,
  speechLang,
}: VoiceOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [micError, setMicError] = useState<string | null>(null);
  const [speechUnsupported, setSpeechUnsupported] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const combinedTextRef = useRef('');
  const isActiveRef = useRef(false);

  useEffect(() => {
    combinedTextRef.current = [finalTranscript, interimTranscript]
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
  }, [finalTranscript, interimTranscript]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    isActiveRef.current = true;
    setFinalTranscript('');
    setInterimTranscript('');
    setMicError(null);
    setSpeechUnsupported(false);
    setIsListening(false);

    let stream: MediaStream | null = null;
    let audioContext: AudioContext | null = null;
    let analyser: AnalyserNode | null = null;
    let freqData: Uint8Array<ArrayBuffer> | null = null;
    let timeData: Uint8Array<ArrayBuffer> | null = null;
    let recognition: SpeechRecognitionInstance | null = null;
    let animFrameId = 0;

    const initAudio = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMicError('Tu navegador no permite acceso al micrófono desde esta vista.');
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });

        if (!isActiveRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioContext = new AudioCtx();
        if (audioContext.state === 'suspended') {
          await audioContext.resume();
        }

        const source = audioContext.createMediaStreamSource(stream);
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.76;
        source.connect(analyser);

        freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
        timeData = new Uint8Array(new ArrayBuffer(analyser.fftSize));
        setIsListening(true);
      } catch {
        setMicError(
          'No se pudo acceder al micrófono. Verifica los permisos del navegador para usar el modo de voz.'
        );
      }
    };

    const initSpeechRecognition = () => {
      const RecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!RecognitionCtor) {
        setSpeechUnsupported(true);
        return;
      }

      const instance = new RecognitionCtor();
      instance.lang = speechLang;
      instance.continuous = true;
      instance.interimResults = true;

      instance.onresult = (event: SpeechRecognitionEventLike) => {
        let finalChunk = '';
        let interimChunk = '';

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = result[0]?.transcript ?? '';
          if (result.isFinal) {
            finalChunk += `${text} `;
          } else {
            interimChunk += text;
          }
        }

        if (finalChunk.trim()) {
          setFinalTranscript((prev) =>
            [prev, finalChunk.trim()].filter(Boolean).join(' ').replace(/\s+/g, ' ')
          );
        }
        setInterimTranscript(interimChunk.trim());
      };

      instance.onerror = (event: SpeechRecognitionErrorEventLike) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicError(
            'Permiso de reconocimiento de voz denegado. Habilita el micrófono en la configuración del navegador.'
          );
        }
      };

      instance.onend = () => {
        if (isActiveRef.current) {
          try {
            instance.start();
          } catch {
            // Ignora reintentos si la sesión ya se cerró
          }
        }
      };

      try {
        instance.start();
        recognition = instance;
      } catch {
        setSpeechUnsupported(true);
      }
    };

    void initAudio();
    initSpeechRecognition();

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    let smoothedVol = 0;
    let smoothedBass = 0;
    let smoothedMid = 0;
    let smoothedHigh = 0;
    let phase = 0;
    let morphProgress = 0; // 0 = Esfera futurista en reposo, 1 = Ondas lineales expansivas Siri
    let lastVoiceDetectedAt = 0;

    const VOICE_ACTIVITY_THRESHOLD = 0.032;
    const SILENCE_HOLD_MS = 400;

    const renderFrame = (now: number) => {
      if (!isActiveRef.current || !canvas || !ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssWidth = canvas.clientWidth || 640;
      const cssHeight = canvas.clientHeight || 320;
      const targetW = Math.round(cssWidth * dpr);
      const targetH = Math.round(cssHeight * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssWidth, cssHeight);

      let rawVol = 0;
      let rawBass = 0;
      let rawMid = 0;
      let rawHigh = 0;
      let rmsTime = 0;

      if (analyser && freqData && timeData) {
        analyser.getByteFrequencyData(freqData);
        analyser.getByteTimeDomainData(timeData);

        const len = freqData.length;
        const bassEnd = Math.floor(len * 0.14);
        const midEnd = Math.floor(len * 0.52);

        let sumAll = 0;
        let sumBass = 0;
        let sumMid = 0;
        let sumHigh = 0;

        for (let i = 0; i < len; i += 1) {
          const val = freqData[i] / 255;
          sumAll += val;
          if (i < bassEnd) sumBass += val;
          else if (i < midEnd) sumMid += val;
          else sumHigh += val;
        }

        rawVol = sumAll / len;
        rawBass = sumBass / Math.max(1, bassEnd);
        rawMid = sumMid / Math.max(1, midEnd - bassEnd);
        rawHigh = sumHigh / Math.max(1, len - midEnd);

        let sqSum = 0;
        for (let i = 0; i < timeData.length; i += 1) {
          const norm = (timeData[i] - 128) / 128;
          sqSum += norm * norm;
        }
        rmsTime = Math.sqrt(sqSum / timeData.length);
      }

      const instantActivity = Math.max(rawVol, rmsTime * 1.15);
      if (instantActivity > VOICE_ACTIVITY_THRESHOLD) {
        lastVoiceDetectedAt = now;
      }

      const isVoiceActive = now - lastVoiceDetectedAt < SILENCE_HOLD_MS && lastVoiceDetectedAt > 0;
      const targetMorph = isVoiceActive ? 1 : 0;

      // Transición orgánica: rápida al expandirse al hablar, suave al contraerse tras 400ms de silencio
      morphProgress += (targetMorph - morphProgress) * (targetMorph > morphProgress ? 0.12 : 0.065);
      if (Math.abs(morphProgress) < 0.002 && targetMorph === 0) {
        morphProgress = 0;
      }

      smoothedVol += (rawVol - smoothedVol) * 0.2;
      smoothedBass += (rawBass - smoothedBass) * 0.22;
      smoothedMid += (rawMid - smoothedMid) * 0.24;
      smoothedHigh += (rawHigh - smoothedHigh) * 0.25;

      phase += 0.022 + smoothedVol * 0.095 + morphProgress * 0.02;

      const cx = cssWidth / 2;
      const cy = cssHeight / 2;
      const minDim = Math.min(cssWidth, cssHeight);
      const baseSphereRadius = minDim * 0.26;
      const easedMorph = easeOutCubic(morphProgress);

      // -----------------------------------------------------------------------
      // FASE A: ESFERA LUMINOSA FUTURISTA MULTICOLOR + ANILLOS ORBITALES (REPOSO)
      // Se estira horizontalmente y se disuelve orgánicamente al transformarse en ondas
      // -----------------------------------------------------------------------
      const sphereOpacity = Math.max(0, 1 - easedMorph * 1.18);
      if (sphereOpacity > 0.01) {
        ctx.save();
        ctx.globalAlpha = sphereOpacity;
        ctx.translate(cx, cy);
        ctx.scale(1 + easedMorph * 1.35, Math.max(0.18, 1 - easedMorph * 0.72));
        ctx.translate(-cx, -cy);

        const sphereRadius = baseSphereRadius * (1 + smoothedVol * 0.18);

        // Resplandor difuso exterior
        ctx.globalCompositeOperation = 'lighter';
        const haloColors = [
          { angle: phase * 0.65, color: 'rgba(6, 182, 212, 0.25)' },
          { angle: phase * 0.65 + 1.25, color: 'rgba(236, 72, 153, 0.24)' },
          { angle: phase * 0.65 + 2.5, color: 'rgba(139, 92, 246, 0.24)' },
          { angle: phase * 0.65 + 3.75, color: 'rgba(59, 130, 246, 0.25)' },
          { angle: phase * 0.65 + 5.0, color: 'rgba(245, 158, 11, 0.2)' },
        ];

        for (const halo of haloColors) {
          const offsetDist = sphereRadius * 0.28;
          const hx = cx + Math.cos(halo.angle) * offsetDist;
          const hy = cy + Math.sin(halo.angle) * offsetDist;
          const grad = ctx.createRadialGradient(hx, hy, 0, hx, hy, sphereRadius * 1.9);
          grad.addColorStop(0, halo.color);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, sphereRadius * 2.1, 0, Math.PI * 2);
          ctx.fill();
        }

        // Anillos orbitales futuristas alrededor de la esfera
        const orbitalRings = [
          { tilt: 0.38, rot: phase * 0.45, scale: 1.34, color: 'rgba(6, 182, 212, 0.55)', width: 1.3 },
          { tilt: -0.45, rot: -phase * 0.38 + 1.0, scale: 1.44, color: 'rgba(236, 72, 153, 0.5)', width: 1.2 },
          { tilt: 0.16, rot: phase * 0.52 + 2.2, scale: 1.54, color: 'rgba(139, 92, 246, 0.45)', width: 1.1 },
          { tilt: -0.22, rot: -phase * 0.3 + 3.5, scale: 1.26, color: 'rgba(245, 158, 11, 0.42)', width: 1.1 },
        ];

        for (const ring of orbitalRings) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(ring.rot);
          ctx.beginPath();
          ctx.ellipse(
            0,
            0,
            sphereRadius * ring.scale,
            sphereRadius * ring.scale * Math.abs(Math.sin(ring.tilt + 0.45)),
            0,
            0,
            Math.PI * 2
          );
          ctx.strokeStyle = ring.color;
          ctx.lineWidth = ring.width;
          ctx.shadowColor = ring.color;
          ctx.shadowBlur = 10;
          ctx.stroke();
          ctx.restore();
        }
        ctx.shadowBlur = 0;

        // Esfera central con plasma multicolor fluido
        ctx.save();
        ctx.beginPath();
        const orbSteps = 90;
        for (let i = 0; i <= orbSteps; i += 1) {
          const theta = (i / orbSteps) * Math.PI * 2;
          const morph =
            Math.sin(theta * 3 + phase * 1.4) * (2.0 + smoothedBass * 7) +
            Math.cos(theta * 5 - phase * 1.1) * (1.2 + smoothedMid * 5);
          const r = sphereRadius + morph;
          const ox = cx + Math.cos(theta) * r;
          const oy = cy + Math.sin(theta) * r;
          if (i === 0) ctx.moveTo(ox, oy);
          else ctx.lineTo(ox, oy);
        }
        ctx.closePath();
        ctx.clip();

        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#04060E';
        ctx.fillRect(0, 0, cssWidth, cssHeight);

        ctx.globalCompositeOperation = 'lighter';
        const innerBlobs = [
          { angle: phase * 1.1, dist: 0.42, r: 0.92, c1: 'rgba(6, 182, 212, 0.92)' },
          { angle: phase * 1.1 + 1.3, dist: 0.44, r: 0.88, c1: 'rgba(236, 72, 153, 0.9)' },
          { angle: -phase * 0.9 + 2.6, dist: 0.38, r: 0.92, c1: 'rgba(139, 92, 246, 0.92)' },
          { angle: phase * 0.8 + 4.0, dist: 0.4, r: 0.85, c1: 'rgba(59, 130, 246, 0.95)' },
          { angle: -phase * 1.25 + 5.1, dist: 0.46, r: 0.78, c1: 'rgba(245, 158, 11, 0.85)' },
        ];

        for (const blob of innerBlobs) {
          const bx = cx + Math.cos(blob.angle) * sphereRadius * blob.dist;
          const by = cy + Math.sin(blob.angle) * sphereRadius * blob.dist;
          const br = sphereRadius * blob.r;
          const bGrad = ctx.createRadialGradient(bx, by, 0, bx, by, br);
          bGrad.addColorStop(0, blob.c1);
          bGrad.addColorStop(0.55, blob.c1.replace(/0\.\d+\)/, '0.3)'));
          bGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = bGrad;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fill();
        }

        const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, sphereRadius * 0.65);
        coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
        coreGrad.addColorStop(0.45, 'rgba(147, 197, 253, 0.2)');
        coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, sphereRadius * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Contorno luminoso fino de la esfera
        ctx.globalCompositeOperation = 'source-over';
        const rimGrad = ctx.createLinearGradient(
          cx - sphereRadius,
          cy - sphereRadius,
          cx + sphereRadius,
          cy + sphereRadius
        );
        rimGrad.addColorStop(0, 'rgba(6, 182, 212, 0.75)');
        rimGrad.addColorStop(0.35, 'rgba(139, 92, 246, 0.75)');
        rimGrad.addColorStop(0.7, 'rgba(236, 72, 153, 0.75)');
        rimGrad.addColorStop(1, 'rgba(245, 158, 11, 0.75)');

        ctx.beginPath();
        for (let i = 0; i <= orbSteps; i += 1) {
          const theta = (i / orbSteps) * Math.PI * 2;
          const morph =
            Math.sin(theta * 3 + phase * 1.4) * (2.0 + smoothedBass * 7) +
            Math.cos(theta * 5 - phase * 1.1) * (1.2 + smoothedMid * 5);
          const r = sphereRadius + morph;
          const ox = cx + Math.cos(theta) * r;
          const oy = cy + Math.sin(theta) * r;
          if (i === 0) ctx.moveTo(ox, oy);
          else ctx.lineTo(ox, oy);
        }
        ctx.closePath();
        ctx.strokeStyle = rimGrad;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.restore();
      }

      // -----------------------------------------------------------------------
      // FASE B: ONDAS LINEALES SIMÉTRICAS EXPANSIVAS (ESTILO CLÁSICO SIRI)
      // Se expanden desde el centro hacia izquierda y derecha afinándose en puntas
      // -----------------------------------------------------------------------
      if (easedMorph > 0.01) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, easedMorph * 1.15);
        ctx.globalCompositeOperation = 'lighter';

        const waveHalfWidth = lerp(baseSphereRadius * 0.9, cssWidth * 0.47, easedMorph);
        const startX = cx - waveHalfWidth;
        const endX = cx + waveHalfWidth;
        const spanWidth = endX - startX;

        const maxAmplitude = cssHeight * 0.39 * easedMorph;
        const voiceGain = Math.min(1.45, 0.24 + smoothedVol * 2.6 + smoothedMid * 0.9);

        // Resplandor central horizontal sutil bajo las ondas
        const centerGlow = ctx.createRadialGradient(
          cx,
          cy,
          0,
          cx,
          cy,
          waveHalfWidth * 0.78
        );
        centerGlow.addColorStop(0, `rgba(56, 189, 248, ${0.18 * easedMorph})`);
        centerGlow.addColorStop(0.45, `rgba(168, 85, 247, ${0.12 * easedMorph})`);
        centerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = centerGlow;
        ctx.beginPath();
        ctx.ellipse(cx, cy, waveHalfWidth, maxAmplitude * 1.15, 0, 0, Math.PI * 2);
        ctx.fill();

        // Curvas entrelazadas y translúcidas (cian, verde menta, magenta, violeta y blanco brillante)
        const linearWaves = [
          {
            stroke: 'rgba(6, 182, 212, 0.9)',
            fill: 'rgba(6, 182, 212, 0.14)',
            freq: 2.3,
            speed: 2.2,
            phaseOffset: 0.0,
            ampFactor: 1.0,
            band: 'bass' as const,
            lineWidth: 2.2,
          },
          {
            stroke: 'rgba(52, 211, 153, 0.86)', // Verde menta
            fill: 'rgba(52, 211, 153, 0.12)',
            freq: 3.1,
            speed: -1.85,
            phaseOffset: 1.35,
            ampFactor: 0.88,
            band: 'mid' as const,
            lineWidth: 2.0,
          },
          {
            stroke: 'rgba(236, 72, 153, 0.88)', // Magenta
            fill: 'rgba(236, 72, 153, 0.14)',
            freq: 2.8,
            speed: 2.6,
            phaseOffset: 2.65,
            ampFactor: 0.94,
            band: 'mid' as const,
            lineWidth: 2.1,
          },
          {
            stroke: 'rgba(139, 92, 246, 0.86)', // Violeta
            fill: 'rgba(139, 92, 246, 0.13)',
            freq: 3.8,
            speed: -2.4,
            phaseOffset: 3.9,
            ampFactor: 0.78,
            band: 'high' as const,
            lineWidth: 1.9,
          },
          {
            stroke: 'rgba(255, 255, 255, 0.92)', // Blanco brillante
            fill: 'rgba(255, 255, 255, 0.08)',
            freq: 1.9,
            speed: 1.7,
            phaseOffset: 0.65,
            ampFactor: 0.68,
            band: 'all' as const,
            lineWidth: 1.6,
          },
        ];

        const samples = 140;

        for (const w of linearWaves) {
          const bandEnergy =
            w.band === 'bass'
              ? smoothedBass
              : w.band === 'mid'
                ? smoothedMid
                : w.band === 'high'
                  ? smoothedHigh
                  : smoothedVol;

          const waveAmp =
            maxAmplitude *
            w.ampFactor *
            Math.min(1.35, voiceGain * (0.72 + bandEnergy * 1.15));

          const upperPoints: Array<{ x: number; y: number }> = [];
          const lowerPoints: Array<{ x: number; y: number }> = [];

          for (let i = 0; i <= samples; i += 1) {
            const u = i / samples; // 0..1 de izquierda a derecha
            const x = startX + u * spanWidth;

            // Envolvente simétrica que se afina suavemente hacia los extremos izquierdo y derecho
            const taper = Math.pow(Math.sin(Math.PI * u), 1.95);

            // Simetría especular desde el centro + vibración orgánica con armónicos
            const distFromCenter = Math.abs(u - 0.5) * 2; // 0 en centro, 1 en extremos
            const symCoord = distFromCenter * Math.PI * w.freq;

            let freqMod = 0;
            if (freqData && freqData.length > 0) {
              const binIdx = Math.min(
                freqData.length - 1,
                Math.floor(distFromCenter * freqData.length * 0.45)
              );
              freqMod = (freqData[binIdx] / 255) * 0.35;
            }

            const waveCarrier =
              Math.sin(symCoord - phase * w.speed + w.phaseOffset) * 0.72 +
              Math.cos(symCoord * 1.65 + phase * (w.speed * 0.7) + w.phaseOffset) * 0.28;

            const displacement =
              waveAmp * taper * (waveCarrier * (1 + freqMod));

            upperPoints.push({ x, y: cy - displacement });
            lowerPoints.push({ x, y: cy + displacement * 0.85 });
          }

          // Relleno translúcido entre curva superior y línea central
          ctx.beginPath();
          ctx.moveTo(upperPoints[0].x, cy);
          for (const pt of upperPoints) {
            ctx.lineTo(pt.x, pt.y);
          }
          for (let i = lowerPoints.length - 1; i >= 0; i -= 1) {
            ctx.lineTo(lowerPoints[i].x, lowerPoints[i].y);
          }
          ctx.closePath();
          ctx.fillStyle = w.fill;
          ctx.fill();

          // Trazo principal superior luminoso
          ctx.beginPath();
          for (let i = 0; i < upperPoints.length; i += 1) {
            const pt = upperPoints[i];
            if (i === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.strokeStyle = w.stroke;
          ctx.lineWidth = w.lineWidth;
          ctx.shadowColor = w.stroke;
          ctx.shadowBlur = 14;
          ctx.stroke();

          // Trazo reflejado simétrico inferior más sutil
          ctx.beginPath();
          for (let i = 0; i < lowerPoints.length; i += 1) {
            const pt = lowerPoints[i];
            if (i === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.strokeStyle = w.stroke.replace(/0\.\d+\)/, '0.45)');
          ctx.lineWidth = w.lineWidth * 0.78;
          ctx.shadowBlur = 8;
          ctx.stroke();
        }

        // Eje luminoso central afinado en los extremos
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(255, 255, 255, 0.7)';
        const axisGrad = ctx.createLinearGradient(startX, cy, endX, cy);
        axisGrad.addColorStop(0, 'rgba(6, 182, 212, 0)');
        axisGrad.addColorStop(0.25, 'rgba(52, 211, 153, 0.45)');
        axisGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.85)');
        axisGrad.addColorStop(0.75, 'rgba(236, 72, 153, 0.45)');
        axisGrad.addColorStop(1, 'rgba(139, 92, 246, 0)');
        ctx.beginPath();
        ctx.moveTo(startX, cy);
        ctx.lineTo(endX, cy);
        ctx.strokeStyle = axisGrad;
        ctx.lineWidth = 1.25;
        ctx.stroke();

        ctx.restore();
      }

      ctx.restore();
      animFrameId = window.requestAnimationFrame(renderFrame);
    };

    animFrameId = window.requestAnimationFrame(renderFrame);

    return () => {
      isActiveRef.current = false;
      window.cancelAnimationFrame(animFrameId);
      if (recognition) {
        recognition.onend = null;
        try {
          recognition.abort();
        } catch {
          // Ignora al desmontar
        }
      }
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
      if (audioContext) {
        void audioContext.close().catch(() => {});
      }
    };
  }, [isOpen, speechLang]);

  if (!isOpen) {
    return null;
  }

  const combinedTranscript = [finalTranscript, interimTranscript]
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  const handleFinalize = () => {
    onComplete(combinedTextRef.current);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Modo de voz interactivo"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-black/95 px-4 py-5 backdrop-blur-2xl sm:px-8 sm:py-7"
    >
      {/* Barra superior limpia */}
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between">
        <div className="flex items-center gap-2.5 text-xs font-medium tracking-wide text-[#94A3B8]">
          <span className="font-display font-semibold text-white">{t.voiceTitle}</span>
          <span aria-hidden="true">·</span>
          <span>
            {micError
              ? t.voiceMicInactive
              : isListening
                ? t.voiceListening
                : t.voiceStarting}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={t.cancel}
          className="conic-glow-btn inline-flex h-11 w-11 items-center justify-center rounded-full text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
        >
          <X className="h-5 w-5 text-black dark:text-white" aria-hidden="true" />
        </button>
      </div>

      {/* Área central expansiva con esfera / ondas lineales + transcripción en vivo */}
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-6 py-4">
        <div className="relative flex w-full items-center justify-center">
          <canvas
            ref={canvasRef}
            className="h-[250px] w-full max-w-[680px] sm:h-[320px]"
            aria-label={t.voiceTitle}
          />
          {micError && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-red-400/30 bg-black/80 text-red-400">
                <MicOff className="h-7 w-7" aria-hidden="true" />
              </div>
            </div>
          )}
        </div>

        {/* Transcripción en tiempo real debajo de la esfera */}
        <div className="min-h-[88px] w-full max-w-xl px-2 text-center">
          {micError ? (
            <p className="text-sm leading-relaxed text-red-300">{micError}</p>
          ) : combinedTranscript ? (
            <p className="font-display text-lg leading-relaxed font-medium text-white sm:text-2xl">
              {finalTranscript && <span>{finalTranscript} </span>}
              {interimTranscript && (
                <span className="text-[#94A3B8]">{interimTranscript}</span>
              )}
            </p>
          ) : speechUnsupported ? (
            <p className="text-sm leading-relaxed text-[#94A3B8]">{t.voiceUnsupported}</p>
          ) : (
            <p className="text-base text-[#94A3B8]">{t.voicePromptHint}</p>
          )}
        </div>
      </div>

      {/* Botón central para finalizar y pasar el texto transcrito al chat */}
      <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={handleFinalize}
          className="conic-glow-btn conic-glow-primary inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full px-8 py-3.5 font-display text-sm font-semibold text-black dark:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
        >
          <Check className="h-4 w-4 text-black dark:text-white" aria-hidden="true" />
          <span>{combinedTranscript ? t.voiceFinishAndSend : t.voiceFinishEmpty}</span>
        </button>
      </div>
    </div>
  );
}
