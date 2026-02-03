import { supabase, getStoreId } from './supabase';

let sessionId: string | null = null;

function getSessionId(): string {
  if (sessionId) return sessionId;

  sessionId = localStorage.getItem('analytics_session_id');

  if (!sessionId) {
    sessionId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('analytics_session_id', sessionId);
  }

  return sessionId;
}

export async function trackEvent(
  eventType: string,
  metadata?: Record<string, any>
) {
  try {
    const session = getSessionId();
    const userAgent = navigator.userAgent;

    await supabase.from('analytics_events').insert({
      event_type: eventType,
      session_id: session,
      user_agent: userAgent,
      metadata: metadata || {},
      store_id: getStoreId(),
    });
  } catch (error) {
    console.error('Error tracking event:', error);
  }
}

export function trackPageView() {
  trackEvent('page_view');
}

export function trackProductClick(productId: string, productName: string) {
  trackEvent('product_click', { product_id: productId, product_name: productName });
}

export function trackWhatsAppClick() {
  trackEvent('whatsapp_click');
}

export function trackCategoryView(categoryName: string) {
  trackEvent('category_view', { category_name: categoryName });
}

export function trackCartAction(action: 'add' | 'remove', productId: string) {
  trackEvent('cart_action', { action, product_id: productId });
}
