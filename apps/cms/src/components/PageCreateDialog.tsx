import {
  CancelButton,
  ControlledTextField,
  ErrorCallout,
  SaveButton,
  useAdminToast,
} from '@velo/internal-ui';
import { Dialog, Flex } from '@radix-ui/themes';
import { FormProvider, useForm } from 'react-hook-form';
import { useRef, useState } from 'react';

import { PageCreateButton } from './PageCreateButton';
import { useCreatePageMutation } from '../api/handlers/createPage/useCreatePageMutation';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const pageCreateFormSchema = z.object({
  name: z.string().min(1, 'Required'),
});

type PageCreateFormData = z.infer<typeof pageCreateFormSchema>;

export function PageCreateDialog() {
  const { addToast } = useAdminToast();

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<PageCreateFormData>({
    resolver: zodResolver(pageCreateFormSchema),
    defaultValues: { name: '' },
    mode: 'onSubmit',
  });

  const createPage = useCreatePageMutation();

  const submit = async (data: PageCreateFormData) => {
    try {
      await createPage.mutateAsync(data);
      addToast({ variant: 'success', title: 'Page created successfully' });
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
        <PageCreateButton />
      </Dialog.Trigger>

      <Dialog.Content ref={contentRef} className="max-w-100">
        <Dialog.Title className="pb-4">Create Page</Dialog.Title>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(submit)}>
            <ControlledTextField
              label="Name"
              name="name"
              control={form.control}
              error={form.formState.errors.name?.message}
            />

            {!!createPage.error && (
              <ErrorCallout title="Could not create page">
                {createPage.error.message}
              </ErrorCallout>
            )}

            <Flex gap="3" mt="4" justify="end">
              <CancelButton
                onClick={(e) => {
                  e.preventDefault();
                  form.reset();
                  createPage.reset();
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
