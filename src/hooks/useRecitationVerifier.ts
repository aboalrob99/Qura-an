import { useCallback, useEffect, useRef, useState } from 'react';
import { wordsMatchArabic, type AyahWordToken } from '../utils/arabicSpeechMatch';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

interface UseRecitationVerifierProps {
  tokens: AyahWordToken[];
}

export function useRecitationVerifier({ tokens }: UseRecitationVerifierProps) {
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const tokensRef = useRef<AyahWordToken[]>(tokens);
  const pointerRef = useRef<number>(0);
  const shouldListenRef = useRef<boolean>(false);
  const lastMismatchTextRef = useRef<string>('');

  const [isListening, setIsListening] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);
  const [lastHeardText, setLastHeardText] = useState('');
  const [mismatchAlert, setMismatchAlert] = useState<{
    wordHeard: string;
    ts: number;
  } | null>(null);
  const [micError, setMicError] = useState<string | null>(null);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? ((window as unknown as {
          SpeechRecognition?: new () => SpeechRecognitionInstance;
          webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
        }).SpeechRecognition ||
          (window as unknown as {
            webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
          }).webkitSpeechRecognition)
      : undefined;

  const speechSupported = Boolean(SpeechRecognitionCtor);

  useEffect(() => {
    tokensRef.current = tokens;
    pointerRef.current = 0;
    setRevealedCount(0);
    setMismatchAlert(null);
    setLastHeardText('');
  }, [tokens]);

  const processTranscriptWords = useCallback((transcript: string) => {
    const cleanWords = transcript.trim().split(/\s+/).filter(Boolean);
    if (cleanWords.length === 0) return;

    setLastHeardText(cleanWords.slice(-5).join(' '));

    const currentTokens = tokensRef.current;
    let ptr = pointerRef.current;
    let advanced = false;
    let lastUnmatchedWord = '';

    for (const spoken of cleanWords) {
      if (ptr >= currentTokens.length) break;

      const target = currentTokens[ptr];
      if (wordsMatchArabic(spoken, target.normalized)) {
        ptr += 1;
        advanced = true;
        lastUnmatchedWord = '';
        continue;
      }

      // Look ahead 1 word in case STT dropped a short particle like "في / من / و"
      if (ptr + 1 < currentTokens.length && wordsMatchArabic(spoken, currentTokens[ptr + 1].normalized)) {
        ptr += 2;
        advanced = true;
        lastUnmatchedWord = '';
        continue;
      }

      lastUnmatchedWord = spoken;
    }

    if (advanced) {
      pointerRef.current = ptr;
      setRevealedCount(ptr);
      setMismatchAlert(null);
      lastMismatchTextRef.current = '';
    } else if (
      lastUnmatchedWord &&
      ptr < currentTokens.length &&
      lastUnmatchedWord !== lastMismatchTextRef.current
    ) {
      lastMismatchTextRef.current = lastUnmatchedWord;
      setMismatchAlert({
        wordHeard: lastUnmatchedWord,
        ts: Date.now(),
      });
    }
  }, []);

  const startListening = useCallback(() => {
    if (!SpeechRecognitionCtor) {
      setMicError('متصفحك الحالي لا يدعم التعرف الصوتي الفوري. يمكنك استخدام كروم أو إيدج، أو الضغط على الكلمات المخفية لكشفها يدوياً.');
      return;
    }

    setMicError(null);
    setMismatchAlert(null);
    shouldListenRef.current = true;

    const createAndStart = () => {
      try {
        const rec = new SpeechRecognitionCtor();
        rec.lang = 'ar-SA';
        rec.continuous = true;
        rec.interimResults = true;
        rec.maxAlternatives = 3;

        let lastProcessedResultIndex = 0;

        rec.onresult = (event) => {
          for (let i = Math.max(lastProcessedResultIndex, event.resultIndex); i < event.results.length; i++) {
            const result = event.results[i];
            const bestTranscript = result[0]?.transcript || '';
            if (bestTranscript) {
              processTranscriptWords(bestTranscript);
            }
            if (result.isFinal) {
              lastProcessedResultIndex = i + 1;
            }
          }
        };

        rec.onerror = (event) => {
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            shouldListenRef.current = false;
            setIsListening(false);
            setMicError('يرجى السماح بالوصول إلى الميكروفون لتفعيل التسميع الصوتي.');
          } else if (event.error === 'audio-capture') {
            shouldListenRef.current = false;
            setIsListening(false);
            setMicError('تعذر العثور على ميكروفون متصل.');
          }
        };

        rec.onend = () => {
          if (shouldListenRef.current && pointerRef.current < tokensRef.current.length) {
            try {
              rec.start();
            } catch {
              setIsListening(false);
              shouldListenRef.current = false;
            }
          } else {
            setIsListening(false);
          }
        };

        recognitionRef.current = rec;
        rec.start();
        setIsListening(true);
      } catch {
        setIsListening(false);
        shouldListenRef.current = false;
        setMicError('تعذر بدء الميكروفون، حاول مرة أخرى.');
      }
    };

    createAndStart();
  }, [SpeechRecognitionCtor, processTranscriptWords]);

  const stopListening = useCallback(() => {
    shouldListenRef.current = false;
    setIsListening(false);
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    recognitionRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      shouldListenRef.current = false;
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const revealHintWord = useCallback(() => {
    if (pointerRef.current < tokensRef.current.length) {
      pointerRef.current += 1;
      setRevealedCount(pointerRef.current);
      setMismatchAlert(null);
    }
  }, []);

  const revealUpToWord = useCallback((globalIndex: number) => {
    const next = Math.max(pointerRef.current, globalIndex + 1);
    pointerRef.current = Math.min(tokensRef.current.length, next);
    setRevealedCount(pointerRef.current);
    setMismatchAlert(null);
  }, []);

  const resetTest = useCallback(() => {
    pointerRef.current = 0;
    setRevealedCount(0);
    setMismatchAlert(null);
    setLastHeardText('');
    lastMismatchTextRef.current = '';
  }, []);

  const isCompleted = tokens.length > 0 && revealedCount >= tokens.length;

  return {
    speechSupported,
    isListening,
    revealedCount,
    isCompleted,
    lastHeardText,
    mismatchAlert,
    micError,
    startListening,
    stopListening,
    revealHintWord,
    revealUpToWord,
    resetTest,
  };
}
