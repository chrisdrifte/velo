import { MenuEditDialog } from './MenuEditDialog';

interface MenuEditButtonProps {
  menuId: string;
}

export function MenuEditButton({ menuId }: MenuEditButtonProps) {
  return <MenuEditDialog menuId={menuId} />;
}