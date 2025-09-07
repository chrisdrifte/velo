import { createIcon } from '../../createIcon';

const AlertIcon = createIcon(
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
    <path d="m12.866 3 9.526 16.5a1 1 0 0 1-.866 1.5H2.474a1 1 0 0 1-.866-1.5L11.134 3a1 1 0 0 1 1.732 0M11 16v2h2v-2zm0-7v5h2V9z" />
  </svg>,
  {
    viewBox: '0 0 24 24',
    filled: false,
  }
);

AlertIcon.displayName = 'AlertIcon';

export default AlertIcon;
