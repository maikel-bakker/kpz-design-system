import React, { useEffect, useId, useRef, useState } from 'react';
import { ActionList, Badge, Button } from 'storybook/internal/components';
import { useChannel, useStorybookApi } from 'storybook/manager-api';
import { styled } from 'storybook/theming/emotion';
import {
  ACCEPT,
  ACCEPT_ALL,
  OVERVIEW,
  PAGE_URL,
  PANEL_ID,
  PROGRESS,
  REQUEST_OVERVIEW,
  REQUEST_STATE,
  RUN_ALL,
  STATE,
} from './events.mjs';
import { describe, Failure, STATUS, Summary, Toolbar, Variant } from './results';
import type { OpenStory, Overview, Progress, StoryState } from './service.mjs';

const Page = styled.div(({ theme }) => ({
  height: '100%',
  overflow: 'auto',
  color: theme.color.defaultText,
  fontSize: theme.typography.size.s2,
  background: theme.background.content,
}));

const Title = styled.h1({
  margin: 0,
  padding: '20px 15px 5px',
  fontSize: 20,
  '&:focus': { outline: 'none' },
});

const List = styled.ul({ margin: 0, padding: 0, listStyle: 'none' });

const Item = styled.li(({ theme }) => ({
  borderBlockEnd: `1px solid ${theme.appBorderColor}`,
}));

const Row = styled.div({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 8,
  padding: '10px 15px',
  h2: { margin: 0, fontSize: 'inherit', fontWeight: 'bold', overflowWrap: 'anywhere' },
});

const Results = styled.ul({
  display: 'flex',
  flexWrap: 'wrap',
  gap: 12,
  margin: 0,
  marginInlineEnd: 'auto',
  padding: 0,
  listStyle: 'none',
});

/**
 * Puts the focus on `target` when `count` changes and the focused button left the page with what it
 * accepted. The page stays where it is, because this also happens after a mouse click.
 */
function useFocusAfterRemoval(target: React.RefObject<HTMLElement | null>, count?: number) {
  useEffect(() => {
    if (count !== undefined && document.activeElement === document.body) {
      target.current?.focus({ preventScroll: true });
    }
  }, [target, count]);
}

const Empty = styled.p({ margin: 0, padding: 15 });

