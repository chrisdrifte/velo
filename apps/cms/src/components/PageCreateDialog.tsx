import {
  AdminToast,
  CancelButton,
  ControlledTextField,
  SaveButton,
} from '@velo/internal-ui';
import { Callout, Dialog, Flex, Portal, Text } from '@radix-ui/themes';
import { FormProvider, useForm } from 'react-hook-form';
import { useRef, useState } from 'react';

import { ExclamationTriangleIcon } from '@radix-ui/react-icons';
import { PageCreateButton } from './PageCreateButton';
import { useCreatePageMutation } from '../api/handlers/createPage/useCreatePageMutation';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const pageCreateFormSchema = z.object({
  name: z.string().min(1, 'Required'),
});

type PageCreateFormData = z.infer<typeof pageCreateFormSchema>;

export function PageCreateForm() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<PageCreateFormData>({
    resolver: zodResolver(pageCreateFormSchema),
    defaultValues: { name: '' },
    mode: 'onSubmit',
  });

  const createPage = useCreatePageMutation();

  const submit = async (data: PageCreateFormData) => {
    try {
      await createPage.mutateAsync({ name: data.name });
      form.reset();
      setIsDialogOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const contentRef = useRef<HTMLDivElement | null>(null);

  return (
    <>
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
                <Callout.Root color="red" className="my-4">
                  <Callout.Icon>
                    <ExclamationTriangleIcon />
                  </Callout.Icon>

                  <Callout.Text>
                    <Text className="font-bold block">
                      Could not create page
                    </Text>
                    <Text>{createPage.error.message}</Text>
                  </Callout.Text>
                </Callout.Root>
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

      {createPage.isSuccess && (
        <Portal container={document.body}>
          <AdminToast
            variant="success"
            title="Page created successfully"
            isOpen
            onIsOpenChange={(isOpen) => !isOpen && createPage.reset()}
          />
        </Portal>
      )}
    </>
  );
}
