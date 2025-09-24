import { Button } from '@radix-ui/themes';
import { CreateButton } from './CreateButton';

export function MenuCreateDialog() {
  return (
    <Button size="2" variant="solid">
      <CreateButton />
      Create Menu
    </Button>
  );
}