import { Controller, ControllerProps } from 'react-hook-form';
import { Text, TextField } from '@radix-ui/themes';

export type ControlledTextFieldProps = {
  label: string;
  name: string;
  control: NonNullable<ControllerProps<any>['control']>;
  error?: React.ReactNode;
};

export function ControlledTextField({
  label,
  name,
  control,
  error,
}: ControlledTextFieldProps) {
  return (
    <label>
      <Text as="div" size="2" mb="1" weight="bold">
        {label}
      </Text>

      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <TextField.Root
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            name={field.name}
          />
        )}
      />

      {error && (
        <Text color="red" size="1">
          {error}
        </Text>
      )}
    </label>
  );
}
