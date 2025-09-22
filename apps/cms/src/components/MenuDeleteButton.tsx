import { AlertDialog, Button, Flex } from '@radix-ui/themes';
import { TrashIcon } from '@radix-ui/react-icons';
import { useDeleteMenuMutation } from '../api/handlers/deleteMenu/useDeleteMenuMutation';
import { useAdminToast } from '@velo/internal-ui';
import { useState } from 'react';

interface MenuDeleteButtonProps {
  menuId: string;
  menuName: string;
}

export function MenuDeleteButton({ menuId, menuName }: MenuDeleteButtonProps) {
  const { addToast } = useAdminToast();
  const [isOpen, setIsOpen] = useState(false);
  const deleteMenu = useDeleteMenuMutation();

  const handleDelete = async () => {
    try {
      await deleteMenu.mutateAsync(menuId);
      addToast({
        variant: 'success',
        title: 'Menu deleted successfully',
      });
      setIsOpen(false);
    } catch (err) {
      console.error(err);
      addToast({
        variant: 'error',
        title: 'Failed to delete menu',
      });
    }
  };

  return (
    <AlertDialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialog.Trigger>
        <Button variant="soft" color="red" size="1">
          <TrashIcon />
          Delete
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Content maxWidth="450px">
        <AlertDialog.Title>Delete Menu</AlertDialog.Title>
        <AlertDialog.Description size="2">
          Are you sure you want to delete "{menuName}"? This action cannot be undone.
        </AlertDialog.Description>

        <Flex gap="3" mt="4" justify="end">
          <AlertDialog.Cancel>
            <Button variant="soft" color="gray">
              Cancel
            </Button>
          </AlertDialog.Cancel>
          <AlertDialog.Action>
            <Button 
              variant="solid" 
              color="red" 
              onClick={handleDelete}
              disabled={deleteMenu.isPending}
            >
              {deleteMenu.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </AlertDialog.Action>
        </Flex>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}