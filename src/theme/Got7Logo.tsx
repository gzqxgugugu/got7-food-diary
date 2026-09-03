import React from 'react';
import Svg, { Path, Circle, Ellipse, G } from 'react-native-svg';

// GOT7 主题简约圆润鸟宝宝（아기새）符号 —— 原创线条插画，非官方素材
// 重绘版：更圆润可爱、线条更干净，增加腮红与高光提升辨识度。
export function BirdMark({
  size = 28,
  color = '#7CB342',
}: {
  size?: number;
  color?: string;
}) {
  const dark = '#3A4A2E'; // 瞳孔/描边深绿
  const beak = '#F9A825'; // 喙橙黄
  const blush = 'rgba(255,138,128,0.55)'; // 腮红
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* 头顶小羽毛（两簇，更俏皮） */}
      <Path d="M27 9c-2-4-1-8 2-9 0 3 1 6 3 8-2 0-4 1-5 1z" fill={color} />
      <Path d="M37 9c2-4 1-8-2-9 0 3-1 6-3 8 2 0 4 1 5 1z" fill={color} />

      {/* 身体+头 合并轮廓（更饱满圆润） */}
      <Path
        d="M32 7C18 7 9 19 9 34c0 14 10 23 23 23s23-9 23-23C55 19 46 7 32 7z"
        fill={color}
      />

      {/* 肚皮高亮 */}
      <Ellipse cx={32} cy={43} rx={14} ry={12} fill="rgba(255,255,255,0.28)" />

      {/* 翅膀（左右对称弧线） */}
      <Path
        d="M13 36c-2 6 1 13 8 17"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d="M51 36c2 6-1 13-8 17"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />

      {/* 腮红 */}
      <Circle cx={21} cy={38} r={3.4} fill={blush} />
      <Circle cx={43} cy={38} r={3.4} fill={blush} />

      {/* 眼睛（白底+深色瞳孔+高光，更灵动） */}
      <Circle cx={25} cy={31} r={5.4} fill="#fff" />
      <Circle cx={39} cy={31} r={5.4} fill="#fff" />
      <Circle cx={26} cy={32} r={2.8} fill={dark} />
      <Circle cx={40} cy={32} r={2.8} fill={dark} />
      <Circle cx={27.2} cy={30.4} r={1.1} fill="#fff" />
      <Circle cx={41.2} cy={30.4} r={1.1} fill="#fff" />

      {/* 喙（圆润小三角） */}
      <Path d="M29 37h6l-3 4.5z" fill={beak} />

      {/* 小脚 */}
      <Path
        d="M26 57v5M38 57v5"
        stroke={beak}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
    </Svg>
  );
}

// 简化 GOT7 文字徽标（线条感），与 BirdMark 一致的圆角描边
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
