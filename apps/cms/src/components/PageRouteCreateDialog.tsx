import {
  AdminToast,
  CancelButton,
  ControlledSelectLanguage,
  ControlledTextField,
  SaveButton,
} from '@velo/internal-ui';
import { Callout, Dialog, Flex, Portal, Text } from '@radix-ui/themes';
import { FormProvider, useForm } from 'react-hook-form';
import { useRef, useState } from 'react';

import { ControlledSelectPage } from './ControlledSelectPage';
import { CreateButton } from './CreateButton';
import { ExclamationTriangleIcon } from '@radix-ui/react-icons';
import { useCreatePageRouteMutation } from '../api/handlers/createPageRoute/useCreatePageRouteMutation';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const pageRouteCreateFormSchema = z.object({
  language: z.string().min(2, 'Required').max(2, 'Invalid language'),
  path: z.string().min(1, 'Required'),
  pageId: z.uuidv4(),
});

type PageRouteCreateFormData = z.infer<typeof pageRouteCreateFormSchema>;

export function PageRouteCreateDialog() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<PageRouteCreateFormData>({
    resolver: zodResolver(pageRouteCreateFormSchema),
    defaultValues: { language: '**', path: '', pageId: '' },
    mode: 'onSubmit',
  });

  const createPageRoute = useCreatePageRouteMutation();

  const submit = async (data: PageRouteCreateFormData) => {
    try {
      await createPageRoute.mutateAsync(data);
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
          <CreateButton label="Create Page Route" />
        </Dialog.Trigger>

        <Dialog.Content ref={contentRef} className="max-w-100">
          <Dialog.Title className="pb-4">Create Page Route</Dialog.Title>

          <FormProvider {...form}>
            <form
              onSubmit={form.handleSubmit(submit)}
              className="flex flex-col gap-4"
            >
              <ControlledSelectLanguage
                control={form.control}
                error={form.formState.errors.language?.message}
              />

              <ControlledTextField
                label="Path"
                name="path"
                control={form.control}
                error={form.formState.errors.path?.message}
              />

              <ControlledSelectPage
                control={form.control}
                error={form.formState.errors.pageId?.message}
              />

              {!!createPageRoute.error && (
                <Callout.Root color="red" className="my-4">
                  <Callout.Icon>
                    <ExclamationTriangleIcon />
                  </Callout.Icon>

                  <Callout.Text>
                    <Text className="font-bold block">
                      Could not create page route
                    </Text>
                    <Text>{createPageRoute.error.message}</Text>
                  </Callout.Text>
                </Callout.Root>
              )}

              <Flex gap="3" mt="4" justify="end">
                <CancelButton
                  onClick={(e) => {
                    e.preventDefault();
                    form.reset();
                    createPageRoute.reset();
                    setIsDialogOpen(false);
                  }}
                />
                <SaveButton />
              </Flex>
            </form>
          </FormProvider>
        </Dialog.Content>
      </Dialog.Root>

      {createPageRoute.isSuccess && (
        <Portal container={document.body}>
          <AdminToast
            variant="success"
            title="Page route created successfully"
            isOpen
            onIsOpenChange={(isOpen) => !isOpen && createPageRoute.reset()}
          />
        </Portal>
      )}
    </>
  );
}
