import {
  CancelButton,
  ControlledTextField,
  ErrorCallout,
  SaveButton,
  useAdminToast,
} from '@velo/internal-ui';
import { Dialog, Flex } from '@radix-ui/themes';
import { FormProvider, useForm } from 'react-hook-form';
import { useState } from 'react';

import { CreateButton } from './CreateButton';
import { useCreateMenuMutation } from '../api/handlers/createMenu/useCreateMenuMutation';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const menuCreateFormSchema = z.object({
  name: z.string().min(1, 'Required'),
  slug: z.string().min(1, 'Required'),
  description: z.string().optional(),
});

type MenuCreateFormData = z.infer<typeof menuCreateFormSchema>;

export function MenuCreateDialog() {
  const { addToast } = useAdminToast();

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<MenuCreateFormData>({
    resolver: zodResolver(menuCreateFormSchema),
    defaultValues: { name: '', slug: '', description: '' },
    mode: 'onSubmit',
  });

  const createMenu = useCreateMenuMutation();

  const submit = async (data: MenuCreateFormData) => {
    try {
      await createMenu.mutateAsync({
        ...data,
        data: [], // Start with empty menu items
      });
      addToast({
        variant: 'success',
        title: 'Menu created successfully',
      });
      form.reset();
      setIsDialogOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Dialog.Root open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <Dialog.Trigger>
        <CreateButton />
      </Dialog.Trigger>

      <Dialog.Content maxWidth="450px">
        <Dialog.Title>Create Menu</Dialog.Title>
        <Dialog.Description size="2" mb="4">
          Create a new navigation menu.
        </Dialog.Description>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(submit)}>
            <Flex direction="column" gap="3">
              <ControlledTextField
                name="name"
                label="Name"
                control={form.control}
              />
              <ControlledTextField
                name="slug"
                label="Slug"
                control={form.control}
              />
              <ControlledTextField
                name="description"
                label="Description (optional)"
                control={form.control}
              />

              {createMenu.error && (
                <ErrorCallout title="Failed to create menu">
                  {createMenu.error.message}
                </ErrorCallout>
              )}

              <Flex gap="3" mt="4" justify="end">
                <Dialog.Close>
                  <CancelButton />
                </Dialog.Close>
                <SaveButton
                  loading={createMenu.isPending}
                  disabled={createMenu.isPending}
                />
              </Flex>
            </Flex>
          </form>
        </FormProvider>
      </Dialog.Content>
    </Dialog.Root>
  );
}