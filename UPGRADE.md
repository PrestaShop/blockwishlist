# Upgrade guide

## From 4.x to 5.0

blockwishlist 5.0 removes Vue.js and GraphQL from the front office. The wishlist is now rendered by plain Smarty templates, which a theme can override like any other module template, and driven by a single vanilla script (`public/wishlist.bundle.js`). It requires PrestaShop 9.3.0 or later.

The hooks, the database and the configuration are unchanged: the upgrade only removes the files of 4.x that 5.0 no longer uses (the Vue.js and GraphQL bundles of `public/`, and the former templates). Only themes and modules that customized or extended the front office are concerned.

### Templates

The former templates mixed Smarty and Vue syntax (`@click`, `v-model`, `((title))`...), and the lists, products and button were only rendered by Vue components, so they couldn't be overridden. They are replaced by the templates of `views/templates/front/`.

An override of a former template is no longer used: the module template is rendered instead. Move it to the new path and remove the Vue syntax.

| 4.x template | 5.0 template |
|---|---|
| `components/modals/add-to-wishlist.tpl` | `front/modals/add-to-wishlist.tpl` |
| `components/modals/create.tpl` | `front/modals/create.tpl` |
| `components/modals/delete.tpl` | `front/modals/delete.tpl` |
| `components/modals/login.tpl` | `front/modals/login.tpl` |
| `components/modals/rename.tpl` | `front/modals/rename.tpl` |
| `components/modals/share.tpl` | `front/modals/share.tpl` |
| `components/toast.tpl` | `front/toast.tpl` |
| `components/pagination.tpl` | `front/products/pagination.tpl` |
| `pages/lists.tpl` | `front/pages/lists.tpl`, a list being rendered by `front/lists/list.tpl` |
| `pages/products-list.tpl` | `front/pages/products-list.tpl`, a product being rendered by `front/products/product.tpl` |
| `hook/displayHeader.tpl` (rendered by the `displayFooter` hook) | `hook/displayFooter.tpl` |
| The button of `Button.vue` | `front/button.tpl` |

The other templates (`hook/product/add-button.tpl`, `hook/displayCustomerAccount.tpl`, `hook/account/myaccount-block.tpl`, `hook/displayAdminCustomers.tpl`, `errors/forbidden.tpl`) keep their path.

### Hooks of the script

The script doesn't rely on the classes of the templates, so an override can restyle them freely. It finds its elements through `data-ps-*` attributes, following the conventions of the themes (PrestaShop/hummingbird#934), and reads the other `data-*` attributes (`data-url`, `data-id`, `data-product-id`...): keep both in an override.

| Attribute | Role | Values |
|---|---|---|
| `data-ps-component` | Root of a component | `wishlist-add-to-wishlist`, `wishlist-button`, `wishlist-create`, `wishlist-delete`, `wishlist-lists-page`, `wishlist-login`, `wishlist-products-page`, `wishlist-rename`, `wishlist-share`, `wishlist-toast` |
| `data-ps-ref` | Element read or updated by the script | `wishlist-modal`, `wishlist-lists`, `wishlist-lists-loader`, `wishlist-lists-empty`, `wishlist-list-item-template`, `wishlist-list-item`, `wishlist-list-item-name`, `wishlist-button-template`, `wishlist-button-icon`, `wishlist-delete-message`, `wishlist-delete-product`, `wishlist-delete-list`, `wishlist-product`, `wishlist-toast-text` |
| `data-ps-action` | Element triggering an action on click | `wishlist-close-modal`, `wishlist-create-list`, `wishlist-toggle-product`, `wishlist-rename`, `wishlist-share`, `wishlist-delete`, `wishlist-add-to-cart`, `wishlist-remove-product` |
| `data-ps-target` | Area reloaded after a change | `wishlist-lists`, `wishlist-products` |

The full list of selectors is in `_dev/front/js/lib/selectors.js`.

The heart is added to the product miniatures rendered with the `js-product-miniature` class and a `.thumbnail-container` element, as in the themes.

### Modals, menus and toasts of the theme

The module relies on the components of the theme instead of reimplementing them:

- **Modals**: a modal is opened and closed with the Bootstrap 5 modal of the theme when it exposes it (`window.Theme.bootstrap.Modal` or `window.bootstrap.Modal`), otherwise with the Bootstrap 4 jQuery plugin (`$.fn.modal`, as in classic). Without either, the script toggles the `show` class of the modal and adds a `.modal-backdrop` to the page. The templates no longer render a `.modal-backdrop`, and the closing buttons carry `data-dismiss` and `data-bs-dismiss` for the theme.
- **Menu of a list**: the actions of a list (rename, share) are a dropdown of the theme (`data-toggle` and `data-bs-toggle`), no longer opened by the script. The actions are rendered next to the link to the list, no longer inside it.
- **Toasts**: the messages use the toasts of the theme when it exposes `window.Theme.components.useToast` (Hummingbird), otherwise the toast of the module.

### Styles

The module no longer styles the modals, forms, buttons, dropdowns, titles and links: the theme does. `public/wishlist.css` only lays out the heart, the lists, the products of a list and the fallback toast. A theme which relied on the former styles has to restyle these elements, or override the templates.

The fields of the modals have unique ids (`wishlist-create-name`, `wishlist-rename-name`, `wishlist-share-url`) instead of the shared `input2`, and the availability of a product of a list is rendered once.

### JavaScript assets

The following assets are no longer registered, and their files are removed from `public/`:

- `blockwishlistGraphql` (`public/graphql.js`) and `blockwishlistVendors` (`public/vendors.js`), the GraphQL client and the Vue chunk of the module;
- the per-component bundles: `addtowishlist`, `button`, `create`, `product`, `productslist`, `rename` and `wishlistcontainer`.

They were internal to the module: a theme or module that loaded them has to ship its own copy.

### WishlistEventBus

`window.WishlistEventBus` is no longer a Vue instance, but keeps the same API: `$on`, `$once`, `$off` and `$emit`, with arrays of events and chaining. The `wishlistEventBusInit` event of `prestashop` is still emitted once it is available.

The events emitted by the module are unchanged, except `hide`, `paginate` and `updatePagination`, which were internal to the Vue components and are no longer emitted.
