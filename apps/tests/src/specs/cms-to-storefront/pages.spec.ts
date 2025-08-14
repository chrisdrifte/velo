import { publishPageAndWaitLive } from '../../dsl/publishPage';
import { routeForTest } from '../../fixtures/routeForTest';
import { setupBasePath } from '../../helpers/setupBasePath';
import { storefront } from '../../clients/storefront';

describe('cms to storefront', () => {
  setupBasePath('/');

  it('publishes a page in cms → views the page in storefront', async () => {
    const language = 'en-GB';
    const path = routeForTest(
      expect.getState?.().currentTestName ?? 'publish-visible'
    );

    await publishPageAndWaitLive({ language, path });

    const pageRes = await storefront.fetchPage(path);
    expect(
      pageRes.status,
      `GET ${path} should return 200 from storefront`
    ).toBe(200);

    // Optional:
    // expect(String(pageRes.data)).toContain("Hello, world");
  }, 60_000);
});
