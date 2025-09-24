import { Button, Dialog, Flex } from '@radix-ui/themes';
import { TrashIcon } from '@radix-ui/react-icons';
import { useState } from 'react';
import { useDeleteMenuMutation } from '../api/handlers/deleteMenu/useDeleteMenuMutation';

interface MenuDeleteButtonProps {
  menuId: string;
  menuName: string;
}

export function MenuDeleteButton({ menuId, menuName }: MenuDeleteButtonProps) {
  const [open, setOpen] = useState(false);
  const deleteMenuMutation = useDeleteMenuMutation();

  const handleDelete = async () => {
    try {
      await deleteMenuMutation.mutateAsync(menuId);
      setOpen(false);
    } catch (error) {
      console.error('Failed to delete menu:', error);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger>
        <Button variant="outline" size="1" color="red">
          <TrashIcon />
          Delete
        </Button>
      </Dialog.Trigger>

      <Dialog.Content maxWidth="450px">
        <Dialog.Title>Delete Menu</Dialog.Title>
        <Dialog.Description size="2" mb="4">
          Are you sure you want to delete "{menuName}"? This action cannot be undone.
        </Dialog.Description>

        <Flex gap="3" mt="4" justify="end">
          <Dialog.Close>
            <Button variant="soft" color="gray">
              Cancel
            </Button>
          </Dialog.Close>
          <Button 
            color="red" 
            onClick={handleDelete}
            disabled={deleteMenuMutation.isPending}
          >
            {deleteMenuMutation.isPending ? 'Deleting...' : 'Delete Menu'}
          </Button>
        </Flex>
      </Dialog.Content>
    </Dialog.Root>
  );
}