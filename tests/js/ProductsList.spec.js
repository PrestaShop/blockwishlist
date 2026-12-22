/**
 * Copyright since 2007 PrestaShop SA and Contributors
 * PrestaShop is an International Registered Trademark & Property of PrestaShop SA
 *
 * NOTICE OF LICENSE
 *
 * This source file is subject to the Academic Free License version 3.0
 * that is bundled with this package in the file LICENSE.md.
 * It is also available through the world-wide-web at this URL:
 * https://opensource.org/licenses/AFL-3.0
 * If you did not receive a copy of the license and are unable to
 * obtain it through the world-wide-web, please send an email
 * to license@prestashop.com so we can send you a copy immediately.
 *
 * @author    PrestaShop SA and Contributors <contact@prestashop.com>
 * @copyright Since 2007 PrestaShop SA and Contributors
 * @license   https://opensource.org/licenses/AFL-3.0 Academic Free License version 3.0
 */
import initProductsListPage from '@js/pages/products-list';
import EventBus from '@js/lib/event-bus';
import {flushPromises} from './utils/fetch';

const area = (products) => `
  <div data-ps-target="wishlist-products">
    ${products.map((id) => `<div data-ps-ref="wishlist-product" data-id-product="${id}"></div>`).join('')}
  </div>
`;

describe('Products list page', () => {
  let requests;

  before(() => {
    initProductsListPage();
  });

  beforeEach(() => {
    const previous = document.querySelector('[data-ps-component="wishlist-products-page"]');

    if (previous) {
      previous.remove();
    }
    document.body.insertAdjacentHTML('beforeend', `<div data-ps-component="wishlist-products-page">${area([1])}</div>`);
    requests = [];
  });

  const mockPages = (pages) => {
    globalThis.fetch = async (url) => {
      requests.push(url);
      const page = new URL(url).searchParams.get('page') || '1';

      return {text: async () => area(pages[page] || [])};
    };
  };

  it('should reload the current page', async () => {
    window.history.replaceState(null, '', '/wishlist?page=2');
    mockPages({1: [1, 2], 2: [3, 4]});

    EventBus.$emit('refetchList');
    await flushPromises();

    expect(requests).toEqual(['http://shop/wishlist?page=2']);
    expect(document.querySelectorAll('[data-ps-ref="wishlist-product"]')).toHaveLength(2);
  });

  it('should reload the previous page when the last product of a page was removed', async () => {
    window.history.replaceState(null, '', '/wishlist?page=3');
    mockPages({1: [1], 2: [2]});

    EventBus.$emit('refetchList');
    await flushPromises();

    expect(requests).toEqual(['http://shop/wishlist?page=3', 'http://shop/wishlist?page=2']);
    expect(window.location.search).toBe('?page=2');
    expect(document.querySelector('[data-ps-ref="wishlist-product"]').dataset.idProduct).toBe('2');
  });

  it('should keep an empty first page', async () => {
    window.history.replaceState(null, '', '/wishlist');
    mockPages({});

    EventBus.$emit('refetchList');
    await flushPromises();

    expect(requests).toEqual(['http://shop/wishlist']);
    expect(document.querySelector('[data-ps-ref="wishlist-product"]')).toBe(null);
  });
});