/** The overview, kept up to date by the server. */
function useOverview() {
  const [overview, setOverview] = useState<Overview>();
  const emit = useChannel({
    [OVERVIEW]: (next: Overview) => setOverview(next),
    [PROGRESS]: (progress: Progress) => setOverview((last) => last && { ...last, progress }),
  });
  useEffect(() => emit(REQUEST_OVERVIEW), [emit]);
  return { overview, emit };
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

function summarizeAll({ total, checked, since, open }: Overview) {
  if (!checked || !since) return `Not checked yet: ${plural(total, 'image', 'images')}`;
  const attention = open.length
    ? `${plural(open.length, 'story needs', 'stories need')} attention`
    : 'Nothing to review';
  const coverage = `${checked} of ${total} images checked`;
  return `${attention}. ${coverage}, the oldest on ${new Date(since).toLocaleString()}`;
}

/** The images of one story, requested when they are shown. */
function StoryImages({ storyId, disabled }: { storyId: string; disabled: boolean }) {
  const [state, setState] = useState<StoryState>();
  const emit = useChannel({
    [STATE]: (next: StoryState) => {
      if (next.storyId === storyId) setState(next);
    },
  });
  useEffect(() => emit(REQUEST_STATE, { storyId }), [emit, storyId]);

  if (!state) return <Empty>Loading…</Empty>;
  return (
    <>
      {state.error && <Failure role="alert">{state.error}</Failure>}
      {state.results
        .filter(({ status }) => status !== 'same')
        .map((result) => (
          <Variant
            key={result.variant}
            result={result}
            heading="h3"
            actualSize={false}
            disabled={disabled || state.running}
            onAccept={() => emit(ACCEPT, { storyId, variant: result.variant })}
          />
        ))}
    </>
  );
}

function StoryItem({ story, disabled }: { story: OpenStory; disabled: boolean }) {
  const [shown, setShown] = useState(false);
  const imagesId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const api = useStorybookApi();
  const { id, label, removed, results } = story;
  useFocusAfterRemoval(toggle, shown ? results.length : undefined);
  const openStory = () => {
    api.selectStory(id);
    api.setSelectedPanel(PANEL_ID);
    api.togglePanel(true);
  };
  return (
    <Item>
      <Row>
        <h2>{label}</h2>
        <Results>
          {results.map((result) => (
            <li key={result.variant}>
              {result.variant}{' '}
              <Badge status={STATUS[result.status].badge}>{STATUS[result.status].label}</Badge>{' '}
              {result.status === 'changed' && describe(result)}
            </li>
          ))}
        </Results>
        {!removed && (
          <Button size="small" ariaLabel={`Open story ${label}`} onClick={openStory}>
            Open story
          </Button>
        )}
        <Button
          ref={toggle}
          size="small"
          ariaLabel={`${shown ? 'Hide' : 'Show'} images of ${label}`}
          aria-expanded={shown}
          aria-controls={shown ? imagesId : undefined}
          onClick={() => setShown((value) => !value)}
        >
          {shown ? 'Hide images' : 'Show images'}
        </Button>
      </Row>
      {shown && (
        <div id={imagesId}>
          <StoryImages storyId={id} disabled={disabled} />
        </div>
      )}
    </Item>
  );
}

/** Every story that needs attention, with a run of all stories. */
export function OverviewPage() {
  const { overview, emit } = useOverview();
  const title = useRef<HTMLHeadingElement>(null);
  useFocusAfterRemoval(title, overview?.open.length);

  if (!overview)
    return (
      <Page>
        <Empty>Loading…</Empty>
      </Page>
    );
  const { progress, error } = overview;
  // A run replaces the results and their images, so the last ones cannot be shown meanwhile.
  const open = progress ? [] : overview.open;
  const acceptable = open.some(({ results }) => results.some(({ status }) => status !== 'error'));
  return (
    <Page>
      <Title ref={title} tabIndex={-1}>
        Visual regression
      </Title>
      <Toolbar>
        <Summary role="status">
          {progress ? 'Checking every story in Docker…' : summarizeAll(overview)}
        </Summary>
        {progress && progress.total > 0 && (
          <>
            <progress aria-label="Images checked" value={progress.done} max={progress.total} />
            <span>
              {progress.done} of {progress.total}
            </span>
          </>
        )}
        {acceptable && (
          <Button ariaLabel={false} disabled={Boolean(progress)} onClick={() => emit(ACCEPT_ALL)}>
            Accept all
          </Button>
        )}
        <Button
          ariaLabel={false}
          variant="solid"
          disabled={Boolean(progress)}
          onClick={() => emit(RUN_ALL)}
        >
          Run all stories
        </Button>
      </Toolbar>
      {error && <Failure role="alert">{error}</Failure>}
      <List aria-label="Stories that need attention">
        {open.map((story) => (
          <StoryItem key={story.id} story={story} disabled={Boolean(progress)} />
        ))}
      </List>
    </Page>
  );
}

/** The entry in the sidebar that opens the overview. */
export function OverviewLink() {
  const { overview } = useOverview();
  const api = useStorybookApi();
  const { progress, open = [] } = overview ?? {};
  const status = progress
    ? `${progress.done} of ${progress.total}`
    : open.length > 0 && plural(open.length, 'story', 'stories');
  return (
    <ActionList>
      <ActionList.Item>
        <ActionList.Action
          ariaLabel={false}
          onClick={() => api.navigateUrl(PAGE_URL, { plain: false })}
        >
          <ActionList.Text>Visual regression</ActionList.Text>
          {status && <Badge status={progress ? 'neutral' : 'warning'}>{status}</Badge>}
        </ActionList.Action>
      </ActionList.Item>
    </ActionList>
  );
}
