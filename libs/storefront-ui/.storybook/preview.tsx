import { withI18n } from './decorators/withI18n';
import './tailwind.css';

export const globalTypes = {
  currency: {
    name: 'Currency',
    defaultValue: 'eur',
    toolbar: {
      items: [
        { value: 'eur', title: 'EUR' },
        { value: 'usd', title: 'USD' },
      ],
      showName: true,
      dynamicTitle: true,
    },
  },
  language: {
    name: 'Language',
    defaultValue: 'en',
    toolbar: {
      items: [
        { value: 'en', title: '🇬🇧 English' },
        { value: 'es', title: '🇪🇸 Spanish' },
      ],
      showName: true,
      dynamicTitle: true,
    },
  },
};

export const decorators = [withI18n];
