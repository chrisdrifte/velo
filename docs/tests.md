# Tests

Velo has a test-driven philosophy, in which tests are delivered alongside features.

Testing happens at three main levels:

| Strategy                | Description                                                  | On push | On merge to main | On release | On schedule |
| ----------------------- | ------------------------------------------------------------ | ------- | ---------------- | ---------- | ----------- |
| Lint tests              | Ensures best practices are followed in code                  | ✅      | ✅               | ✅         | -           |
| Typecheck tests         | Ensures no typescript errors exist                           | ✅      | ✅               | ✅         | -           |
| Unit tests              | Ensures business logic is correct                            | ✅      | ✅               | ✅         | -           |
| Interaction tests       | Ensures component behaviour is correct                       | ✅      | ✅               | ✅         | -           |
| Smoke tests             | Ensures critical user journeys can be completed successfully | -       | ✅               | ✅         | -           |
| Full e2e tests          | Ensures all user journeys can be completed successfully      | -       | -                | ✅         | -           |
| Visual regression tests | Not yet implemented                                          | -       | -                | -          | 24h         |

## Running lint, typecheck, unit, and interaction tests

```sh
npm test
```

## Running e2e tests

```sh
# Run all tests
npm run e2e

# Run smoke tests
npm run e2e:smoke
```

After running a e2e tests, you may wish to reset the database with `npm run db-reset`.

## Writing e2e tests

An e2e test might look something like this:

```ts
cmsTest(
  '@smoke @cms ‣ create page → preview → see content (text-only)',
  async ({ api, homeScreen, pagePreviewScreen }) => {
    // generate sample data for use in the test
    // should be unique per test run, even if tests run in parallel
    const cmsPage = cmsPageBuilder();

    // use api endpoint to create an initial state
    await api.createPage(cmsPage.name, cmsPage.content);

    // navigate from a known page to the feature that must be tested
    await homeScreen.open();
    await homeScreen.clickPreviewButtonFor(cmsPage.name);

    // assert that a desired state has been reached
    await pagePreviewScreen.expectContentVisible(cmsPage.content);
  },
);
```

Each e2e test should:

1. Have no dependencies on implementation. HTML structure, page urls, and any other information that is incidental to the feature being tested _must not_ be included in tests

2. Not rely on a particular pre-existing state.

## Debugging e2e tests

```sh
# Start the dev environment
npm run dev

# In a different terminal, run the tests
nx e2e tests -- --grep "<test name>" --debug
```
