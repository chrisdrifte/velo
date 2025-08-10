import waitOn from 'wait-on';

export default async function () {
  console.log('⏳ Waiting for CMS API server...');

  await waitOn({
    resources: ['http://dev.shopvelo.io:3000/'],
    timeout: 10000, // 10s
    interval: 200, // check every 200ms
  });

  console.log('✅ CMS API server is ready!');
}
