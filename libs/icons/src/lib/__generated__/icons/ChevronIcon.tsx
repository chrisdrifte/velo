import React from 'react';
import { createIcon } from '../../createIcon';

const ChevronIcon = createIcon(
  <>
    <path d="m9 18 6-6-6-6" />
  </>,
  {
    viewBox: '0 0 24 24',
    filled: false,
  }
);

ChevronIcon.displayName = 'ChevronIcon';

export default ChevronIcon;
