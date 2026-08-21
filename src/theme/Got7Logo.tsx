import React from 'react';
import Svg, { Path, Circle, G, Ellipse } from 'react-native-svg';

// GOT7 主题简约圆润鸟宝宝（아기새）符号 —— 原创线条插画，非官方素材
export function BirdMark({
  size = 28,
  color = '#7CB342',
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* 头顶小羽毛 */}
      <Path
        d="M32 6c-3 2-4 6-3 9 2-2 5-2 6-1 1-3-1-7-3-8z"
        fill={color}
      />
      {/* 身体+头 合并轮廓 */}
      <Path
        d="M12 42c0-12 9-22 20-22s20 10 20 22c0 9-7 14-20 14s-20-5-20-14z"
        fill={color}
      />
      {/* 肚皮高亮 */}
      <Ellipse cx={32} cy={48} rx={12} ry={7} fill="rgba(255,255,255,0.25)" />
      {/* 眼睛 */}
      <Circle cx={25} cy={28} r={4.5} fill="#fff" />
      <Circle cx={25} cy={28} r={2} fill={color} />
      <Circle cx={39} cy={28} r={4.5} fill="#fff" />
      <Circle cx={39} cy={28} r={2} fill={color} />
      {/* 喙 */}
      <Path d="M30 34l2 4 2-4h-4z" fill="#F9A825" />
      {/* 翅膀 */}
      <Path
        d="M14 40c2 5 8 8 18 8s16-3 18-8"
        stroke="rgba(255,255,255,0.4)"
        strokeWidth={2.5}
        strokeLinecap="round"
        fill="none"
      />
      {/* 小脚 */}
      <Path d="M26 56v5M38 56v5" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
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
