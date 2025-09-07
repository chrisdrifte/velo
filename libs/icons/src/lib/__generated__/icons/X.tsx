import { createIcon } from '../../createIcon';

const X = createIcon(
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
    <path
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth={2}
      d="m7 7 10 10M7 17 17 7"
    />
  </svg>,
  {
    viewBox: '0 0 24 24',
    filled: false,
  }
);

X.displayName = 'X';

export default X;
