import React, { useEffect, useState } from 'react';
import { Button, EmptyTabContent, ToggleButton } from 'storybook/internal/components';
import { useChannel, useStorybookApi, useStorybookState } from 'storybook/manager-api';
import { ACCEPT, OVERVIEW, PAGE_URL, REQUEST_STATE, RUN, STATE } from './events.mjs';
import { Failure, Summary, summarize, Toolbar, Variant } from './results';
import type { StoryState } from './service.mjs';

/** The Visual tab: the open story in every variant. */
export function VisualPanel() {
  const { storyId } = useStorybookState();
  const api = useStorybookApi();
  const [state, setState] = useState<StoryState>();
  const [actualSize, setActualSize] = useState(false);
  const emit = useChannel(
    {
      [STATE]: (next: StoryState) => setState(next),
      // A run of every story, or accepting all of them, also changes this story.
      [OVERVIEW]: () => emit(REQUEST_STATE, { storyId }),
    },
    [storyId],
  );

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
        <Button ariaLabel={false} onClick={() => api.navigateUrl(PAGE_URL, { plain: false })}>
          All stories
        </Button>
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
