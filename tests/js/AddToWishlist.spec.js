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
import initAddToWishlist from '@js/components/add-to-wishlist';
import EventBus from '@js/lib/event-bus';
import loadTemplate from './utils/loadTemplate';
import {flushPromises} from './utils/fetch';

describe('Add to wishlist', () => {
  let root;
  let responses;

  before(() => {
    root = loadTemplate('front/modals/add-to-wishlist', {
      url: 'http://shop/action?action=getAllWishlist',
      addUrl: 'http://shop/action?action=addProductToWishlist',
    });
    initAddToWishlist(root);

    globalThis.fetch = async () => {
      const response = responses.shift();

      if (response instanceof Error) {
        throw response;
      }

      return {json: async () => response};
    };
  });

  after(() => {
    root.remove();
  });

  const open = async () => {
    EventBus.$emit('showAddToWishList', {detail: {forceOpen: true, productId: 1}});
    await flushPromises();
  };
  const ref = (name) => root.querySelector(`[data-ps-ref="${name}"]`);

  it('should hide the loader and retry when the lists failed to load', async () => {
    responses = [new Error('Network error'), {wishlists: [{id_wishlist: 3, name: 'Gifts'}]}];

    await open();
    expect(ref('wishlist-lists-loader').hidden).toBe(true);
    expect(root.querySelectorAll('[data-ps-ref="wishlist-list-item"]')).toHaveLength(0);

    await open();
    expect(responses).toHaveLength(0);
    expect(root.querySelector('[data-ps-ref="wishlist-list-item"]').dataset.id).toBe('3');
    expect(ref('wishlist-lists-empty').hidden).toBe(true);
  });
});
