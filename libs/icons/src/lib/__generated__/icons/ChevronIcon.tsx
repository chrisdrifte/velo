import { createIcon } from '../../createIcon';

const ChevronIcon = createIcon(
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={24}
    height={24}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth={2}
    className="feather feather-chevron-right"
  >
    <path d="m9 18 6-6-6-6" />
  </svg>,
  {
    viewBox: '0 0 24 24',
    filled: false,
  }
);

ChevronIcon.displayName = 'ChevronIcon';

export default ChevronIcon;
