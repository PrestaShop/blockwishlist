<?php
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
if (!defined('_PS_VERSION_')) {
    exit;
}

/**
 * Removes the files shipped by 2.x to 4.x that 5.0 no longer uses:
 * the Vue.js and GraphQL bundles, and the former templates.
 *
 * @param BlockWishList $module
 *
 * @return bool
 */
function upgrade_module_5_0_0($module)
{
    $moduleDir = _PS_MODULE_DIR_ . $module->name . '/';

    $files = [
        'public/addtowishlist.bundle.js',
        'public/button.bundle.js',
        'public/create.bundle.js',
        'public/graphql.js',
        'public/product.bundle.js',
        'public/productslist.bundle.js',
        'public/rename.bundle.js',
        'public/vendors.js',
        'public/wishlistcontainer.bundle.js',
        'views/templates/components/index.php',
        'views/templates/components/modals/add-to-wishlist.tpl',
        'views/templates/components/modals/create.tpl',
        'views/templates/components/modals/delete.tpl',
        'views/templates/components/modals/index.php',
        'views/templates/components/modals/login.tpl',
        'views/templates/components/modals/rename.tpl',
        'views/templates/components/modals/share.tpl',
        'views/templates/components/pagination.tpl',
        'views/templates/components/toast.tpl',
        'views/templates/hook/displayHeader.tpl',
        'views/templates/pages/index.php',
        'views/templates/pages/lists.tpl',
        'views/templates/pages/products-list.tpl',
        'yarn.lock',
    ];

    // Deepest first, so that a directory is empty when it is removed
    $directories = [
        'views/templates/components/modals',
        'views/templates/components',
        'views/templates/pages',
    ];

    foreach ($files as $file) {
        $path = $moduleDir . $file;
        // Removing an entry needs the write permission on its directory
        if (is_file($path) && is_writable(dirname($path))) {
            unlink($path);
        }
    }

    foreach ($directories as $directory) {
        $path = $moduleDir . $directory;
        if (is_dir($path) && is_writable(dirname($path)) && count(scandir($path)) === 2) {
            rmdir($path);
        }
    }

    return true;
}
