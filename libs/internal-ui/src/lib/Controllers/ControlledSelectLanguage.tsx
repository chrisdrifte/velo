import * as React from 'react';

import { ControlledSelect } from './ControlledSelect';
import { ControllerProps } from 'react-hook-form';
import { languages } from '@velo/i18n';

export type ControlledSelectLanguageProps = {
  control: NonNullable<ControllerProps<any>['control']>;
  disabled?: boolean;
  error?: React.ReactNode;
};

export function ControlledSelectLanguage<T extends string | number>({
  control,
  disabled,
  error,
}: ControlledSelectLanguageProps) {
  return (
    <ControlledSelect
      label="Language"
      name="language"
      control={control}
      options={[
        { label: 'All', value: '**' },
        ...languages.map((language) => ({
          label: language.toUpperCase(),
          value: language,
        })),
      ]}
      placeholder="Choose language"
      disabled={disabled}
      error={error}
    />
  );
}
