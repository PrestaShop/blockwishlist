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
import initLogin from '@js/components/login';
import EventBus from '@js/lib/event-bus';
import loadTemplate from './utils/loadTemplate';

describe('Login', () => {
  let root;

  before(() => {
    root = loadTemplate('front/modals/login');
    initLogin(root);
  });

  it('should open when it receives the event showLogin', () => {
    EventBus.$emit('showLogin');

    expect(root.querySelector('.wishlist-modal').classList.contains('show')).toBe(true);
    expect(document.querySelector('body > .modal-backdrop').classList.contains('show')).toBe(true);
  });

  it('should close when clicking on the cancel button', () => {
    const backdrops = document.querySelectorAll('.modal-backdrop').length;
    root.querySelector('.modal-cancel').click();

    expect(root.querySelector('.wishlist-modal').classList.contains('show')).toBe(false);
    expect(document.querySelectorAll('.modal-backdrop').length).toBe(backdrops - 1);
  });
});
