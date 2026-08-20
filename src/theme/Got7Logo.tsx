import React from 'react';
import Svg, { Path, Circle, G } from 'react-native-svg';

// GOT7 主题简约线条鸟宝宝（아기새）符号 —— 原创线条插画，非官方素材
export function BirdMark({
  size = 28,
  color = '#7CB342',
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* 身体 */}
      <Path
        d="M20 40c-8 0-13-6-13-14 0-9 7-15 16-15 7 0 12 4 15 10 3-1 7-1 9 2 2 3 0 7-4 8-2 5-7 9-15 9z"
        stroke={color}
        strokeWidth={3}
        strokeLinejoin="round"
        fill="none"
      />
      {/* 头 */}
      <Circle cx={36} cy={22} r={11} stroke={color} strokeWidth={3} fill="none" />
      {/*  beak */}
      <Path d="M47 20l9-3-7 7z" fill={color} />
      {/* 眼睛 */}
      <Circle cx={38} cy={19} r={2.4} fill={color} />
      {/* 小翅膀线条 */}
      <Path d="M24 36c4 3 9 4 14 3" stroke={color} strokeWidth={2.4} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

// 简化 GOT7 文字徽标（线条感）
export function Got7Wordmark({
  size = 22,
  color = '#2E3D27',
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size * 3.2} height={size} viewBox="0 0 200 64" fill="none">
      <G stroke={color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M14 16v32M14 16h14a8 8 0 0 1 0 16H14" />
        <Path d="M52 48V16h12a12 12 0 0 1 0 24H52" />
        <Path d="M88 16h14M95 16v32" />
        <Path d="M120 48V16h14a12 12 0 0 1 0 24h-14" />
        <Path d="M160 16l16 16-16 16M176 16v32" />
      </G>
    </Svg>
  );
}
