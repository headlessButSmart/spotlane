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
  image: string;
  hotspots: Hotspot[];
  description?: string;
  descriptionPosition?: 'top' | 'bottom' | 'left' | 'right';
  descriptionClassName?: string;
}

export interface Hotspot {
  id: string;
  x: number;
  y: number;
  label: string;
  description: string;
  targetScreenId: string | null;
  color?: string;
  width?: number;
  height?: number;
  shape?: 'circle' | 'rect';
  rippleScale?: number; // max scale for ripple ring, default 2.6
}

export type EditorMode = 'edit' | 'preview';
