import { createIcon } from '../../createIcon';

const TestSyncIconIcon = createIcon(<circle cx={12} cy={12} r={10} />, {
  viewBox: '0 0 24 24',
  filled: false,
});

TestSyncIconIcon.displayName = 'TestSyncIconIcon';

export default TestSyncIconIcon;
