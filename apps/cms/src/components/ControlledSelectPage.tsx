import * as React from 'react';

import { ControlledSelect } from '@velo/internal-ui';
import { ControllerProps } from 'react-hook-form';
import { pagesQueryOptions } from '../api/handlers/pages/pagesQueryOptions';
import { useSuspenseQuery } from '@tanstack/react-query';

export type ControlledSelectPageProps = {
  control: NonNullable<ControllerProps<any>['control']>;
  disabled?: boolean;
  error?: React.ReactNode;
};

export function ControlledSelectPage<T extends string | number>({
  control,
  disabled,
  error,
}: ControlledSelectPageProps) {
  const pagesQuery = useSuspenseQuery(pagesQueryOptions);
  const pages = pagesQuery.data;

  return (
    <ControlledSelect
      label="Page"
      name="pageId"
      control={control}
      options={pages.map((page) => ({ value: page.id, label: page.name }))}
      placeholder="Choose page"
      disabled={disabled}
      error={error}
    />
  );
}
