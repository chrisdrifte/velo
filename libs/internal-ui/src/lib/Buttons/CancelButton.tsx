import { Button, ButtonProps } from '@radix-ui/themes';

export type CancelButtonProps = Omit<ButtonProps, 'variant' | 'color'>;

export function CancelButton(buttonProps: CancelButtonProps) {
  return (
    <Button variant="soft" color="gray" {...buttonProps}>
      Cancel
    </Button>
  );
}
