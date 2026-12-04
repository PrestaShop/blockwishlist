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
import createModal from '@js/lib/modal';

describe('Modal', () => {
  let root;
  let modal;
  let clicks;

  const press = (element, key) => {
    const event = new window.KeyboardEvent('keydown', {key, bubbles: true, cancelable: true});
    element.dispatchEvent(event);

    return event;
  };

  before(() => {
    document.body.insertAdjacentHTML('beforeend', `
      <div id="modal-test">
        <div class="modal fade" data-ps-ref="wishlist-modal">
          <div role="button">New list</div>
          <button type="button" data-ps-action="wishlist-close-modal">Close</button>
        </div>
        <div class="modal-backdrop fade" data-ps-ref="wishlist-modal-backdrop"></div>
      </div>
    `);
    root = document.querySelector('#modal-test');
    modal = createModal(root);
    root.querySelector('[role="button"]').addEventListener('click', () => {
      clicks += 1;
    });
  });

  beforeEach(() => {
    clicks = 0;
  });

  it('should activate a [role="button"] element with Enter and Space', () => {
    const button = root.querySelector('[role="button"]');

    expect(press(button, 'Enter').defaultPrevented).toBe(true);
    expect(press(button, ' ').defaultPrevented).toBe(true);
    expect(clicks).toBe(2);
  });

  it('should ignore the other keys', () => {
    press(root.querySelector('[role="button"]'), 'a');

    expect(clicks).toBe(0);
  });

  it('should close the opened modals with Escape', async () => {
    await modal.open();
    const backdrops = document.querySelectorAll('.modal-backdrop').length;
    press(document.body, 'Escape');

    expect(modal.isOpen()).toBe(false);
    expect(document.querySelectorAll('.modal-backdrop').length).toBeLessThan(backdrops);
  });
});

describe('Modal of the theme', () => {
  const createRoot = () => {
    const root = document.createElement('div');
    root.innerHTML = `
      <div class="modal fade" data-ps-ref="wishlist-modal">
        <button type="button" data-ps-action="wishlist-close-modal">Close</button>
      </div>
    `;
    document.body.append(root);

    return root;
  };

  afterEach(() => {
    delete window.bootstrap;
    delete window.jQuery;
  });

  it('should use the Bootstrap 5 modal exposed by the theme', async () => {
    const calls = [];
    window.bootstrap = {
      Modal: {
        getOrCreateInstance: (element) => ({
          show: () => {
            calls.push('show');
            element.dispatchEvent(new window.Event('shown.bs.modal'));
          },
          hide: () => {
            calls.push('hide');
            element.dispatchEvent(new window.Event('hidden.bs.modal'));
          },
        }),
      },
    };
    const root = createRoot();
    const modal = createModal(root);

    await modal.open();
    expect(modal.isOpen()).toBe(true);

    root.querySelector('[data-ps-action="wishlist-close-modal"]').click();
    expect(modal.isOpen()).toBe(false);
    expect(calls).toEqual(['show', 'hide']);
    expect(root.querySelector('.modal').classList.contains('show')).toBe(false);
  });

  it('should know when the theme closes the modal', async () => {
    window.bootstrap = {
      Modal: {
        getOrCreateInstance: (element) => ({
          show: () => element.dispatchEvent(new window.Event('shown.bs.modal')),
          hide: () => {},
        }),
      },
    };
    const root = createRoot();
    const modal = createModal(root);

    await modal.open();
    root.querySelector('.modal').dispatchEvent(new window.Event('hidden.bs.modal'));

    expect(modal.isOpen()).toBe(false);
  });

  it('should use the jQuery plugin of Bootstrap 4', async () => {
    const calls = [];
    const handlers = {};
    const $element = {
      modal: (action) => {
        calls.push(action);
        (handlers[action === 'show' ? 'shown.bs.modal' : 'hidden.bs.modal'] || []).splice(0).forEach((h) => h());
      },
      on: () => $element,
      one: (event, handler) => {
        handlers[event] = [...(handlers[event] || []), handler];

        return $element;
      },
    };
    window.jQuery = Object.assign(() => $element, {fn: {modal: () => {}}});
    const modal = createModal(createRoot());

    await modal.open();
    await modal.close();

    expect(calls).toEqual(['show', 'hide']);
  });
});
