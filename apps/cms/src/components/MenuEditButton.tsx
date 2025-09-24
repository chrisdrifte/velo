import { Button } from '@radix-ui/themes';
import { Pencil1Icon } from '@radix-ui/react-icons';
import { Link } from '@tanstack/react-router';

interface MenuEditButtonProps {
  menuId: string;
}

export function MenuEditButton({ menuId }: MenuEditButtonProps) {
  return (
    <Link to="/menus/$id" params={{ id: menuId }}>
      <Button variant="outline" size="1">
        <Pencil1Icon />
        Edit
      </Button>
    </Link>
  );
}