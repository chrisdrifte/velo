import { createIcon } from '../../createIcon';

const CheckIcon = createIcon(
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
    <path
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="m5 12 5 5L20 7"
    />
  </svg>,
  {
    viewBox: '0 0 24 24',
    filled: false,
  }
);

CheckIcon.displayName = 'CheckIcon';

export default CheckIcon;
