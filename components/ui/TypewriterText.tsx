
'use client';

import React, { useState, useEffect, useImperativeHandle, forwardRef, useRef } from "react";

export interface TypewriterTextHandle {
  skip: () => void;
  isComplete: boolean;
}

interface TypewriterTextProps {
  text: string;
  speed?: number; // ms per character
  delay?: number; // initial delay
  className?: string;
  style?: React.CSSProperties;
  onComplete?: () => void;
}

export const TypewriterText = forwardRef<TypewriterTextHandle, TypewriterTextProps>(function TypewriterText({
  text,
  speed = 40,
  delay = 0,
  className,
  style,
  onComplete,
}, ref) {
  const [displayedLength, setDisplayedLength] = useState(0);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const getCharDelay = (char: string, nextChar: string | undefined): number => {
    // Longer pauses after punctuation for natural feel
    if (char === '.' || char === '!' || char === '?') return speed * 4.0;
    if (char === ',') return speed * 2.5;
    if (char === ';' || char === ':') return speed * 2.0;
    if (char === '\n') return speed * 3.2;
    if (char === ' ' && nextChar && /[A-Z]/.test(nextChar)) return speed * 1.8;
    // Random jitter: ±35% of base speed
    const jitter = 1 + (Math.random() - 0.5) * 0.7;
    return speed * jitter;
  };

  useImperativeHandle(ref, () => ({
    skip: () => {
      if (!done) {
        setStarted(true);
        setDisplayedLength(text.length);
        setDone(true);
        onCompleteRef.current?.();
      }
    },
    get isComplete() { return done; },
  }), [done, text.length]);

  useEffect(() => {
    let timeout: NodeJS.Timeout;

    if (!started) {
      timeout = setTimeout(() => {
        setStarted(true);
      }, delay);
      return () => clearTimeout(timeout);
    }

    if (displayedLength < text.length) {
      const currentChar = text[displayedLength - 1] || '';
      const nextChar = text[displayedLength];
      const charDelay = displayedLength === 0 ? speed : getCharDelay(currentChar, nextChar);
      timeout = setTimeout(() => {
        setDisplayedLength((l) => l + 1);
      }, charDelay);
    } else if (!done) {
      setDone(true);
      onCompleteRef.current?.();
    }

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, speed, delay, displayedLength, started, done]);

  const Cursor = () => (
    <span
      style={{
        display: "inline-block",
        width: "10px",
        height: "1em",
        backgroundColor: "var(--color-sage)",
        marginLeft: "2px",
        verticalAlign: "text-bottom",
        animation: "cursor-blink 1s step-end infinite",
      }}
    />
  );

  return (
    <span className={className} style={{ ...style, position: "relative" }}>
      {started && displayedLength === 0 && !done && <Cursor />}
      {text.split('').map((char, index) => (
        <span key={index} style={{ position: "relative", display: "inline" }}>
          <span style={{ opacity: index < displayedLength ? 1 : 0 }}>
            {char}
          </span>
          {index === displayedLength - 1 && !done && <Cursor />}
        </span>
      ))}
    </span>
  );
});
