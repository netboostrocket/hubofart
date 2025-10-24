/**
 * Room Templates Configuration
 * Defines different room scenes for artwork mockup generation
 */

export interface RoomTemplate {
  id: string;
  name: string;
  description: string;
  category: 'living_room' | 'bedroom' | 'office' | 'dining' | 'hallway' | 'gallery';
  style: 'modern' | 'contemporary' | 'minimal' | 'industrial' | 'bohemian' | 'traditional';
  baseImageUrl: string; // Background room image
  artworkPlacement: {
    // Position where artwork should be placed (in percentage of image dimensions)
    x: number; // Center X position (0-1)
    y: number; // Center Y position (0-1)
    width: number; // Width as percentage of room width (0-1)
    maxHeight: number; // Max height as percentage of room height (0-1)
    rotation: number; // Rotation in degrees
    perspective: {
      // Four corners for perspective transform [topLeft, topRight, bottomRight, bottomLeft]
      topLeft: { x: number; y: number };
      topRight: { x: number; y: number };
      bottomRight: { x: number; y: number };
      bottomLeft: { x: number; y: number };
    };
  };
  lighting: {
    brightness: number; // 0-1
    contrast: number; // 0-1
    shadows: boolean;
  };
}

/**
 * Pre-configured room templates
 * In production, these would use actual room photos
 * For now, we'll use placeholder configurations that can work with solid color backgrounds
 */
