import React from 'react';
import type { FlagConfig } from '../types/game';

interface FlagRendererProps {
  flag: FlagConfig;
  width?: number;
  height?: number;
  className?: string;
}

export const FlagRenderer: React.FC<FlagRendererProps> = ({
  flag,
  width = 42,
  height = 28,
  className,
}) => {
  const { layout, primaryColor, secondaryColor, accentColor, emblem } = flag;

  const renderEmblem = () => {
    const cx = layout === 'nordic' ? 36 : 60;
    const cy = 40;
    switch (emblem) {
      case 'sun':
        return (
          <g fill={accentColor}>
            <circle cx={cx} cy={cy} r="11" />
            <circle cx={cx} cy={cy} r="15" fill="none" stroke={accentColor} strokeWidth="2" strokeDasharray="4 4" />
          </g>
        );
      case 'leaf':
        return (
          <path
            d={`M${cx} ${cy - 14} C${cx + 12} ${cy - 8}, ${cx + 12} ${cy + 8}, ${cx} ${cy + 14} C${cx - 12} ${cy + 8}, ${cx - 12} ${cy - 8}, ${cx} ${cy - 14} Z`}
            fill={accentColor}
          />
        );
      case 'star':
        return (
          <polygon
            points={`${cx},${cy - 14} ${cx + 4},${cy - 4} ${cx + 14},${cy - 4} ${cx + 6},${cy + 3} ${cx + 9},${cy + 13} ${cx},${cy + 7} ${cx - 9},${cy + 13} ${cx - 6},${cy + 3} ${cx - 14},${cy - 4} ${cx - 4},${cy - 4}`}
            fill={accentColor}
          />
        );
      case 'mountain':
        return (
          <polygon
            points={`${cx - 18},${cy + 12} ${cx - 4},${cy - 12} ${cx + 4},${cy + 2} ${cx + 10},${cy - 6} ${cx + 18},${cy + 12}`}
            fill={accentColor}
          />
        );
      case 'wave':
        return (
          <path
            d={`M${cx - 18} ${cy + 2} Q${cx - 9} ${cy - 10} ${cx} ${cy + 2} T${cx + 18} ${cy + 2}`}
            fill="none"
            stroke={accentColor}
            strokeWidth="5"
            strokeLinecap="round"
          />
        );
      case 'shield':
        return (
          <path
            d={`M${cx - 11} ${cy - 12} H${cx + 11} V${cy + 1} C${cx + 11} ${cy + 9} ${cx} ${cy + 14} ${cx} ${cy + 14} C${cx} ${cy + 14} ${cx - 11} ${cy + 9} ${cx - 11} ${cy + 1} Z`}
            fill={accentColor}
          />
        );
    }
  };

  return (
    <svg
      viewBox="0 0 120 80"
      width={width}
      height={height}
      className={className}
      style={{
        borderRadius: 5,
        boxShadow: '0 1px 4px rgba(0,0,0,0.16)',
        display: 'block',
        flexShrink: 0,
      }}
      aria-label="National Flag"
    >
      <rect width="120" height="80" fill={secondaryColor} />
      {layout === 'horizontal' && (
        <>
          <rect x="0" y="0" width="120" height="27" fill={primaryColor} />
          <rect x="0" y="53" width="120" height="27" fill={primaryColor} />
        </>
      )}
      {layout === 'vertical' && (
        <>
          <rect x="0" y="0" width="38" height="80" fill={primaryColor} />
          <rect x="82" y="0" width="38" height="80" fill={primaryColor} />
        </>
      )}
      {layout === 'nordic' && (
        <>
          <rect x="0" y="0" width="120" height="80" fill={primaryColor} />
          <rect x="30" y="0" width="14" height="80" fill={secondaryColor} />
          <rect x="0" y="33" width="120" height="14" fill={secondaryColor} />
        </>
      )}
      {layout === 'circle' && (
        <>
          <rect x="0" y="0" width="120" height="80" fill={primaryColor} />
          <circle cx="60" cy="40" r="23" fill={secondaryColor} />
        </>
      )}
      {layout === 'diagonal' && (
        <>
          <rect x="0" y="0" width="120" height="80" fill={primaryColor} />
          <polygon points="0,80 120,0 120,26 26,80" fill={secondaryColor} />
        </>
      )}
      {renderEmblem()}
      <rect
        x="0.5"
        y="0.5"
        width="119"
        height="79"
        fill="none"
        stroke="rgba(0,0,0,0.12)"
        strokeWidth="1"
      />
    </svg>
  );
};

export function drawFlagToCanvas(flag: FlagConfig): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 240;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const { layout, primaryColor, secondaryColor, accentColor, emblem } = flag;
  ctx.fillStyle = secondaryColor;
  ctx.fillRect(0, 0, 240, 160);

  if (layout === 'horizontal') {
    ctx.fillStyle = primaryColor;
    ctx.fillRect(0, 0, 240, 54);
    ctx.fillRect(0, 106, 240, 54);
  } else if (layout === 'vertical') {
    ctx.fillStyle = primaryColor;
    ctx.fillRect(0, 0, 76, 160);
    ctx.fillRect(164, 0, 76, 160);
  } else if (layout === 'nordic') {
    ctx.fillStyle = primaryColor;
    ctx.fillRect(0, 0, 240, 160);
    ctx.fillStyle = secondaryColor;
    ctx.fillRect(60, 0, 28, 160);
    ctx.fillRect(0, 66, 240, 28);
  } else if (layout === 'circle') {
    ctx.fillStyle = primaryColor;
    ctx.fillRect(0, 0, 240, 160);
    ctx.fillStyle = secondaryColor;
    ctx.beginPath();
    ctx.arc(120, 80, 46, 0, Math.PI * 2);
    ctx.fill();
  } else if (layout === 'diagonal') {
    ctx.fillStyle = primaryColor;
    ctx.fillRect(0, 0, 240, 160);
    ctx.fillStyle = secondaryColor;
    ctx.beginPath();
    ctx.moveTo(0, 160);
    ctx.lineTo(240, 0);
    ctx.lineTo(240, 52);
    ctx.lineTo(52, 160);
    ctx.closePath();
    ctx.fill();
  }

  const cx = layout === 'nordic' ? 74 : 120;
  const cy = 80;
  ctx.fillStyle = accentColor;
  ctx.strokeStyle = accentColor;
  if (emblem === 'sun') {
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fill();
  } else if (emblem === 'mountain') {
    ctx.beginPath();
    ctx.moveTo(cx - 34, cy + 22);
    ctx.lineTo(cx - 6, cy - 22);
    ctx.lineTo(cx + 10, cy + 4);
    ctx.lineTo(cx + 22, cy - 12);
    ctx.lineTo(cx + 36, cy + 22);
    ctx.closePath();
    ctx.fill();
  } else if (emblem === 'wave') {
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 34, cy + 4);
    ctx.quadraticCurveTo(cx - 16, cy - 20, cx, cy + 4);
    ctx.quadraticCurveTo(cx + 16, cy + 24, cx + 34, cy + 4);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy, 19, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas;
}
