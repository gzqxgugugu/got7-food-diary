import React from 'react';
import Svg, { Path, Circle, G } from 'react-native-svg';

export type IconName =
  | 'home'
  | 'chart'
  | 'user'
  | 'plus'
  | 'search'
  | 'star'
  | 'star-filled'
  | 'back'
  | 'edit'
  | 'trash'
  | 'camera'
  | 'image'
  | 'close'
  | 'check'
  | 'chevron-left'
  | 'chevron-down'
  | 'sync'
  | 'settings'
  | 'export'
  | 'logout'
  | 'calendar'
  | 'tag'
  | 'clock'
  | 'bird';

const paths: Record<IconName, JSX.Element> = {
  home: (
    <G>
      <Path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" />
    </G>
  ),
  chart: (
    <G>
      <Path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />
    </G>
  ),
  user: (
    <G>
      <Circle cx={12} cy={8} r={4} />
      <Path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
    </G>
  ),
  plus: <Path d="M12 5v14M5 12h14" />,
  search: (
    <G>
      <Circle cx={11} cy={11} r={7} />
      <Path d="M21 21l-4.3-4.3" />
    </G>
  ),
  star: (
    <Path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 17l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" />
  ),
  'star-filled': (
    <Path
      d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 17l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"
      fill="currentColor"
      stroke="none"
    />
  ),
  back: <Path d="M15 5l-7 7 7 7" />,
  edit: (
    <G>
      <Path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3z" />
      <Path d="M13.5 7.5l3 3" />
    </G>
  ),
  trash: (
    <G>
      <Path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
    </G>
  ),
  camera: (
    <G>
      <Path d="M3 8a2 2 0 0 1 2-2h3l2-3h4l2 3h3a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <Circle cx={12} cy={13} r={4} />
    </G>
  ),
  image: (
    <G>
      <Path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
      <Circle cx={9} cy={10} r={1.6} />
      <Path d="M5 18l5-5 4 4 3-3 4 4" />
    </G>
  ),
  close: <Path d="M6 6l12 12M18 6L6 18" />,
  check: <Path d="M5 13l4 4L19 7" />,
  'chevron-left': <Path d="M15 5l-7 7 7 7" />,
  'chevron-down': <Path d="M6 9l6 6 6-6" />,
  sync: (
    <G>
      <Path d="M21 12a9 9 0 0 1-9 9 9 9 0 0 1-8-5" />
      <Path d="M3 12a9 9 0 0 1 9-9 9 9 0 0 1 8 5" />
      <Path d="M21 4v4h-4" />
      <Path d="M3 20v-4h4" />
    </G>
  ),
  settings: (
    <G>
      <Path d="M4 21v-6M4 9V3M12 21v-5M12 8V3M20 21v-4M20 11V3" />
      <Path d="M1 15h6M9 8h6M17 13h6" />
    </G>
  ),
  export: (
    <G>
      <Path d="M12 3v12M8 11l4 4 4-4" />
      <Path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
    </G>
  ),
  logout: (
    <G>
      <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <Path d="M16 17l5-5-5-5M21 12H9" />
    </G>
  ),
  calendar: (
    <G>
      <Path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />
      <Path d="M16 2v4M8 2v4M3 10h18" />
    </G>
  ),
  tag: (
    <G>
      <Path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z" />
      <Circle cx={8} cy={8} r={1.6} />
    </G>
  ),
  clock: (
    <G>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 7v5l3 2" />
    </G>
  ),
  bird: <BirdMarkInner />,
};

function BirdMarkInner() {
  return (
    <G>
      <Path d="M14 38c-7 0-11-5-11-12 0-7 6-12 13-12 6 0 10 3 13 9 2-1 6 0 7 2" />
      <Circle cx={30} cy={20} r={9} />
      <Path d="M39 18l8-2-6 6z" fill="currentColor" stroke="none" />
      <Circle cx={32} cy={17} r={2} fill="currentColor" stroke="none" />
    </G>
  );
}

export function Icon({
  name,
  size = 22,
  color = '#2E3D27',
  strokeWidth = 2,
}: {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  const node = paths[name];
  // star-filled 依赖填充色；直接用传入的 color 避免 currentColor 在部分设备上失效变黑
  const rendered =
    name === 'star-filled'
      ? React.cloneElement(node as React.ReactElement, { fill: color, stroke: 'none' })
      : node;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" color={color}>
      <G stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        {rendered}
      </G>
    </Svg>
  );
}
