import * as React from 'react';

import { Controller, ControllerProps } from 'react-hook-form';
import { Select, Text } from '@radix-ui/themes';

export type SelectOption<T extends string | number> = {
  label: React.ReactNode;
  value: T;
};

export type ControlledSelectProps<T extends string | number> = {
  label: string;
  name: string;
  control: NonNullable<ControllerProps<any>['control']>;
  options: Array<SelectOption<T>>;
  placeholder?: string;
  disabled?: boolean;
  error?: React.ReactNode;
};

export function ControlledSelect<T extends string | number>({
  label,
  name,
  control,
  options,
  placeholder = 'Select…',
  disabled = false,
  error,
}: ControlledSelectProps<T>) {
  return (
    <label>
      <Text as="div" size="2" mb="1" weight="bold">
        {label}
      </Text>

      <Controller
        name={name}
        control={control}
        render={({ field }) => {
          const toString = (v: T | undefined) =>
            v === undefined || v === null ? undefined : String(v);

          const fromString = (s: string): T => {
            const match = options.find((o) => String(o.value) === s);
            return (match ? match.value : (s as unknown as T)) as T;
          };

          return (
            <Select.Root
              value={toString(field.value)}
              onValueChange={(val) => field.onChange(fromString(val))}
              disabled={disabled}
            >
              <Select.Trigger
                onBlur={field.onBlur}
                ref={field.ref}
                name={field.name}
                placeholder={placeholder}
                aria-invalid={!!error || undefined}
              />
              <Select.Content>
                {options.map((opt) => (
                  <Select.Item
                    key={String(opt.value)}
                    value={String(opt.value)}
                  >
                    {opt.label}
                  </Select.Item>
                ))}
              </Select.Content>
            </Select.Root>
          );
        }}
      />

      {error && (
        <Text color="red" size="1">
          {error}
        </Text>
      )}
    </label>
  );
}