export const ROOM_TEMPLATES: RoomTemplate[] = [
  {
    id: 'modern-living-1',
    name: 'Modern Living Room',
    description: 'Bright, minimalist living room with neutral tones',
    category: 'living_room',
    style: 'modern',
    baseImageUrl: '/mockup-templates/modern-living-1.jpg',
    artworkPlacement: {
      x: 0.5,
      y: 0.4,
      width: 0.25,
      maxHeight: 0.35,
      rotation: 0,
      perspective: {
        topLeft: { x: 0.375, y: 0.25 },
        topRight: { x: 0.625, y: 0.25 },
        bottomRight: { x: 0.63, y: 0.55 },
        bottomLeft: { x: 0.37, y: 0.55 },
      },
    },
    lighting: {
      brightness: 0.95,
      contrast: 1.05,
      shadows: true,
    },
  },
  {
    id: 'contemporary-bedroom-1',
    name: 'Contemporary Bedroom',
    description: 'Cozy bedroom with warm lighting',
    category: 'bedroom',
    style: 'contemporary',
    baseImageUrl: '/mockup-templates/contemporary-bedroom-1.jpg',
    artworkPlacement: {
      x: 0.5,
      y: 0.35,
      width: 0.3,
      maxHeight: 0.4,
      rotation: 0,
      perspective: {
        topLeft: { x: 0.35, y: 0.2 },
        topRight: { x: 0.65, y: 0.2 },
        bottomRight: { x: 0.66, y: 0.5 },
        bottomLeft: { x: 0.34, y: 0.5 },
      },
    },
    lighting: {
      brightness: 0.9,
      contrast: 1.1,
      shadows: true,
    },
  },
  {
    id: 'minimal-office-1',
    name: 'Minimal Office',
    description: 'Clean, productive workspace',
    category: 'office',
    style: 'minimal',
    baseImageUrl: '/mockup-templates/minimal-office-1.jpg',
    artworkPlacement: {
      x: 0.45,
      y: 0.4,
      width: 0.22,
      maxHeight: 0.3,
      rotation: 0,
      perspective: {
        topLeft: { x: 0.34, y: 0.28 },
        topRight: { x: 0.56, y: 0.28 },
        bottomRight: { x: 0.57, y: 0.52 },
        bottomLeft: { x: 0.33, y: 0.52 },
      },
    },
    lighting: {
      brightness: 1.0,
      contrast: 1.0,
      shadows: false,
    },
  },
  {
    id: 'industrial-loft-1',
    name: 'Industrial Loft',
    description: 'Urban loft with exposed brick',
    category: 'living_room',
    style: 'industrial',
    baseImageUrl: '/mockup-templates/industrial-loft-1.jpg',
    artworkPlacement: {
      x: 0.55,
      y: 0.42,
      width: 0.28,
      maxHeight: 0.38,
      rotation: 0,
      perspective: {
        topLeft: { x: 0.41, y: 0.25 },
        topRight: { x: 0.69, y: 0.25 },
        bottomRight: { x: 0.7, y: 0.59 },
        bottomLeft: { x: 0.4, y: 0.59 },
      },
    },
    lighting: {
      brightness: 0.88,
      contrast: 1.15,
      shadows: true,
    },
  },
  {
    id: 'bohemian-living-1',
    name: 'Bohemian Living Room',
    description: 'Eclectic space with plants and textures',
    category: 'living_room',
    style: 'bohemian',
    baseImageUrl: '/mockup-templates/bohemian-living-1.jpg',
    artworkPlacement: {
      x: 0.48,
      y: 0.38,
      width: 0.26,
      maxHeight: 0.36,
      rotation: -1,
      perspective: {
        topLeft: { x: 0.35, y: 0.22 },
        topRight: { x: 0.61, y: 0.23 },
        bottomRight: { x: 0.62, y: 0.54 },
        bottomLeft: { x: 0.34, y: 0.53 },
      },
    },
    lighting: {
      brightness: 0.92,
      contrast: 1.08,
      shadows: true,
    },
  },
  {
    id: 'gallery-wall-1',
    name: 'Gallery Wall',
    description: 'White gallery wall with track lighting',
    category: 'gallery',
    style: 'minimal',
    baseImageUrl: '/mockup-templates/gallery-wall-1.jpg',
    artworkPlacement: {
      x: 0.5,
      y: 0.45,
      width: 0.35,
      maxHeight: 0.5,
      rotation: 0,
      perspective: {
        topLeft: { x: 0.325, y: 0.22 },
        topRight: { x: 0.675, y: 0.22 },
        bottomRight: { x: 0.675, y: 0.68 },
        bottomLeft: { x: 0.325, y: 0.68 },
      },
    },
    lighting: {
      brightness: 1.0,
      contrast: 1.0,
      shadows: false,
    },
  },
  {
    id: 'modern-dining-1',
    name: 'Modern Dining Room',
    description: 'Elegant dining space',
    category: 'dining',
    style: 'modern',
    baseImageUrl: '/mockup-templates/modern-dining-1.jpg',
    artworkPlacement: {
      x: 0.5,
      y: 0.4,
      width: 0.24,
      maxHeight: 0.32,
      rotation: 0,
      perspective: {
        topLeft: { x: 0.38, y: 0.26 },
        topRight: { x: 0.62, y: 0.26 },
        bottomRight: { x: 0.63, y: 0.54 },
        bottomLeft: { x: 0.37, y: 0.54 },
      },
    },
    lighting: {
      brightness: 0.93,
      contrast: 1.05,
      shadows: true,
    },
  },
  {
    id: 'elegant-hallway-1',
    name: 'Elegant Hallway',
    description: 'Long hallway with natural light',
    category: 'hallway',
    style: 'traditional',
    baseImageUrl: '/mockup-templates/elegant-hallway-1.jpg',
    artworkPlacement: {
      x: 0.5,
      y: 0.42,
      width: 0.2,
      maxHeight: 0.28,
      rotation: 0,
      perspective: {
        topLeft: { x: 0.4, y: 0.3 },
        topRight: { x: 0.6, y: 0.3 },
        bottomRight: { x: 0.61, y: 0.54 },
        bottomLeft: { x: 0.39, y: 0.54 },
      },
    },
    lighting: {
      brightness: 0.96,
      contrast: 1.02,
      shadows: true,
    },
  },
  {
    id: 'cozy-bedroom-2',
    name: 'Cozy Bedroom',
    description: 'Warm bedroom above the bed',
    category: 'bedroom',
    style: 'contemporary',
    baseImageUrl: '/mockup-templates/cozy-bedroom-2.jpg',
    artworkPlacement: {
      x: 0.5,
      y: 0.32,
      width: 0.32,
      maxHeight: 0.25,
      rotation: 0,
      perspective: {
        topLeft: { x: 0.34, y: 0.22 },
        topRight: { x: 0.66, y: 0.22 },
        bottomRight: { x: 0.67, y: 0.42 },
        bottomLeft: { x: 0.33, y: 0.42 },
      },
    },
    lighting: {
      brightness: 0.89,
      contrast: 1.12,
      shadows: true,
    },
  },
  {
    id: 'minimalist-studio-1',
    name: 'Minimalist Studio',
    description: 'Ultra-minimal white space',
    category: 'gallery',
    style: 'minimal',
    baseImageUrl: '/mockup-templates/minimalist-studio-1.jpg',
    artworkPlacement: {
      x: 0.5,
      y: 0.48,
      width: 0.3,
      maxHeight: 0.42,
      rotation: 0,
      perspective: {
        topLeft: { x: 0.35, y: 0.3 },
        topRight: { x: 0.65, y: 0.3 },
        bottomRight: { x: 0.65, y: 0.66 },
        bottomLeft: { x: 0.35, y: 0.66 },
      },
    },
    lighting: {
      brightness: 1.0,
      contrast: 1.0,
      shadows: false,
    },
  },
];

/**
 * Get templates by category
 */
export function getTemplatesByCategory(
  category: RoomTemplate['category']
): RoomTemplate[] {
  return ROOM_TEMPLATES.filter((t) => t.category === category);
}

/**
 * Get templates by style
 */
export function getTemplatesByStyle(style: RoomTemplate['style']): RoomTemplate[] {
  return ROOM_TEMPLATES.filter((t) => t.style === style);
}

/**
 * Get template by ID
 */
export function getTemplateById(id: string): RoomTemplate | undefined {
  return ROOM_TEMPLATES.find((t) => t.id === id);
}

/**
 * Get random template
 */
export function getRandomTemplate(): RoomTemplate {
  return ROOM_TEMPLATES[Math.floor(Math.random() * ROOM_TEMPLATES.length)];
}

/**
 * Get random templates (unique)
 */
export function getRandomTemplates(count: number): RoomTemplate[] {
  const shuffled = [...ROOM_TEMPLATES].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, ROOM_TEMPLATES.length));
}
