import { Content } from './Content';
import { render } from '@testing-library/react';

describe('Content', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<Content />);
    expect(baseElement).toBeTruthy();
  });
});
