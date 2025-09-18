'use client';

import { useState, useEffect } from 'react';

interface CountdownTimerProps {
    targetDate: string;
    dictionary: {
        days: string;
        hours: string;
        minutes: string;
        seconds: string;
        launching_soon: string;
    };
    size?: 'large' | 'small';
}

export default function CountdownTimer({ targetDate, dictionary, size = 'large' }: CountdownTimerProps) {
  const calculateTimeLeft = () => {
    const difference = +new Date(targetDate) - +new Date();
    let timeLeft: { [key: string]: number } = {};

    if (difference > 0) {
      timeLeft = {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    }
    return timeLeft;
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    const timer = setTimeout(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearTimeout(timer);
  });

  const numberStyles = size === 'large' ? 'text-5xl font-base' : 'text-4xl md:text-5xl font-medium';
  const labelStyles = size === 'large' ? 'text-xs font-semibold' : 'text-[10px] md:text-xs font-semibold';

  const timerComponents = Object.entries(timeLeft).map(([interval, value]) => {
    if (value === undefined) return null;
    const key = interval as 'days' | 'hours' | 'minutes' | 'seconds';
    return (
      <div key={interval} className="flex flex-col items-center mx-1 sm:mx-2">
        <span className={`${numberStyles} mb-1`}>
          {String(value).padStart(2, '0')}
        </span>
        <span className={`${labelStyles} uppercase`}>
          {dictionary[key]}
        </span>
      </div>
    );
  });

  return (
    <div className="flex justify-center">
      {timerComponents.length ? timerComponents : <span>{dictionary.launching_soon}</span>}
    </div>
  );
};