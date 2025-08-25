# Tracking

Privacy-first tracking of all users is provided by plausible, which does not
require user consent. However, other tracking systems can be easily be
integrated.

Tracking events are decoupled from tracking services. The UI emits events, and
tracking services subscribe to them.

```tsx
// define tracking events in @velo/tracker
export type EventMap = {
  // eventName: eventData
  buttonClick: { id: string };
};

// components emit tracking events
function Component() {
  const tracker = useTracker({ consent: true });

  return (
    <Button onClick={() => tracker.emit('buttonClick', { id: 'example' })}>
      Click me
    </Button>
  );
}

// tracking services listen to events and pass them on
tracker.track('buttonClick', (eventData) => {
  plausible('customButtonClick', { props: { id: eventData.id } });
});
```

Sometimes, tracking services need extra data that doesn't really fit into the
main purpose of the component that emits the event. Rather than drill data
just for analytics, it can be provided as contextual data.

```tsx
// a provider is needed to hold the contextual data
function App() {
  return (
    <TrackingProvider>
      <PageComponent />
      <SomeOtherComponent />
    </TrackingProvider>
  );
}

// provide contextual data wherever makes sense
// but do so sparingly - it is a global object, so avoid conflicts
function PageComponent() {
  const tracker = useTracker({ consent: true });

  useEffect(() => {
    tracker.addContext('page', { url: window.location.href });
  }, [tracker]);
}

function SomeOtherComponent() {
  const tracker = useTracker({ consent: true });

  return (
    <Button onClick={() => tracker.emit('buttonClick', { id: 'example' })}>
      Click me
    </Button>
  );
}

// contextual data is available to all events
tracker.track('buttonClick', (eventData, contextualData) => {
  plausible('customButtonClick', {
    props: {
      id: eventData.id,
      url: contextualData.page.url as string,
    },
  });
});
```