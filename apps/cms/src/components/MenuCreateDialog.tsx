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
import { useRef, useState } from 'react';

import { CreateButton } from './CreateButton';
import { useCreateMenuMutation } from '../api/handlers/createMenu/useCreateMenuMutation';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const menuCreateFormSchema = z.object({
  name: z.string().min(1, 'Required'),
  slug: z.string().min(1, 'Required').regex(/^[a-z0-9-]+$/, 'Only lowercase letters, numbers, and hyphens allowed'),
  language: z.string().min(1, 'Required'),
});

type MenuCreateFormData = z.infer<typeof menuCreateFormSchema>;

export function MenuCreateDialog() {
  const { addToast } = useAdminToast();

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<MenuCreateFormData>({
    resolver: zodResolver(menuCreateFormSchema),
    defaultValues: { name: '', slug: '', language: '' },
    mode: 'onSubmit',
  });

  const createMenu = useCreateMenuMutation();

  const submit = async (data: MenuCreateFormData) => {
    try {
      await createMenu.mutateAsync({
        ...data,
        data: [], // Start with empty menu items
      });
      addToast({ variant: 'success', title: 'Menu created successfully' });
      form.reset();
      setIsDialogOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const contentRef = useRef<HTMLDivElement | null>(null);

  return (
    <Dialog.Root open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <Dialog.Trigger>
        <CreateButton>Create Menu</CreateButton>
      </Dialog.Trigger>

      <Dialog.Content ref={contentRef} className="max-w-100">
        <Dialog.Title className="pb-4">Create Menu</Dialog.Title>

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
              error={form.formState.errors.slug?.message}
            />

            <ControlledSelectLanguage
              control={form.control}
              error={form.formState.errors.language?.message}
            />

            {!!createMenu.error && (
              <ErrorCallout title="Could not create menu">
                {createMenu.error.message}
              </ErrorCallout>
            )}

            <Flex gap="3" mt="4" justify="end">
              <CancelButton
                onClick={(e) => {
                  e.preventDefault();
                  form.reset();
                  createMenu.reset();
                  setIsDialogOpen(false);
                }}
              />
              <SaveButton />
            </Flex>
          </form>
        </FormProvider>
      </Dialog.Content>
    </Dialog.Root>
  );
}