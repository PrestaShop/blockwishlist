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
import selectors from './selectors';

const fallbackModals = new Set();

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    fallbackModals.forEach((modal) => modal.close());

    return;
  }

  // Themes may render the actions of a modal as [role="button"] elements, which browsers don't activate
  const button = event.target.closest(`${selectors.modal.dialog} [role="button"]`);

  if (button && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    button.click();
  }
});

/**
 * The modal of the theme, when it ships one:
 * Bootstrap 5 when the theme exposes it, or the jQuery plugin of Bootstrap 4
 *
 * @param {HTMLElement} element
 * @param {Function} onHidden Called when the modal is closed by the theme (backdrop, Escape...)
 *
 * @returns {Object|null}
 */
const getThemeModal = (element, onHidden) => {
  const {Theme, bootstrap, jQuery} = window;
  const BootstrapModal = (Theme && Theme.bootstrap && Theme.bootstrap.Modal) || (bootstrap && bootstrap.Modal);

  if (BootstrapModal) {
    const instance = BootstrapModal.getOrCreateInstance(element);
    element.addEventListener('hidden.bs.modal', onHidden);

    return {
      show: () => instance.show(),
      hide: () => instance.hide(),
      once: (event, callback) => element.addEventListener(`${event}.bs.modal`, callback, {once: true}),
    };
  }

  if (jQuery && jQuery.fn && jQuery.fn.modal) {
    const $element = jQuery(element);
    $element.on('hidden.bs.modal', onHidden);

    return {
      show: () => $element.modal('show'),
      hide: () => $element.modal('hide'),
      once: (event, callback) => $element.one(`${event}.bs.modal`, callback),
    };
  }

  return null;
};

/**
 * Without a modal in the theme, the modal is shown by toggling its classes, over a backdrop
 *
 * @param {HTMLElement} element
 * @param {Object} modal
 *
 * @returns {Object}
 */
const getFallbackModal = (element, modal) => {
  let backdrop = null;

  const toggle = (open) => {
    element.classList.toggle('show', open);
    element.style.display = open ? 'block' : '';

    if (open && !backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop fade show';
      backdrop.addEventListener('click', () => modal.close());
      document.body.append(backdrop);
    } else if (!open && backdrop) {
      backdrop.remove();
      backdrop = null;
    }

    if (open) {
      fallbackModals.add(modal);
    } else {
      fallbackModals.delete(modal);
    }
  };

  return {
    show: () => toggle(true),
    hide: () => toggle(false),
    once: (event, callback) => callback(),
  };
};

/**
 * Open and close a wishlist modal with the modal of the theme, or without it.
 * The theme only has to keep the data-ps-ref attribute of the modal,
 * and the data-ps-action attribute of the closing buttons.
 *
 * @param {HTMLElement} root The element containing the modal
 *
 * @returns {Object}
 */
export default function createModal(root) {
  const element = root.querySelector(selectors.modal.dialog);
  let opened = false;

  const modal = {
    isOpen: () => opened,
    /**
     * @returns {Promise} Resolved once the modal is shown
     */
    open: () => new Promise((resolve) => {
      if (opened) {
        resolve();

        return;
      }
      opened = true;
      // eslint-disable-next-line no-use-before-define
      handler.once('shown', () => resolve());
      // eslint-disable-next-line no-use-before-define
      handler.show();
    }),
    /**
     * @returns {Promise} Resolved once the modal is hidden, so another modal can be opened
     */
    close: () => new Promise((resolve) => {
      if (!opened) {
        resolve();

        return;
      }
      opened = false;
      // eslint-disable-next-line no-use-before-define
      handler.once('hidden', () => resolve());
      // eslint-disable-next-line no-use-before-define
      handler.hide();
    }),
    toggle: (open = !opened) => (open ? modal.open() : modal.close()),
  };

  const handler = getThemeModal(element, () => {
    opened = false;
  }) || getFallbackModal(element, modal);

  root.addEventListener('click', (event) => {
    if (event.target.closest(selectors.modal.close)) {
      event.preventDefault();
      modal.close();
    }
  });

  return modal;
}
