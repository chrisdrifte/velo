import { Content, Footer, Header } from '@velo/storefront-ui';
import { Data, Puck } from '@measured/puck';
import { useEffect, useState } from 'react';

import { PagePreviewButton } from '../../components/PagePreviewButton';
import { PagePublishButton } from '../../components/PagePublishButton';
import { Text } from '@radix-ui/themes';
import { createFileRoute } from '@tanstack/react-router';
import { healthcheck } from '../../api/handlers/healthcheck/healthcheck';
import { isProbablyDeepEqual } from '../../helpers/isProbablyDeepEqual';
import { pageQueryOptions } from '../../api/handlers/page/pageQueryOptions';
import { puckConfig } from '@velo/puck-config';
import { useSavePageDataMutation } from '../../api/handlers/savePageData/useSavePageDataMutation';
import { useSuspenseQuery } from '@tanstack/react-query';

export const Route = createFileRoute('/page-edit/$pageId')({
  loader: async ({ context, params }) => {
    await context.queryClient.ensureQueryData(
      pageQueryOptions({ pageId: params.pageId }),
    );
    return null;
  },
  component: PageEdit,
});

const SAVE_INTERVAL = 3_000;
const SAVING_INTERVAL = 1_000;
const HEALTHCHECK_INTERVAL_HEALTHY = 60_000;
const HEALTHCHECK_INTERVAL_UNHEALTHY = 15_000;

function PageEdit() {
  const { pageId } = Route.useParams();
  const { data: page } = useSuspenseQuery(pageQueryOptions({ pageId }));

  // monitor health
  const [healthy, setHealthy] = useState(true);

  const handleHealthcheck = async () => {
    try {
      const healthy = await healthcheck();
      setHealthy(healthy);
      return;
    } catch (err) {
      setHealthy(false);
      return;
    }
  };

  useEffect(() => {
    const intervalId = setInterval(
      () => {
        handleHealthcheck();
      },
      healthy ? HEALTHCHECK_INTERVAL_HEALTHY : HEALTHCHECK_INTERVAL_UNHEALTHY,
    );

    return () => {
      clearInterval(intervalId);
    };
  }, [healthy]);

  // save data

  const savePageData = useSavePageDataMutation(pageId);

  // store the latest unsaved state
  const [unsavedData, setUnsavedData] = useState<Data | undefined>();

  // track the current save step
  const [saveState, setSaveState] = useState<
    'saved' | 'unsaved' | 'saving' | 'error'
  >('saved');

  const getSaveMessage = () => {
    if (!healthy) {
      return 'Offline';
    }

    switch (saveState) {
      case 'saved':
        return 'Saved';
      case 'unsaved':
        return 'Unsaved';
      case 'saving':
        return 'Saving...';
      case 'error':
        return 'Could not save! Trying again...';
    }
  };

  const handleSavePageData = async (data: Data) => {
    setSaveState('saving');
    try {
      await savePageData.mutateAsync({ data });
    } catch (err) {
      setSaveState('error');
      return;
    }

    if (unsavedData && isProbablyDeepEqual(data, unsavedData)) {
      setUnsavedData(undefined);
    }

    // give the user time to see the previous "saving" state
    setTimeout(() => setSaveState('saved'), SAVING_INTERVAL);
  };

  // save after a short period, to improve performance
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (!unsavedData) {
        return;
      }

      switch (saveState) {
        // not saving yet, so let's do it
        default:
          return handleSavePageData(unsavedData);

        // 5 seconds passed since we triggered a save, but with no error
        case 'saving':
          return handleHealthcheck();
      }
    }, SAVE_INTERVAL);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [saveState, unsavedData]);

  // fix issue where puck editor does not appear until resize event is called
  useEffect(() => {
    window.dispatchEvent(new Event('resize'));
  }, []);

  return (
    <Puck
      config={{
        ...puckConfig,
        root: {
          ...puckConfig.root,
          render: ({ children }: { children: React.ReactNode }) => (
            <main>
              <Header />
              <Content>{children}</Content>
              <Footer />
            </main>
          ),
        },
      }}
      overrides={{
        headerActions: () => {
          return (
            <>
              <Text size="2" color="gray">
                {getSaveMessage()}
              </Text>

              <PagePreviewButton
                pageId={pageId}
                isSaving={saveState !== 'saved'}
              />

              <PagePublishButton />
            </>
          );
        },
      }}
      data={page.data}
      onChange={(data) => {
        setSaveState('unsaved');
        setUnsavedData(data);
      }}
    />
  );
}
