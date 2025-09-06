import {
  AdminToast,
  CancelButton,
  ControlledSelect,
  ControlledTextField,
  SaveButton,
} from '@velo/internal-ui';
import { Box, Callout, Dialog, Flex, Portal, Text } from '@radix-ui/themes';
import { FormProvider, useForm } from 'react-hook-form';
import { useRef, useState } from 'react';

import { EditButton } from './EditButton';
import { ExclamationTriangleIcon } from '@radix-ui/react-icons';
import { useEditRedirectMutation } from '../api/handlers/editRedirect/useEditRedirectMutation';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const redirectEditFormSchema = z.object({
  id: z.uuidv4(),
  url: z.string().min(1, 'Required'),
  httpCode: z.union([z.literal(301), z.literal(302)]),
});

type RedirectEditFormData = z.infer<typeof redirectEditFormSchema>;

type RedirectEditFormProps = {
  redirectId: string;
  language: string;
  path: string;
  url: string;
  httpCode: number;
};

export function RedirectEditDialog({
  redirectId,
  language,
  path,
  url,
  httpCode,
}: RedirectEditFormProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const getHttpCode = () => {
    switch (httpCode) {
      case 301:
      case 302:
        return httpCode;
    }

    return;
  };

  const form = useForm<RedirectEditFormData>({
    resolver: zodResolver(redirectEditFormSchema),
    defaultValues: { id: redirectId, url, httpCode: getHttpCode() },
    mode: 'onSubmit',
  });

  const editRedirect = useEditRedirectMutation();

  const submit = async (data: RedirectEditFormData) => {
    try {
      await editRedirect.mutateAsync(data);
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
          <EditButton label="Edit Redirect" />
        </Dialog.Trigger>

        <Dialog.Content ref={contentRef} className="max-w-100">
          <Dialog.Title className="pb-4">Edit Redirect</Dialog.Title>

          <FormProvider {...form}>
            <form
              onSubmit={form.handleSubmit(submit)}
              className="flex flex-col gap-4"
            >
              <Box>
                <Text as="div" size="2" mb="1" weight="bold">
                  Language
                </Text>

                <Text>{language.toUpperCase()}</Text>
              </Box>

              <Box>
                <Text as="div" size="2" mb="1" weight="bold">
                  From
                </Text>

                <Text>{path}</Text>
              </Box>

              <ControlledTextField
                label="To"
                name="url"
                control={form.control}
                error={form.formState.errors.url?.message}
              />

              <ControlledSelect
                label="Type"
                name="httpCode"
                control={form.control}
                options={[
                  { label: 'Permanent (301)', value: 301 },
                  { label: 'Temporary (302)', value: 302 },
                ]}
                placeholder="Choose type"
                error={form.formState.errors?.httpCode?.message}
              />

              {!!editRedirect.error && (
                <Callout.Root color="red" className="my-4">
                  <Callout.Icon>
                    <ExclamationTriangleIcon />
                  </Callout.Icon>

                  <Callout.Text>
                    <Text className="font-bold block">
                      Could not edit redirect
                    </Text>
                    <Text>{editRedirect.error.message}</Text>
                  </Callout.Text>
                </Callout.Root>
              )}

              <Flex gap="3" mt="4" justify="end">
                <CancelButton
                  onClick={(e) => {
                    e.preventDefault();
                    form.reset();
                    editRedirect.reset();
                    setIsDialogOpen(false);
                  }}
                />
                <SaveButton />
              </Flex>
            </form>
          </FormProvider>
        </Dialog.Content>
      </Dialog.Root>

      {editRedirect.isSuccess && (
        <Portal container={document.body}>
          <AdminToast
            variant="success"
            title="Redirect edited successfully"
            isOpen
            onIsOpenChange={(isOpen) => !isOpen && editRedirect.reset()}
          />
        </Portal>
      )}
    </>
  );
}
