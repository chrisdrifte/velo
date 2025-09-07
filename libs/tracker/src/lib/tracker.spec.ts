import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

import { tracker } from './tracker.js';
import { ContextualData } from './types/ContextualData.js';

describe('tracker', () => {
  // Mock contextual data for tests
  const mockContextualData: ContextualData = {
    user: { id: 'user123', role: 'customer' },
    session: { id: 'sess456', timestamp: 1234567890 },
  };

  // Clear all listeners before each test to ensure test isolation
  beforeEach(() => {
    // Access the private listeners set through emit and track behavior
    // We'll rely on testing the observable behavior rather than accessing internals
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('track', () => {
    it('should register a listener for an event', async () => {
      const mockFn = vi.fn();
      
      const subscription = tracker.track('pageView', mockFn);
      
      // Emit an event to verify the listener was registered
      await tracker.emit('pageView', { url: '/test' }, mockContextualData);
      
      expect(mockFn).toHaveBeenCalledOnce();
      expect(mockFn).toHaveBeenCalledWith({ url: '/test' }, mockContextualData);
      
      // Clean up
      subscription.abort();
    });

    it('should allow multiple listeners for the same event', async () => {
      const mockFn1 = vi.fn();
      const mockFn2 = vi.fn();
      
      const sub1 = tracker.track('pageView', mockFn1);
      const sub2 = tracker.track('pageView', mockFn2);
      
      await tracker.emit('pageView', { url: '/test' }, mockContextualData);
      
      expect(mockFn1).toHaveBeenCalledOnce();
      expect(mockFn2).toHaveBeenCalledOnce();
      
      // Clean up
      sub1.abort();
      sub2.abort();
    });

    it('should allow listeners for different event types', async () => {
      const pageViewFn = vi.fn();
      const productClickFn = vi.fn();
      
      const sub1 = tracker.track('pageView', pageViewFn);
      const sub2 = tracker.track('productClick', productClickFn);
      
      // Emit pageView event
      await tracker.emit('pageView', { url: '/test' }, mockContextualData);
      
      expect(pageViewFn).toHaveBeenCalledOnce();
      expect(productClickFn).not.toHaveBeenCalled();
      
      // Emit productClick event
      await tracker.emit('productClick', { id: 'prod123' }, mockContextualData);
      
      expect(pageViewFn).toHaveBeenCalledOnce(); // Still only called once
      expect(productClickFn).toHaveBeenCalledOnce();
      
      // Clean up
      sub1.abort();
      sub2.abort();
    });

    it('should return an abort function that removes the listener', async () => {
      const mockFn = vi.fn();
      
      const subscription = tracker.track('pageView', mockFn);
      
      // Verify listener is active
      await tracker.emit('pageView', { url: '/test1' }, mockContextualData);
      expect(mockFn).toHaveBeenCalledOnce();
      
      // Abort the subscription
      subscription.abort();
      
      // Verify listener is no longer active
      await tracker.emit('pageView', { url: '/test2' }, mockContextualData);
      expect(mockFn).toHaveBeenCalledOnce(); // Should not be called again
    });

    it('should handle async listener functions', async () => {
      const mockAsyncFn = vi.fn().mockResolvedValue(undefined);
      
      const subscription = tracker.track('pageView', mockAsyncFn);
      
      await tracker.emit('pageView', { url: '/test' }, mockContextualData);
      
      expect(mockAsyncFn).toHaveBeenCalledOnce();
      expect(mockAsyncFn).toHaveBeenCalledWith({ url: '/test' }, mockContextualData);
      
      // Clean up
      subscription.abort();
    });

    it('should allow the same listener function to be registered multiple times', async () => {
      const mockFn = vi.fn();
      
      const sub1 = tracker.track('pageView', mockFn);
      const sub2 = tracker.track('pageView', mockFn);
      
      await tracker.emit('pageView', { url: '/test' }, mockContextualData);
      
      // Should be called twice since it was registered twice
      expect(mockFn).toHaveBeenCalledTimes(2);
      
      // Clean up
      sub1.abort();
      sub2.abort();
    });
  });

  describe('emit', () => {
    it('should return the event name and data', async () => {
      const eventData = { url: '/test-page' };
      
      const result = await tracker.emit('pageView', eventData, mockContextualData);
      
      expect(result).toEqual({
        eventName: 'pageView',
        eventData: eventData,
      });
    });

    it('should call listeners asynchronously', async () => {
      const mockFn = vi.fn();
      const subscription = tracker.track('pageView', mockFn);
      
      // Mock requestIdleCallback to verify async behavior
      const originalRequestIdleCallback = (globalThis as any).requestIdleCallback;
      const mockRequestIdleCallback = vi.fn((callback: () => void) => {
        setTimeout(callback, 0);
      });
      (globalThis as any).requestIdleCallback = mockRequestIdleCallback;
      
      await tracker.emit('pageView', { url: '/test' }, mockContextualData);
      
      expect(mockRequestIdleCallback).toHaveBeenCalled();
      expect(mockFn).toHaveBeenCalledOnce();
      
      // Restore original
      (globalThis as any).requestIdleCallback = originalRequestIdleCallback;
      subscription.abort();
    });

    it('should use setTimeout fallback when requestIdleCallback is not available', async () => {
      const mockFn = vi.fn();
      const subscription = tracker.track('pageView', mockFn);
      
      // Remove requestIdleCallback to test fallback
      const originalRequestIdleCallback = (globalThis as any).requestIdleCallback;
      delete (globalThis as any).requestIdleCallback;
      
      // Mock setTimeout
      const originalSetTimeout = globalThis.setTimeout;
      const mockSetTimeout = vi.fn((callback: () => void, delay: number) => {
        expect(delay).toBe(0);
        callback();
        return 0 as any;
      });
      globalThis.setTimeout = mockSetTimeout;
      
      await tracker.emit('pageView', { url: '/test' }, mockContextualData);
      
      expect(mockSetTimeout).toHaveBeenCalled();
      expect(mockFn).toHaveBeenCalledOnce();
      
      // Restore originals
      (globalThis as any).requestIdleCallback = originalRequestIdleCallback;
      globalThis.setTimeout = originalSetTimeout;
      subscription.abort();
    });

    it('should not call listeners of different event types', async () => {
      const pageViewFn = vi.fn();
      const productClickFn = vi.fn();
      
      const sub1 = tracker.track('pageView', pageViewFn);
      const sub2 = tracker.track('productClick', productClickFn);
      
      await tracker.emit('pageView', { url: '/test' }, mockContextualData);
      
      expect(pageViewFn).toHaveBeenCalledOnce();
      expect(productClickFn).not.toHaveBeenCalled();
      
      // Clean up
      sub1.abort();
      sub2.abort();
    });

    it('should work with productClick event type', async () => {
      const mockFn = vi.fn();
      const subscription = tracker.track('productClick', mockFn);
      
      const eventData = { id: 'product-123' };
      const result = await tracker.emit('productClick', eventData, mockContextualData);
      
      expect(mockFn).toHaveBeenCalledWith(eventData, mockContextualData);
      expect(result).toEqual({
        eventName: 'productClick',
        eventData: eventData,
      });
      
      subscription.abort();
    });

    it('should handle multiple async listeners correctly', async () => {
      const asyncFn1 = vi.fn().mockImplementation(async () => {
        await new Promise(resolve => setTimeout(resolve, 10));
      });
      const asyncFn2 = vi.fn().mockImplementation(async () => {
        await new Promise(resolve => setTimeout(resolve, 5));
      });
      
      const sub1 = tracker.track('pageView', asyncFn1);
      const sub2 = tracker.track('pageView', asyncFn2);
      
      await tracker.emit('pageView', { url: '/test' }, mockContextualData);
      
      expect(asyncFn1).toHaveBeenCalledOnce();
      expect(asyncFn2).toHaveBeenCalledOnce();
      
      // Clean up
      sub1.abort();
      sub2.abort();
    });

    it('should work when no listeners are registered', async () => {
      const eventData = { url: '/test' };
      
      // Should not throw when no listeners are registered
      const result = await tracker.emit('pageView', eventData, mockContextualData);
      
      expect(result).toEqual({
        eventName: 'pageView',
        eventData: eventData,
      });
    });
  });

  describe('integration', () => {
    it('should handle complex workflow with multiple events and listeners', async () => {
      const pageViewFn = vi.fn();
      const productClickFn = vi.fn();
      const allEventsFn = vi.fn();
      
      // Register listeners
      const pageViewSub = tracker.track('pageView', pageViewFn);
      const productClickSub = tracker.track('productClick', productClickFn);
      const allPageViewSub = tracker.track('pageView', allEventsFn);
      const allProductClickSub = tracker.track('productClick', allEventsFn);
      
      // Emit various events
      await tracker.emit('pageView', { url: '/home' }, mockContextualData);
      await tracker.emit('productClick', { id: 'prod1' }, mockContextualData);
      await tracker.emit('pageView', { url: '/about' }, mockContextualData);
      
      // Verify correct calls
      expect(pageViewFn).toHaveBeenCalledTimes(2);
      expect(productClickFn).toHaveBeenCalledTimes(1);
      expect(allEventsFn).toHaveBeenCalledTimes(3);
      
      // Verify call arguments
      expect(pageViewFn).toHaveBeenNthCalledWith(1, { url: '/home' }, mockContextualData);
      expect(pageViewFn).toHaveBeenNthCalledWith(2, { url: '/about' }, mockContextualData);
      expect(productClickFn).toHaveBeenCalledWith({ id: 'prod1' }, mockContextualData);
      
      // Clean up
      pageViewSub.abort();
      productClickSub.abort();
      allPageViewSub.abort();
      allProductClickSub.abort();
    });
  });
});