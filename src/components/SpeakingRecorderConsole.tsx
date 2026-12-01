import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Eraser,
  Mic,
  Square,
  Volume2,
} from 'lucide-react';
import type { SpeakingPartId } from '../types/speaking';
import { formatSpeakingTimer } from '../utils/speakingAnalysis';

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

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

interface SpeakingRecorderConsoleProps {
  partId: SpeakingPartId;
  partLabel: string;
  transcript: string;
  durationSeconds: number;
  audioUrl: string | null;
  onUpdateTranscript: (nextTranscript: string) => void;
  onUpdateDuration: (nextDurationSeconds: number) => void;
  onSaveAudioUrl: (url: string | null) => void;
  onClearPartRecording: () => void;
  onRecordingStateChange?: (recording: boolean) => void;
}

export function SpeakingRecorderConsole({
  partId,
  partLabel,
  transcript,
  durationSeconds,
  audioUrl,
  onUpdateTranscript,
  onUpdateDuration,
  onSaveAudioUrl,
  onClearPartRecording,
  onRecordingStateChange,
}: SpeakingRecorderConsoleProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [liveSessionSeconds, setLiveSessionSeconds] = useState(0);
  const [interimCaption, setInterimCaption] = useState('');
  const [micLevel, setMicLevel] = useState(0);
  const [recorderNotice, setRecorderNotice] = useState<string | null>(null);
  const [speechSupported] = useState<boolean>(
    () => getSpeechRecognitionCtor() !== null,
  );

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const sessionTimerRef = useRef<number | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const isRecordingRef = useRef(false);
  const baseDurationRef = useRef(durationSeconds);
  const latestTranscriptRef = useRef(transcript);

  useEffect(() => {
    latestTranscriptRef.current = transcript;
  }, [transcript]);

  useEffect(() => {
    if (!isRecording) {
      baseDurationRef.current = durationSeconds;
    }
  }, [durationSeconds, isRecording]);

  const stopAllCapture = () => {
    isRecordingRef.current = false;
    setIsRecording(false);
    setInterimCaption('');
    setMicLevel(0);
    onRecordingStateChange?.(false);

    if (sessionTimerRef.current !== null) {
      window.clearInterval(sessionTimerRef.current);
      sessionTimerRef.current = null;
    }

    if (animFrameRef.current !== null) {
      window.cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore
      }
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  // Stop capture cleanly if user switches Speaking part or unmounts
  useEffect(() => {
    return () => {
      stopAllCapture();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partId]);

  const handleStartRecording = async () => {
    setRecorderNotice(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setRecorderNotice(
        'Microphone recording (MediaRecorder API) is unavailable in this browser. You can still type or paste your spoken response below to run full WPM, filler, and C1/C2 analysis.',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      audioChunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        if (audioChunksRef.current.length > 0) {
          const blob = new Blob(audioChunksRef.current, {
            type: recorder.mimeType || 'audio/webm',
          });
          const url = URL.createObjectURL(blob);
          onSaveAudioUrl(url);
        }
      };

      // Subtle real-time volume bar via Web Audio AnalyserNode
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          const dataArray = new Uint8Array(analyser.frequencyBinCount);

          const updateLevel = () => {
            if (!isRecordingRef.current) return;
            analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
            const avg = sum / dataArray.length;
            setMicLevel(Math.min(100, Math.round((avg / 90) * 100)));
            animFrameRef.current = window.requestAnimationFrame(updateLevel);
          };
          animFrameRef.current = window.requestAnimationFrame(updateLevel);
        }
      } catch {
        // Non-critical visualizer fallback
      }

      // Start SpeechRecognition (webkitSpeechRecognition) in parallel if supported
      const SpeechCtor = getSpeechRecognitionCtor();
      if (SpeechCtor) {
        const recognition = new SpeechCtor();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-GB';

        recognition.onresult = (event) => {
          let finalChunk = '';
          let interimChunk = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i];
            const text = res[0]?.transcript ?? '';
            if (res.isFinal) {
              finalChunk += text + ' ';
            } else {
              interimChunk += text;
            }
          }
          setInterimCaption(interimChunk.trim());
          if (finalChunk.trim()) {
            const existing = latestTranscriptRef.current.trim();
            const merged = existing
              ? `${existing} ${finalChunk.trim()}`
              : finalChunk.trim();
            latestTranscriptRef.current = merged;
            onUpdateTranscript(merged);
          }
        };

        recognition.onerror = (event) => {
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            setRecorderNotice(
              'Speech-to-text permission was blocked. Audio is still being recorded; you can transcribe or edit text below.',
            );
          }
        };

        recognition.onend = () => {
          // Keep recognition alive across brief pauses while recording
          if (isRecordingRef.current) {
            try {
              recognition.start();
            } catch {
              // Ignore restart race
            }
          }
        };

        recognitionRef.current = recognition;
        try {
          recognition.start();
        } catch {
          // Ignore start errors
        }
      } else {
        setRecorderNotice(
          'Audio recording active. Live speech-to-text (webkitSpeechRecognition) is not supported in this browser — edit or paste your transcript below for automated metrics.',
        );
      }

      recorder.start(250);
      isRecordingRef.current = true;
      setIsRecording(true);
      setLiveSessionSeconds(0);
      baseDurationRef.current = durationSeconds;
      onRecordingStateChange?.(true);

      const startedAt = Date.now();
      sessionTimerRef.current = window.setInterval(() => {
        const elapsed = Math.floor((Date.now() - startedAt) / 1000);
        setLiveSessionSeconds(elapsed);
        onUpdateDuration(baseDurationRef.current + elapsed);
      }, 500);
    } catch {
      setRecorderNotice(
        'Microphone access was denied or no microphone was detected. Allow microphone permissions in your browser, or type/paste a spoken response below to test live WPM, filler, and C1/C2 analysis.',
      );
    }
  };

  return (
    <section
      aria-label={`${partLabel} voice recorder and live transcript`}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
    >
      {/* Top Bar: Recording Controls + Timer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-lg font-semibold text-slate-950 dark:text-white">
            Voice Recorder & Live Speech-to-Text
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {speechSupported
              ? 'Records audio via MediaRecorder and transcribes live via Web Speech Recognition.'
              : 'Records audio via MediaRecorder. Edit or paste transcript below for automated analysis.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isRecording ? (
            <button
              type="button"
              onClick={handleStartRecording}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Start Recording</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopAllCapture}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Square className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
              <span>Stop Recording ({formatSpeakingTimer(liveSessionSeconds)})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              stopAllCapture();
              onClearPartRecording();
            }}
            disabled={!transcript && !audioUrl && durationSeconds === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Eraser className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Subtle Live Microphone Level Bar when recording */}
      {isRecording && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-slate-300">
            <span>Recording active · {partLabel}</span>
            <span className="tabular-nums">
              Total spoken: {formatSpeakingTimer(durationSeconds)}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-600 dark:bg-emerald-400 transition-all duration-100"
              style={{ width: `${Math.max(6, micLevel)}%` }}
            />
          </div>
          {interimCaption && (
            <p className="text-xs italic text-slate-500 dark:text-slate-400">
              Hearing: “{interimCaption}”
            </p>
          )}
        </div>
      )}

      {/* Browser / Permission Notice */}
      {recorderNotice && (
        <div
          role="status"
          className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/80 dark:bg-amber-950/30 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span className="leading-relaxed">{recorderNotice}</span>
        </div>
      )}

      {/* Recorded Audio Playback Player */}
      {audioUrl && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 shrink-0">
            <Volume2 className="w-4 h-4 text-navy-800 dark:text-sky-400 shrink-0" aria-hidden="true" />
            <span>Recorded Playback</span>
          </div>
          <audio
            controls
            src={audioUrl}
            aria-label={`${partLabel} recorded audio playback`}
            className="w-full h-9"
          />
        </div>
      )}

      {/* Editable Live Transcript + Speaking Duration Control */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={`speaking-transcript-${partId}`}
            className="text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Live Spoken Transcript ({partLabel})
          </label>
          <div className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <label htmlFor={`speaking-duration-${partId}`} className="font-medium">
              Speaking Time (sec):
            </label>
            <input
              id={`speaking-duration-${partId}`}
              data-testid="speaking-duration-input"
              type="number"
              min={0}
              max={900}
              value={durationSeconds}
              onChange={(e) =>
                onUpdateDuration(Math.max(0, Number(e.target.value) || 0))
              }
              className="w-20 px-2 py-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-navy-700 dark:focus:ring-sky-500"
            />
          </div>
        </div>

        <textarea
          id={`speaking-transcript-${partId}`}
          data-testid="speaking-transcript-textarea"
          value={transcript}
          onChange={(e) => onUpdateTranscript(e.target.value)}
          rows={6}
          placeholder="Click Start Recording and speak clearly to transcribe live, or type/paste a spoken response here to inspect speaking rate (WPM), filler words, and C1/C2 academic vocabulary..."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-950/60 px-3.5 py-3 text-sm leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-navy-700 dark:focus:ring-sky-500"
        />
      </div>
    </section>
  );
}
