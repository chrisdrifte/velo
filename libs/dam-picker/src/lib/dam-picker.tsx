import React, { useState, useRef } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, Flex, Grid, Text, Button, Card, Box } from '@radix-ui/themes';
import { ControlledSelectLanguage } from '@velo/internal-ui';
import { noop } from '@velo/helpers';

import { MediaPickerProps } from './MediaPickerProps';
import { AssetData } from './AssetData';
import { useListAssetsQuery } from '../api/handlers/listAssets/useListAssetsQuery';
import { useUploadAssetMutation } from '../api/handlers/uploadAsset/useUploadAssetMutation';

const uploadFormSchema = z.object({
  language: z.string().min(1, 'Language is required'),
});

type UploadFormData = z.infer<typeof uploadFormSchema>;

export function MediaPicker({
  damApiBaseUrl,
  defaultLanguage = 'en',
  allowMultiple = false,
  onSelect = noop,
}: MediaPickerProps) {
  const [selectedAsset, setSelectedAsset] = useState<AssetData | null>(null);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isUploadTranslationMode, setIsUploadTranslationMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<UploadFormData>({
    resolver: zodResolver(uploadFormSchema),
    defaultValues: {
      language: defaultLanguage,
    },
  });

  const { data: assetsData, isLoading, error } = useListAssetsQuery({
    page: currentPage,
    limit: 20,
    q: searchQuery || undefined,
  });

  const uploadMutation = useUploadAssetMutation();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = form.getValues();
    const uploadParams = {
      file,
      language: formData.language,
      // If uploading translation, use the selected asset's groupId
      ...(isUploadTranslationMode && selectedAsset ? { groupId: selectedAsset.groupId } : {}),
    };

    uploadMutation.mutate(uploadParams, {
      onSuccess: (asset) => {
        setIsUploadDialogOpen(false);
        setIsUploadTranslationMode(false);
        form.reset();
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      },
      onError: (error) => {
        console.error('Upload failed:', error);
      },
    });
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
    if (selectedAsset) {
      onSelect(selectedAsset);
    }
  };

  if (error) {
    return (
      <Box p="4">
        <Text color="red">Error loading assets: {String(error)}</Text>
      </Box>
    );
  }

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
              Upload Translation
            </Button>
          )}
        </Flex>
      </Flex>

      <Dialog.Root open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <Dialog.Content>
          <Dialog.Title>
            {isUploadTranslationMode ? 'Upload Translation' : 'Upload New Asset'}
          </Dialog.Title>
          <FormProvider {...form}>
            <form>
              <Flex direction="column" gap="3">
                <ControlledSelectLanguage 
                  control={form.control}
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  style={{ marginTop: '1rem' }}
                />
                <Flex gap="2" justify="end">
                  <Dialog.Close>
                    <Button variant="soft" color="gray">
                      Cancel
                    </Button>
                  </Dialog.Close>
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
          style={{ flex: 1, padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
        />
      </Flex>

      {isLoading ? (
        <Text>Loading assets...</Text>
      ) : (
        <>
          <Grid columns="4" gap="3" mb="4">
            {assetsData?.items.map((asset) => (
              <Card
                key={asset.id}
                style={{
                  cursor: 'pointer',
                  border: selectedAsset?.id === asset.id ? '2px solid blue' : '1px solid #ccc',
                }}
                onClick={() => handleAssetClick(asset)}
              >
                <Box p="2">
                  <img
                    src={asset.urls.original}
                    alt={asset.originalName}
                    style={{
                      width: '100%',
                      height: '150px',
                      objectFit: 'cover',
                      borderRadius: '4px',
                    }}
                  />
                  <Text size="1" style={{ display: 'block', marginTop: '0.5rem', wordBreak: 'break-word' }}>
                    {asset.originalName}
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
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="soft"
                  disabled={!assetsData.items?.length || assetsData.items.length < 20}
                  onClick={() => setCurrentPage(p => p + 1)}
                >
                  Next
                </Button>
              </Flex>
            </Flex>
          )}

          {selectedAsset && (
            <Box mt="4" p="3" style={{ border: '1px solid #ccc', borderRadius: '4px' }}>
              <Text weight="bold" mb="2">Selected Asset:</Text>
              <Text size="2" style={{ display: 'block' }}>{selectedAsset.originalName}</Text>
              <Button onClick={handleSelectConfirm} style={{ marginTop: '1rem' }}>
                Confirm Selection
              </Button>
            </Box>
          )}
        </>
      )}
    </Box>
  );
}

export default MediaPicker;
