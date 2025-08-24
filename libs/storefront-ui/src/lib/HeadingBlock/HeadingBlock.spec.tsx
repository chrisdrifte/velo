import { HeadingBlock } from './HeadingBlock';
import { render } from '@testing-library/react';

describe('HeadingBlock', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<HeadingBlock />);
    expect(baseElement).toBeTruthy();
  });
});
