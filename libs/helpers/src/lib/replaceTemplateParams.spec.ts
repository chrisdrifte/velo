import { replaceTemplateParams } from './replaceTemplateParams.js';

describe('replaceTemplateParams', () => {
  it('should replace template parameters in path', () => {
    const template = '/api/:id/action/:type';
    const params = { id: '123', type: 'update' };
    
    const result = replaceTemplateParams(template, params);
    
    expect(result).toBe('/api/123/action/update');
  });

  it('should handle empty params', () => {
    const template = '/api/static';
    
    const result = replaceTemplateParams(template);
    
    expect(result).toBe('/api/static');
  });

  it('should handle missing params', () => {
    const template = '/api/:id/action/:type';
    const params = { id: '123' };
    
    const result = replaceTemplateParams(template, params);
    
    expect(result).toBe('/api/123/action/:type');
  });

  it('should convert non-string values to string', () => {
    const template = '/api/:id/page/:page';
    const params = { id: 123, page: 1 };
    
    const result = replaceTemplateParams(template, params);
    
    expect(result).toBe('/api/123/page/1');
  });
});