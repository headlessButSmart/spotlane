export interface DemoFile {
  version: '1.0';
  meta: {
    title: string;
    description: string;
    createdAt: number;
    updatedAt: number;
  };
  startScreenId: string;
  screens: Screen[];
}

export interface Screen {
  id: string;
  title: string;
  image: string; // base64 data URL
  hotspots: Hotspot[];
  description?: string;
  descriptionPosition?: 'top' | 'bottom' | 'left' | 'right';
  descriptionClassName?: string;
}

export interface Hotspot {
  id: string;
  x: number; // 0–1 fraction of image width
  y: number; // 0–1 fraction of image height
  label: string;
  description: string;
  targetScreenId: string | null; // null = end of demo
  color?: string;
  width?: number;  // px, default 22
  height?: number; // px, default 22
  shape?: 'circle' | 'rect'; // default 'circle'
  rippleScale?: number; // max scale for ripple ring, default 2.6
}
