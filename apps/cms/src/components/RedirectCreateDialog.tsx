import {
  AdminToast,
  CancelButton,
  ControlledSelect,
  ControlledSelectLanguage,
  ControlledTextField,
  SaveButton,
} from '@velo/internal-ui';
import { Callout, Dialog, Flex, Portal, Text } from '@radix-ui/themes';
import { FormProvider, useForm } from 'react-hook-form';
import { useRef, useState } from 'react';

import { CreateButton } from './CreateButton';
import { ExclamationTriangleIcon } from '@radix-ui/react-icons';
import { useCreateRedirectMutation } from '../api/handlers/createRedirect/useCreateRedirectMutation';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const redirectCreateFormSchema = z.object({
  language: z.string().min(2, 'Required').max(2, 'Invalid language'),
  path: z.string().min(1, 'Required'),
  url: z.string().min(1, 'Required'),
  httpCode: z.union([z.literal(301), z.literal(302)]),
});

type RedirectCreateFormData = z.infer<typeof redirectCreateFormSchema>;

export function RedirectCreateDialog() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<RedirectCreateFormData>({
    resolver: zodResolver(redirectCreateFormSchema),
    defaultValues: { language: '**', path: '', url: '', httpCode: 301 },
    mode: 'onSubmit',
  });

  const createRedirect = useCreateRedirectMutation();

  const submit = async (data: RedirectCreateFormData) => {
    try {
      await createRedirect.mutateAsync(data);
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
          <CreateButton label="Create Redirect" />
        </Dialog.Trigger>

        <Dialog.Content ref={contentRef} className="max-w-100">
          <Dialog.Title className="pb-4">Create Redirect</Dialog.Title>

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
                label="From"
                name="path"
                control={form.control}
                error={form.formState.errors.path?.message}
              />

              <ControlledTextField
                label="To"
                name="url"
                control={form.control}
                error={form.formState.errors.url?.message}
              />

              <ControlledSelect
                label="Redirect Type"
                name="httpCode"
                control={form.control}
                options={[
                  { label: 'Permanent (301)', value: 301 },
                  { label: 'Temporary (302)', value: 302 },
                ]}
                placeholder="Choose redirect type"
                error={form.formState.errors?.httpCode?.message}
              />

              {!!createRedirect.error && (
                <Callout.Root color="red" className="my-4">
                  <Callout.Icon>
                    <ExclamationTriangleIcon />
                  </Callout.Icon>

                  <Callout.Text>
                    <Text className="font-bold block">
                      Could not create redirect
                    </Text>
                    <Text>{createRedirect.error.message}</Text>
                  </Callout.Text>
                </Callout.Root>
              )}

              <Flex gap="3" mt="4" justify="end">
                <CancelButton
                  onClick={(e) => {
                    e.preventDefault();
                    form.reset();
                    createRedirect.reset();
                    setIsDialogOpen(false);
                  }}
                />
                <SaveButton />
              </Flex>
            </form>
          </FormProvider>
        </Dialog.Content>
      </Dialog.Root>

      {createRedirect.isSuccess && (
        <Portal container={document.body}>
          <AdminToast
            variant="success"
            title="Redirect created successfully"
            isOpen
            onIsOpenChange={(isOpen) => !isOpen && createRedirect.reset()}
          />
        </Portal>
      )}
    </>
  );
}
