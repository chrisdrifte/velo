import { render } from '@testing-library/react';

import VeloDamPicker from './dam-picker';

describe('VeloDamPicker', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<VeloDamPicker />);
    expect(baseElement).toBeTruthy();
  });
});
