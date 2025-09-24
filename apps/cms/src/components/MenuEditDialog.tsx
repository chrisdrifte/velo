import {
  CancelButton,
  ControlledTextField,
  ControlledSelectLanguage,
  ErrorCallout,
  SaveButton,
  useAdminToast,
} from '@velo/internal-ui';
import { Dialog, Flex } from '@radix-ui/themes';
import { FormProvider, useForm } from 'react-hook-form';
import { useRef, useState, useEffect } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';

import { EditButton } from './EditButton';
import { useUpdateMenuMutation } from '../api/handlers/updateMenu/useUpdateMenuMutation';
import { getMenuQueryOptions } from '../api/handlers/getMenu/getMenuQueryOptions';
import { MenuItemEditor } from './MenuItemEditor';

interface MenuEditDialogProps {
  menuId: string;
}

export function MenuEditDialog({ menuId }: MenuEditDialogProps) {
  const { addToast } = useAdminToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const menuQuery = useSuspenseQuery(getMenuQueryOptions(menuId));
  const menu = menuQuery.data;

  const form = useForm({
    defaultValues: {
      name: menu.name,
      language: menu.language,
      data: menu.data || [],
    },
    mode: 'onSubmit' as const,
  });

  const updateMenu = useUpdateMenuMutation(menuId);

  // Reset form when menu data changes
  useEffect(() => {
    if (menu) {
      form.reset({
        name: menu.name,
        language: menu.language,
        data: menu.data || [],
      });
    }
  }, [menu, form]);

  const submit = async (data: any) => {
    try {
      await updateMenu.mutateAsync(data);
      addToast({ variant: 'success', title: 'Menu updated successfully' });
      setIsDialogOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const contentRef = useRef<HTMLDivElement | null>(null);

  return (
    <Dialog.Root open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <Dialog.Trigger>
        <EditButton>Edit</EditButton>
      </Dialog.Trigger>

      <Dialog.Content ref={contentRef} className="max-w-200">
        <Dialog.Title className="pb-4">Edit Menu: {menu.name}</Dialog.Title>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(submit)}>
            <ControlledTextField
              label="Name"
              name="name"
              control={form.control}
              error={form.formState.errors.name?.message}
            />

            <ControlledTextField
              label="Slug"
              name="slug"
              control={form.control}
              disabled
            />

            <ControlledSelectLanguage
              control={form.control}
              error={form.formState.errors.language?.message}
            />

            <MenuItemEditor
              name="data"
              control={form.control}
              error={form.formState.errors.data?.message}
            />

            {!!updateMenu.error && (
              <ErrorCallout title="Could not update menu">
                {updateMenu.error.message}
              </ErrorCallout>
            )}

            <Flex gap="3" mt="4" justify="end">
              <CancelButton
                onClick={(e) => {
                  e.preventDefault();
                  form.reset();
                  updateMenu.reset();
                  setIsDialogOpen(false);
                }}
              />
              <SaveButton loading={updateMenu.isPending} />
            </Flex>
          </form>
        </FormProvider>
      </Dialog.Content>
    </Dialog.Root>
  );
}