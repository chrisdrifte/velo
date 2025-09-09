import '@radix-ui/themes/styles.css';

import { Decorator } from '@storybook/react-vite';
import React from 'react';
import { Theme } from '@radix-ui/themes';

export const withRadix: Decorator = (Story) => {
  return (
    <Theme accentColor="blue" grayColor="sand" radius="large" scaling="95%">
      <Story />
    </Theme>
  );
};
