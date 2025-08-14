import { VeloHeader } from './VeloWrapper';
import { render } from '@testing-library/react';

describe('VeloHeader', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<VeloHeader />);
    expect(baseElement).toBeTruthy();
  });
});
