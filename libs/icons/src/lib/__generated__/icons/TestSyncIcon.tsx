import { createIcon } from '../../createIcon';

const TestSyncIcon = createIcon(<circle cx={12} cy={12} r={10} />, {
  viewBox: '0 0 24 24',
  filled: false,
});

TestSyncIcon.displayName = 'TestSyncIcon';

export default TestSyncIcon;
