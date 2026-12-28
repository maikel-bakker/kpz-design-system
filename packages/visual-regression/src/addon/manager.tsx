import React, { useEffect, useState } from 'react';
import {
  AddonPanel,
  Badge,
  Button,
  EmptyTabContent,
  ToggleButton,
} from 'storybook/internal/components';
import { addons, types, useChannel, useStorybookState } from 'storybook/manager-api';
import { styled } from 'storybook/theming/emotion';
import { ACCEPT, ADDON_ID, PANEL_ID, REQUEST_STATE, RUN, STATE } from './events.mjs';
import type { StoryState, VariantState } from './service.mjs';

const STATUS = {
  same: { badge: 'positive', label: 'Matches' },
  changed: { badge: 'warning', label: 'Changed' },
  new: { badge: 'active', label: 'No baseline yet' },
  error: { badge: 'negative', label: 'Failed to render' },
} as const;

const Toolbar = styled.div(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 8,
  padding: '10px 15px',
  borderBlockEnd: `1px solid ${theme.appBorderColor}`,
}));

const Summary = styled.p({ margin: 0, marginInlineEnd: 'auto' });

const Failure = styled.p(({ theme }) => ({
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
  h2: { margin: 0, fontSize: 'inherit' },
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

function describe({ status, diffPixels, reason }: VariantState) {
  if (reason) return reason;
  if (status === 'changed') {
    return `${diffPixels} ${diffPixels === 1 ? 'pixel differs' : 'pixels differ'}`;
  }
  return undefined;
}

function summarize({ running, results }: StoryState) {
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
  actualSize: boolean;
  disabled: boolean;
  onAccept: () => void;
}

function Variant({ result, actualSize, disabled, onAccept }: VariantProps) {
  const { variant, status, images } = result;
  const detail = describe(result);
  const shown = [
    { label: 'Baseline', src: images.baseline },
    // An image that matches adds nothing next to its baseline.
    { label: 'Current', src: status === 'same' ? undefined : images.current },
    { label: 'Difference', src: images.diff },
  ];
  return (
    <Section aria-label={variant}>
      <Heading>
        <h2>{variant}</h2>
        <Badge status={STATUS[status].badge}>{STATUS[status].label}</Badge>
        {detail && <span>{detail}</span>}
        {(status === 'changed' || status === 'new') && (
          <Button
            size="small"
            ariaLabel={`Accept ${variant}`}
            disabled={disabled}
            onClick={onAccept}
          >
            Accept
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

function VisualPanel() {
  const { storyId } = useStorybookState();
  const [state, setState] = useState<StoryState>();
  const [actualSize, setActualSize] = useState(false);
  const emit = useChannel({ [STATE]: (next: StoryState) => setState(next) });

  useEffect(() => {
    if (storyId) emit(REQUEST_STATE, { storyId });
  }, [emit, storyId]);

  // The server answers for one story at a time, and an answer can arrive after the user moved on.
  const current = state?.storyId === storyId ? state : undefined;
  if (!current) return <EmptyTabContent title="Loading…" />;
  if (!current.covered && !current.error) {
    return (
      <EmptyTabContent
        title="This story is not checked"
        description="The visual regression config does not include it."
      />
    );
  }

  const open = current.results.filter(({ status }) => status === 'changed' || status === 'new');
  return (
    <>
      <Toolbar>
        <Summary role="status">{summarize(current)}</Summary>
        {current.results.length > 0 && (
          <ToggleButton
            ariaLabel={false}
            pressed={actualSize}
            onClick={() => setActualSize((value) => !value)}
          >
            Actual size
          </ToggleButton>
        )}
        {open.length > 1 && (
          <Button
            ariaLabel={false}
            disabled={current.running}
            onClick={() => emit(ACCEPT, { storyId })}
          >
            Accept all
          </Button>
        )}
        <Button
          ariaLabel={false}
          variant="solid"
          disabled={current.running}
          onClick={() => emit(RUN, { storyId })}
        >
          Run
        </Button>
      </Toolbar>
      {current.error && <Failure role="alert">{current.error}</Failure>}
      {current.results.map((result) => (
        <Variant
          key={result.variant}
          result={result}
          actualSize={actualSize}
          disabled={current.running}
          onAccept={() => emit(ACCEPT, { storyId, variant: result.variant })}
        />
      ))}
    </>
  );
}

addons.register(ADDON_ID, () => {
  addons.add(PANEL_ID, {
    type: types.PANEL,
    title: 'Visual',
    render: ({ active }) => (
      <AddonPanel active={active ?? false}>{active ? <VisualPanel /> : <></>}</AddonPanel>
    ),
  });
});
