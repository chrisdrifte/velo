import { Box, Button, Card, Dialog, Flex, Grid, Text } from '@radix-ui/themes';
import { ControlledSelectLanguage, useAdminToast } from '@velo/internal-ui';
import { FormProvider, useForm } from 'react-hook-form';
import { useEffect, useRef, useState } from 'react';

import { AssetData } from './AssetData';
import { noop } from '@velo/helpers';
import { useListAssetsQuery } from '../api/handlers/listAssets/useListAssetsQuery';
import { useQueryClient } from '@tanstack/react-query';
import { useUploadAssetMutation } from '../api/handlers/uploadAsset/useUploadAssetMutation';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const PAGE_SIZE = 12;

const uploadFormSchema = z.object({
  language: z.string().min(1, 'Language is required'),
});

type UploadFormData = z.infer<typeof uploadFormSchema>;

export interface DamPickerProps {
  isSubmittable?: boolean;
  onSubmit?: (asset: AssetData) => void;
}

export function DamPicker({
  isSubmittable: isSelectable = false,
  onSubmit: onSelect = noop,
}: DamPickerProps) {
  const { addToast } = useAdminToast();

  const [selectedAsset, setSelectedAsset] = useState<AssetData | null>(null);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isUploadTranslationMode, setIsUploadTranslationMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<UploadFormData>({
    resolver: zodResolver(uploadFormSchema),
    defaultValues: { language: 'en' },
  });

  const {
    data: assetsData,
    isLoading,
    error,
  } = useListAssetsQuery({
    page: currentPage,
    limit: PAGE_SIZE,
    q: searchQuery || undefined,
  });

  const queryClient = useQueryClient();
  const uploadMutation = useUploadAssetMutation();

  const onSubmit = form.handleSubmit(({ language }) => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      form.setError('root', { message: 'Please choose a file' });
      return;
    }

    const uploadParams = {
      file,
      language,
      ...(isUploadTranslationMode && selectedAsset
        ? { groupId: selectedAsset.groupId }
        : {}),
    };

    uploadMutation.mutate(uploadParams, {
      onSuccess: () => {
        addToast({ variant: 'success', title: 'Asset uploaded successfully' });
        queryClient.invalidateQueries({ queryKey: ['assets'] });
        resetUploadDialog();
      },
      onError: (err) => {
        console.error('Upload failed:', err);
        form.setError('root', { message: 'Upload failed. Please try again.' });
      },
    });
  });

  const resetUploadDialog = () => {
    setIsUploadDialogOpen(false);
    setIsUploadTranslationMode(false);
    form.reset();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAssetClick = (asset: AssetData) => {
    setSelectedAsset(asset);
  };

  const handleUploadNew = () => {
    setIsUploadTranslationMode(false);
    setIsUploadDialogOpen(true);
  };

  const handleUploadTranslation = () => {
    if (selectedAsset) {
      setIsUploadTranslationMode(true);
      setIsUploadDialogOpen(true);
    }
  };

  const handleSelectConfirm = () => {
    if (selectedAsset) onSelect(selectedAsset);
  };

  // Reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const errMsg =
    (error as any)?.message ??
    (typeof error === 'string' ? error : 'Failed to load assets');

  const totalPages = assetsData ? Math.ceil(assetsData.total / PAGE_SIZE) : 1;

  return (
    <Box>
      <Flex justify="between" align="center" mb="4">
        <Text size="4" weight="bold">
          Select Asset
        </Text>
        <Flex gap="2">
          <Button onClick={handleUploadNew}>Upload New Asset</Button>
          {selectedAsset && (
            <Button onClick={handleUploadTranslation} variant="outline">
              Upload Translated Asset
            </Button>
          )}
        </Flex>
      </Flex>

      <Dialog.Root
        open={isUploadDialogOpen}
        onOpenChange={(open) => {
          setIsUploadDialogOpen(open);
          if (!open) resetUploadDialog();
        }}
      >
        <Dialog.Content>
          <Dialog.Title>
            {isUploadTranslationMode
              ? 'Upload Translated Asset'
              : 'Upload New Asset'}
          </Dialog.Title>
          <FormProvider {...form}>
            <form onSubmit={onSubmit}>
              <Flex direction="column" gap="3">
                <ControlledSelectLanguage control={form.control} />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  style={{ marginTop: '1rem' }}
                />
                {form.formState.errors.root && (
                  <Text color="red" size="2">
                    {form.formState.errors.root.message}
                  </Text>
                )}
                <Flex gap="2" justify="end">
                  <Dialog.Close>
                    <Button variant="soft" color="gray">
                      Cancel
                    </Button>
                  </Dialog.Close>

                  <Button type="submit" disabled={uploadMutation.isPending}>
                    {uploadMutation.isPending ? 'Uploading…' : 'Upload'}
                  </Button>
                </Flex>
              </Flex>
            </form>
          </FormProvider>
        </Dialog.Content>
      </Dialog.Root>

      <Flex mb="4">
        <input
          type="text"
          placeholder="Search assets..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            flex: 1,
            padding: '0.5rem',
            borderRadius: '4px',
            border: '1px solid #ccc',
          }}
        />
      </Flex>

      {error ? (
        <Box p="4">
          <Text color="red">Error loading assets: {errMsg}</Text>
        </Box>
      ) : isLoading ? (
        <Text>Loading assets...</Text>
      ) : (
        <>
          <Grid columns="4" gap="3" mb="4">
            {assetsData?.items.map((asset) => (
              <Card
                key={asset.id}
                style={{
                  cursor: 'pointer',
                  border:
                    selectedAsset?.id === asset.id
                      ? '2px solid blue'
                      : '1px solid #ccc',
                }}
                role="button"
                onClick={() => handleAssetClick(asset)}
              >
                <Box p="2">
                  <img
                    src={asset.urls.original}
                    alt={asset.name || 'Asset'}
                    loading="lazy"
                    style={{
                      width: '100%',
                      height: '150px',
                      objectFit: 'cover',
                      borderRadius: '4px',
                    }}
                  />
                  <Text
                    size="1"
                    style={{
                      display: 'block',
                      marginTop: '0.5rem',
                      wordBreak: 'break-word',
                    }}
                  >
                    {asset.name}
                  </Text>
                </Box>
              </Card>
            ))}
          </Grid>

          {assetsData && (
            <Flex justify="between" align="center">
              <Text size="2" color="gray">
                {assetsData.total} total assets
              </Text>
              <Flex gap="2">
                <Button
                  variant="soft"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="soft"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => p + 1)}
                >
                  Next
                </Button>
              </Flex>
            </Flex>
          )}

          {isSelectable && selectedAsset && (
            <Box
              mt="4"
              p="3"
              style={{ border: '1px solid #ccc', borderRadius: '4px' }}
            >
              <Text weight="bold" mb="2">
                Selected Asset:
              </Text>
              <Text size="2" style={{ display: 'block' }}>
                {selectedAsset.originalName}
              </Text>
              <Button
                onClick={handleSelectConfirm}
                style={{ marginTop: '1rem' }}
              >
                Confirm Selection
              </Button>
            </Box>
          )}
        </>
      )}
    </Box>
  );
}
