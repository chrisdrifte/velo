import { describe, it, expect } from 'vitest';
import { createPuckPage } from './createPuckPage.js';

describe('createPuckPage', () => {
  it('creates a page with correct basic structure', () => {
    const result = createPuckPage({
      name: 'Test Page',
      content: 'Test Content'
    });

    expect(result).toHaveProperty('language', 'en');
    expect(result).toHaveProperty('path', '');
    expect(result).toHaveProperty('name', 'Test Page');
    expect(result).toHaveProperty('contentHash', '');
    expect(result).toHaveProperty('publishedAt', '1970-01-01T00:00:00.000Z');
    expect(result).toHaveProperty('data');
  });

  it('creates correct data structure with heading components', () => {
    const result = createPuckPage({
      name: 'My Page',
      content: 'My Content'
    });

    expect(result.data).toHaveProperty('content');
    expect(result.data).toHaveProperty('root', {});
    expect(Array.isArray(result.data.content)).toBe(true);
    expect(result.data.content).toHaveLength(2);
  });

  it('creates first heading component with name', () => {
    const result = createPuckPage({
      name: 'Homepage',
      content: 'Welcome message'
    });

    const firstHeading = result.data.content[0];
    expect(firstHeading).toEqual({
      type: 'Heading',
      props: {
        children: 'Homepage',
        id: 'name',
      },
    });
  });

  it('creates second heading component with content', () => {
    const result = createPuckPage({
      name: 'About',
      content: 'About us page'
    });

    const secondHeading = result.data.content[1];
    expect(secondHeading).toEqual({
      type: 'Heading',
      props: {
        children: 'About us page',
        id: 'content',
      },
    });
  });

  it('handles empty strings for name and content', () => {
    const result = createPuckPage({
      name: '',
      content: ''
    });

    expect(result.name).toBe('');
    expect(result.data.content[0].props.children).toBe('');
    expect(result.data.content[1].props.children).toBe('');
  });

  it('handles special characters in name and content', () => {
    const result = createPuckPage({
      name: 'Page with "quotes" & symbols',
      content: 'Content with <tags> and émojis 🎉'
    });

    expect(result.name).toBe('Page with "quotes" & symbols');
    expect(result.data.content[0].props.children).toBe('Page with "quotes" & symbols');
    expect(result.data.content[1].props.children).toBe('Content with <tags> and émojis 🎉');
  });

  it('handles very long strings', () => {
    const longName = 'A'.repeat(1000);
    const longContent = 'B'.repeat(2000);
    
    const result = createPuckPage({
      name: longName,
      content: longContent
    });

    expect(result.name).toBe(longName);
    expect(result.data.content[0].props.children).toBe(longName);
    expect(result.data.content[1].props.children).toBe(longContent);
  });

  it('maintains consistent structure regardless of input', () => {
    const inputs = [
      { name: 'Test', content: 'Content' },
      { name: '123', content: '456' },
      { name: 'Unicode: 中文', content: 'Arabic: مرحبا' },
    ];

    inputs.forEach(input => {
      const result = createPuckPage(input);
      
      // Structure should always be the same
      expect(result.language).toBe('en');
      expect(result.path).toBe('');
      expect(result.contentHash).toBe('');
      expect(result.publishedAt).toBe('1970-01-01T00:00:00.000Z');
      expect(result.data.content).toHaveLength(2);
      expect(result.data.content[0].type).toBe('Heading');
      expect(result.data.content[1].type).toBe('Heading');
      expect(result.data.content[0].props.id).toBe('name');
      expect(result.data.content[1].props.id).toBe('content');
    });
  });
});