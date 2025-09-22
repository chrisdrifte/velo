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
import { useState, useEffect } from 'react';

import { CreateButton } from './CreateButton';
import { useCreateMenuMutation } from '../api/handlers/createMenu/useCreateMenuMutation';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const menuCreateFormSchema = z.object({
  name: z.string().min(1, 'Required'),
  slug: z.string().min(1, 'Required'),
  language: z.string().min(1, 'Required'),
});

// Helper function to convert string to kebab-case
function toKebabCase(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-'); // Replace multiple hyphens with single hyphen
}

type MenuCreateFormData = z.infer<typeof menuCreateFormSchema>;

export function MenuCreateDialog() {
  const { addToast } = useAdminToast();

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<MenuCreateFormData>({
    resolver: zodResolver(menuCreateFormSchema),
    defaultValues: { name: '', slug: '', language: 'en' },
    mode: 'onSubmit',
  });

  // Auto-generate slug from name
  const watchedName = form.watch('name');
  useEffect(() => {
    if (watchedName) {
      const generatedSlug = toKebabCase(watchedName);
      form.setValue('slug', generatedSlug);
    }
  }, [watchedName, form]);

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
                disabled
              />
              <ControlledSelectLanguage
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