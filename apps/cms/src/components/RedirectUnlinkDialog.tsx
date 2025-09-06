import {
  AdminToast,
  CancelButton,
  DeleteButton,
  ErrorCallout,
} from '@velo/internal-ui';
import { Box, Dialog, Flex, Portal, Text } from '@radix-ui/themes';
import { FormProvider, useForm } from 'react-hook-form';
import { useRef, useState } from 'react';

import { ControlledSelectPage } from './ControlledSelectPage';
import { LinkButton } from './LinkButton';
import { useUnlinkRedirectMutation } from '../api/handlers/unlinkRedirect/useUnlinkRedirectMutation';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const redirectUnlinkFormSchema = z.object({
  id: z.uuidv4(),
  pageId: z.uuidv4(),
});

type RedirectUnlinkFormData = z.infer<typeof redirectUnlinkFormSchema>;

type RedirectUnlinkFormProps = {
  redirectId: string;
  language: string;
  path: string;
  url: string;
  httpCode: number;
};

export function RedirectUnlinkDialog({
  redirectId,
  language,
  path,
  url,
  httpCode,
}: RedirectUnlinkFormProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<RedirectUnlinkFormData>({
    resolver: zodResolver(redirectUnlinkFormSchema),
    defaultValues: { id: redirectId, pageId: '' },
    mode: 'onSubmit',
  });

  const removeRedirect = useUnlinkRedirectMutation();

  const submit = async (data: RedirectUnlinkFormData) => {
    try {
      await removeRedirect.mutateAsync(data);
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
          <LinkButton label="Unlink Redirect" />
        </Dialog.Trigger>

        <Dialog.Content ref={contentRef} className="max-w-100">
          <Dialog.Title className="pb-4">Unlink Redirect</Dialog.Title>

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

              <Box>
                <Text as="div" size="2" mb="1" weight="bold">
                  To
                </Text>

                <Text>{url}</Text>
              </Box>

              <Box>
                <Text as="div" size="2" mb="1" weight="bold">
                  Type
                </Text>

                <Text>{httpCode}</Text>
              </Box>

              <ControlledSelectPage
                control={form.control}
                error={form.formState.errors.pageId?.message}
              />

              {!!removeRedirect.error && (
                <ErrorCallout title="Could not remove page route">
                  {removeRedirect.error.message}
                </ErrorCallout>
              )}

              <Flex gap="3" mt="4" justify="end">
                <CancelButton
                  onClick={(e) => {
                    e.preventDefault();
                    form.reset();
                    removeRedirect.reset();
                    setIsDialogOpen(false);
                  }}
                />
                <DeleteButton />
              </Flex>
            </form>
          </FormProvider>
        </Dialog.Content>
      </Dialog.Root>

      {removeRedirect.isSuccess && (
        <Portal container={document.body}>
          <AdminToast
            variant="success"
            title="Page route unlinked successfully"
            isOpen
            onIsOpenChange={(isOpen) => !isOpen && removeRedirect.reset()}
          />
        </Portal>
      )}
    </>
  );
}
