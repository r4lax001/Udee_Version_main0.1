import { useEffect } from 'react';

/**
 * useSeo - อัปเดต document.title + meta tags (description, og:*, twitter:*) แบบง่าย
 * เหมาะสำหรับ SPA ที่ไม่ได้ทำ SSR (crawler ของ FB/Line ยังอ่านได้บางส่วน)
 *
 * @param {Object} seo
 * @param {string} seo.title
 * @param {string} [seo.description]
 * @param {string} [seo.image]
 * @param {string} [seo.url]
 * @param {string} [seo.type]  - default 'website'
 */
const setMeta = (selector, attrName, attrValue, content) => {
  if (!content) return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

export const useSeo = ({ title, description, image, url, type = 'website' } = {}) => {
  useEffect(() => {
    const prevTitle = document.title;
    if (title) document.title = title;

    if (description) setMeta('meta[name="description"]', 'name', 'description', description);

    // Open Graph
    setMeta('meta[property="og:title"]',       'property', 'og:title',       title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[property="og:image"]',       'property', 'og:image',       image);
    setMeta('meta[property="og:url"]',         'property', 'og:url',         url || (typeof window !== 'undefined' ? window.location.href : ''));
    setMeta('meta[property="og:type"]',        'property', 'og:type',        type);

    // Twitter
    setMeta('meta[name="twitter:card"]',        'name', 'twitter:card',        'summary_large_image');
    setMeta('meta[name="twitter:title"]',       'name', 'twitter:title',       title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    setMeta('meta[name="twitter:image"]',       'name', 'twitter:image',       image);

    return () => {
      document.title = prevTitle;
    };
  }, [title, description, image, url, type]);
};

export default useSeo;
