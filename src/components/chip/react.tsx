import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { chipProps } from './kpzi-chip';
import { chipSetProps } from './kpzi-chip-set';
import type { KpziChip as KpziChipElement } from './kpzi-chip';
import type { KpziChipSet as KpziChipSetElement } from './kpzi-chip-set';

export type KpziChipProps = KpziReactProps<KpziChipElement, typeof chipProps>;
export type KpziChipSetProps = KpziReactProps<KpziChipSetElement, typeof chipSetProps>;
export const KpziChip = createReactAdapter<KpziChipElement, typeof chipProps>(
  'kpzi-chip',
  chipProps,
  'KpziChip',
);
export const KpziChipSet = createReactAdapter<KpziChipSetElement, typeof chipSetProps>(
  'kpzi-chip-set',
  chipSetProps,
  'KpziChipSet',
);
export type { KpziChipJsxAttributes, KpziChipSetJsxAttributes } from './jsx';
