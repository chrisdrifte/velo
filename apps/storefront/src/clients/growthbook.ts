import { GrowthBook } from '@growthbook/growthbook';

export const growthbook = new GrowthBook({
  apiHost: 'http://localhost:3100',
  clientKey: 'sdk-e9kGb0aZktjo74I',
  enableDevMode: true,
  trackingCallback: (experiment: { key: string }, result: { key: string }) => {
    // This is where you would send an event to your analytics provider
    console.log('Viewed Experiment', {
      experimentId: experiment.key,
      variationId: result.key,
    });
  },
});
