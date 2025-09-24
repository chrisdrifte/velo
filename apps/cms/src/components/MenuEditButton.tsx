import { Button } from '@radix-ui/themes';
import { EditButton } from './EditButton';

interface MenuEditButtonProps {
  menuId: string;
}

export function MenuEditButton({ menuId }: MenuEditButtonProps) {
  return (
    <Button size="1" variant="soft">
      <EditButton />
      Edit
    </Button>
  );
}