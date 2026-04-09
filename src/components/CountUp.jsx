import React, { useState, useEffect } from 'react';

export default function CountUp({ end, duration = 2000, prefix = '', suffix = '', decimals = 0 }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    let requestAnimFrame = null;
    const numericEnd = parseFloat(end);
    
    if (isNaN(numericEnd)) {
      setCount(0);
      return;
    }

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // easeOutQuart
      const easing = 1 - Math.pow(1 - progress, 4);
      setCount(numericEnd * easing);
      
      if (progress < 1) {
        requestAnimFrame = window.requestAnimationFrame(step);
      }
    };
    
    requestAnimFrame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(requestAnimFrame);
  }, [end, duration]);

  const formattedCount = count.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });

  return <span>{prefix}{formattedCount}{suffix}</span>;
}
