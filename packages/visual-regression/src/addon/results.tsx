import React from 'react';
import { Badge, Button } from 'storybook/internal/components';
import { styled } from 'storybook/theming/emotion';
import type { StoryState, VariantState } from './service.mjs';

export const STATUS = {
  same: { badge: 'positive', label: 'Matches' },
  changed: { badge: 'warning', label: 'Changed' },
  new: { badge: 'active', label: 'No baseline yet' },
  error: { badge: 'negative', label: 'Failed to render' },
  removed: { badge: 'neutral', label: 'Baseline without a story' },
} as const;

export const Toolbar = styled.div(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 8,
  padding: '10px 15px',
  borderBlockEnd: `1px solid ${theme.appBorderColor}`,
}));

export const Summary = styled.p({ margin: 0, marginInlineEnd: 'auto' });

export const Failure = styled.p(({ theme }) => ({
  margin: 0,
  padding: '10px 15px',
  color: theme.color.negativeText,
  background: theme.background.negative,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
}));

const Section = styled.section(({ theme }) => ({
  padding: 15,
  borderBlockEnd: `1px solid ${theme.appBorderColor}`,
}));

const Heading = styled.div({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 8,
  marginBlockEnd: 10,
  'h2, h3': { margin: 0, fontSize: 'inherit' },
});

const Images = styled.div({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(200px, 100%), 1fr))',
  gap: 15,
});

const Figure = styled.figure(({ theme }) => ({
  margin: 0,
  minWidth: 0,
  div: { overflow: 'auto', border: `1px solid ${theme.appBorderColor}` },
  img: { display: 'block' },
}));

const Caption = styled.figcaption(({ theme }) => ({
  marginBlockEnd: 5,
  color: theme.textMutedColor as string,
}));

/** Starts an image that is wider than the tab at its middle, where most stories put their content. */
const centre = (box: HTMLDivElement | null) => {
  if (box) box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
};

export function describe({ status, diffPixels, reason }: Omit<VariantState, 'images'>) {
  if (reason) return reason;
  if (status === 'changed') {
    return `${diffPixels} ${diffPixels === 1 ? 'pixel differs' : 'pixels differ'}`;
  }
  return undefined;
}

export function summarize({ running, results }: StoryState) {
  if (running) return 'Capturing in Docker…';
  if (!results.length) return 'Not checked yet';
  const time = new Date(results[0].ranAt).toLocaleString();
  const open = results.filter(({ status }) => status !== 'same').length;
  return open
    ? `${open} of ${results.length} need attention, checked ${time}`
    : `All ${results.length} match, checked ${time}`;
}

interface VariantProps {
  result: VariantState;
  heading?: 'h2' | 'h3';
  actualSize: boolean;
  disabled: boolean;
  onAccept: () => void;
}

export function Variant({
  result,
  heading: Name = 'h2',
  actualSize,
  disabled,
  onAccept,
}: VariantProps) {
  const { variant, status, images } = result;
  const detail = describe(result);
  const action = status === 'removed' ? 'Delete baseline' : 'Accept';
  const shown = [
    { label: 'Baseline', src: images.baseline },
    // An image that matches adds nothing next to its baseline.
    { label: 'Current', src: status === 'same' ? undefined : images.current },
    { label: 'Difference', src: images.diff },
  ];
  return (
    <Section aria-label={variant}>
      <Heading>
        <Name>{variant}</Name>
        <Badge status={STATUS[status].badge}>{STATUS[status].label}</Badge>
        {detail && <span>{detail}</span>}
        {status !== 'same' && status !== 'error' && (
          <Button
            size="small"
            ariaLabel={`${action} ${variant}`}
            disabled={disabled}
            onClick={onAccept}
          >
            {action}
          </Button>
        )}
      </Heading>
      <Images style={actualSize ? { gridTemplateColumns: 'minmax(0, 1fr)' } : undefined}>
        {shown.map(
          ({ label, src }) =>
            src && (
              <Figure key={label}>
                <Caption>{label}</Caption>
                {/* Focusable, so the keyboard can scroll an image shown at its actual size. */}
                <div
                  ref={actualSize ? centre : undefined}
                  tabIndex={actualSize ? 0 : undefined}
                  role={actualSize ? 'group' : undefined}
                  aria-label={actualSize ? `${label}, ${variant}` : undefined}
                >
                  <img
                    src={src}
                    alt={`${label} image, ${variant}`}
                    style={{ maxWidth: actualSize ? 'none' : '100%' }}
                  />
                </div>
              </Figure>
            ),
        )}
      </Images>
    </Section>
  );
}
