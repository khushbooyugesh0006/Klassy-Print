# Klassy Print Security Specification

## Data Invariants
1. Products, Categories, Banners, Coupons, and Store Settings can only be created or deleted by verified Admin (`isAdmin()`). Public product updates are strictly limited to incrementing `viewCount` by `+1` only.
2. Customers on any device can read `products`, `categories`, `banners`, `coupons`, and `Approved` reviews without exposing any PII.
3. Orders and Customers contain PII (`customerName`, `customerMobile`, `shippingAddress`, `email`) and therefore `orders` and `customers` `get`, `list`, `update`, and `delete` are strictly restricted to `isAdmin()`.
4. Customers placing an order via Buy Now Checkout can `create` an order only when `status == 'Order Placed'`, `createdAt == request.time`, `updatedAt == request.time`, and all schema/size/type validations pass.
5. Public order status lookup uses `orderTracking/{orderId}` (non-PII only: `orderId`, `status`, `date`, `total`, `paymentMethod`, `paymentStatus`, `itemSummary`) with `allow list: if false;` to prevent scraping.
6. Every `allow create` / `allow update` validates all required and allowed keys (`hasAll` + `hasOnly`) and enforces `.size()` limits on all strings and lists.
7. Admin authentication supports verified Admin Gmail (`email_verified == true`) and verified Admin Phone (`+919905542661`); no passwords are ever stored in Firestore.

11. Custom invoice themes in `/invoiceThemes/{themeId}` and global default theme configuration on `/storeSettings/general` can only be created, modified, or deleted by verified Admin (`isAdmin()`).
12. Every `order` preserves its historical `invoiceThemeId` and `invoiceThemeSnapshot` at creation time; only verified Admin (`isAdmin()`) can explicitly update an existing order's invoice theme.
13. Festival theme, animation, scheduling, and offer banner configuration in `/festivalSettings/{settingId}` is publicly readable via exact document `get` (`allow list: if false`) and can only be created or updated by verified Admin (`isAdmin()`).

## Dirty Dozen Adversarial Payloads
1. Unauthenticated product create -> PERMISSION_DENIED
2. Non-admin authenticated user product price/stock update -> PERMISSION_DENIED
3. Public user attempting `viewCount` jump (+100 instead of +1) -> PERMISSION_DENIED
4. Product payload with ghost field `isHacked: true` -> PERMISSION_DENIED
5. Product payload with negative price or >450KB image string -> PERMISSION_DENIED
6. Unauthenticated `list` on `/orders` or `/customers` -> PERMISSION_DENIED
7. Unauthenticated `get` on `/orders/{orderId}` or `/customers/{customerId}` -> PERMISSION_DENIED
8. Order create with tampered `status: 'Delivered'` instead of `'Order Placed'` -> PERMISSION_DENIED
9. Order create with ghost field `isAdminApproved: true` -> PERMISSION_DENIED
10. Unauthenticated `list` of `Pending` or `Hidden` reviews -> PERMISSION_DENIED
11. Unauthenticated `list` on `/orderTracking`, `/festivalSettings`, or `/adminActivity` -> PERMISSION_DENIED
12. Non-admin write to `/admins/{uid}`, `/invoiceThemes/{themeId}`, `/festivalSettings/{settingId}`, or `/storeSettings/general` -> PERMISSION_DENIED
