import { Box, Text } from '@radix-ui/themes';

import { Link } from '@tanstack/react-router';

export function BackToDashboardButton() {
  return (
    <Box px="4">
      <Link to="/">
        <Text size="2" className="hover:underline">
          Back to dashboard
        </Text>
      </Link>
    </Box>
  );
}
