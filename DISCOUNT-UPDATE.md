# Baibhavi Fashion Hub — product discount pricing

This is a patch for the current V16 project. Save your local edits before merging.

## Safe local update
1. Back up your local database.
2. Stop the local development server.
3. Merge the patch files into the project root.
4. In pgAdmin, open the Query Tool for the local development database (the database in your local .env). Run:

```sql
ALTER TABLE public."Product" ADD COLUMN IF NOT EXISTS "originalPrice" INTEGER;
```

5. Run `npx prisma generate`, `npm run check`, and `npm run build`.
6. Start `npm run dev` and test the product discount form, cart, coupon, COD orders, cancellation, physical sale and invoices.

## Live deployment (only after local tests pass)
1. Back up the Neon database. Select the Neon production database in pgAdmin.
2. Run the same SQL statement above on Neon. The nullable column does not change any existing prices, orders, or inventory and older code can continue running.
3. Verify the column exists before pushing the new code.
4. Run `git status` and confirm .env and backups are not staged. Commit and push the code changes. Netlify will deploy automatically.
5. Verify the storefront and admin before accepting new orders. No seeding, reset, or restore is required.

## How pricing works
- Regular price is required; discounted price is optional and must be smaller than regular price.
- The existing Product.price continues storing the charged price. The optional originalPrice stores the regular price only while a sale is active.
- Blank discount restores the regular price. Existing invoices preserve their original recorded order-item price.
- Coupons continue applying to the actual discounted subtotal when a valid coupon is entered. Different color records can have their own sale price.
- Refresh the storefront after editing prices.
