import { render } from '@testing-library/react';

import { HeadingBlock } from './HeadingBlock';

describe('HeadingBlock', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<HeadingBlock />);
    expect(baseElement).toBeTruthy();
  });
});
