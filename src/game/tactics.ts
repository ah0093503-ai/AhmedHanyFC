import {
  AIPassSupportStyle,
  AIPressingStyle,
  TacticalGameplanConfig,
  TacticalMentality,
  TacticalPlanId,
} from './types';

export interface TacticalSlotSpec {
  role: 'def' | 'mid' | 'fwd';
  xRatio: number; // fraction of halfLength (negative = own half, e.g. -0.62..+0.05)
  zRatio: number; // fraction of halfWidth (-0.75..+0.75)
}

export interface TacticalPlanDefinition {
  id: TacticalPlanId;
  formationCode: string;
  passSupport: AIPassSupportStyle;
  pressing: AIPressingStyle;
  lineShift: number;
  widthMult: number;
  forwardPush: number;
  zonalMarking: boolean;
  // 5v5 outfield slots for home team: [Ahmed, Messi, Ronaldo, Neymar]
  slots5v5: [
    TacticalSlotSpec,
    TacticalSlotSpec,
    TacticalSlotSpec,
    TacticalSlotSpec,
  ];
  // 2v2 partner slot modifier: [Ahmed, Partner]
  slots2v2: [TacticalSlotSpec, TacticalSlotSpec];
  ratings: {
    attack: number; // 1..5
    possession: number; // 1..5
    defense: number; // 1..5
    pressing: number; // 1..5
  };
}

export const TACTICAL_PLANS: Record<TacticalPlanId, TacticalPlanDefinition> = {
  balanced: {
    id: 'balanced',
    formationCode: '1-2-1',
    passSupport: 'balanced',
    pressing: 'mid_block',
    lineShift: 0,
    widthMult: 1.0,
    forwardPush: 1.0,
    zonalMarking: true,
    slots5v5: [
      { role: 'fwd', xRatio: -0.18, zRatio: 0 },
      { role: 'mid', xRatio: -0.36, zRatio: 0.42 },
      { role: 'mid', xRatio: -0.38, zRatio: -0.42 },
      { role: 'def', xRatio: -0.62, zRatio: 0 },
    ],
    slots2v2: [
      { role: 'fwd', xRatio: -0.24, zRatio: 0 },
      { role: 'def', xRatio: -0.6, zRatio: 0 },
    ],
    ratings: {
      attack: 3,
      possession: 4,
      defense: 3,
      pressing: 3,
    },
  },
  tiki_taka: {
    id: 'tiki_taka',
    formationCode: '1-2-1',
    passSupport: 'triangular',
    pressing: 'mid_block',
    lineShift: 0.05,
    widthMult: 0.78,
    forwardPush: 0.94,
    zonalMarking: true,
    slots5v5: [
      { role: 'fwd', xRatio: -0.22, zRatio: 0 },
      { role: 'mid', xRatio: -0.33, zRatio: 0.27 },
      { role: 'mid', xRatio: -0.33, zRatio: -0.27 },
      { role: 'def', xRatio: -0.54, zRatio: 0 },
    ],
    slots2v2: [
      { role: 'fwd', xRatio: -0.22, zRatio: 0.14 },
      { role: 'mid', xRatio: -0.48, zRatio: -0.18 },
    ],
    ratings: {
      attack: 4,
      possession: 5,
      defense: 3,
      pressing: 3,
    },
  },
  high_press: {
    id: 'high_press',
    formationCode: '1-1-2',
    passSupport: 'direct',
    pressing: 'tactical_high',
    lineShift: 0.12,
    widthMult: 0.96,
    forwardPush: 1.32,
    zonalMarking: true,
    slots5v5: [
      { role: 'fwd', xRatio: -0.14, zRatio: 0.24 },
      { role: 'mid', xRatio: -0.4, zRatio: 0 },
      { role: 'fwd', xRatio: -0.16, zRatio: -0.24 },
      { role: 'def', xRatio: -0.6, zRatio: 0 },
    ],
    slots2v2: [
      { role: 'fwd', xRatio: -0.18, zRatio: 0.16 },
      { role: 'fwd', xRatio: -0.42, zRatio: -0.18 },
    ],
    ratings: {
      attack: 5,
      possession: 3,
      defense: 2,
      pressing: 5,
    },
  },
  counter_wings: {
    id: 'counter_wings',
    formationCode: '2-1-1',
    passSupport: 'direct',
    pressing: 'compact',
    lineShift: -0.05,
    widthMult: 1.24,
    forwardPush: 1.22,
    zonalMarking: true,
    slots5v5: [
      { role: 'fwd', xRatio: -0.16, zRatio: 0 },
      { role: 'mid', xRatio: -0.38, zRatio: 0.62 },
      { role: 'def', xRatio: -0.56, zRatio: -0.52 },
      { role: 'def', xRatio: -0.6, zRatio: 0.34 },
    ],
    slots2v2: [
      { role: 'fwd', xRatio: -0.22, zRatio: -0.16 },
      { role: 'def', xRatio: -0.62, zRatio: 0.22 },
    ],
    ratings: {
      attack: 4,
      possession: 3,
      defense: 4,
      pressing: 3,
    },
  },
  park_bus: {
    id: 'park_bus',
    formationCode: '3-1',
    passSupport: 'direct',
    pressing: 'compact',
    lineShift: -0.14,
    widthMult: 0.85,
    forwardPush: 0.72,
    zonalMarking: true,
    slots5v5: [
      { role: 'fwd', xRatio: -0.24, zRatio: 0 },
      { role: 'def', xRatio: -0.54, zRatio: 0.44 },
      { role: 'def', xRatio: -0.58, zRatio: 0 },
      { role: 'def', xRatio: -0.54, zRatio: -0.44 },
    ],
    slots2v2: [
      { role: 'fwd', xRatio: -0.3, zRatio: 0 },
      { role: 'def', xRatio: -0.68, zRatio: 0 },
    ],
    ratings: {
      attack: 2,
      possession: 2,
      defense: 5,
      pressing: 2,
    },
  },
};

export const TACTICAL_PLAN_ORDER: TacticalPlanId[] = [
  'balanced',
  'tiki_taka',
  'high_press',
  'counter_wings',
  'park_bus',
];

export function getMentalityShift(mentality: TacticalMentality): {
  xShift: number;
  pushMult: number;
} {
  if (mentality === 'attacking') return { xShift: 0.08, pushMult: 1.18 };
  if (mentality === 'defensive') return { xShift: -0.09, pushMult: 0.8 };
  return { xShift: 0, pushMult: 1 };
}

export function getTacticalPlanDef(
  cfg?: TacticalGameplanConfig,
): TacticalPlanDefinition {
  return TACTICAL_PLANS[cfg?.planId ?? 'balanced'] ?? TACTICAL_PLANS.balanced;
}
