PROMPTS.md

## Prompt 1

"Generate a NestJS controller for managing product variants. It should support filtering by productId and SKU, pagination, and return DTOs with validation."

## AI Output Review

Got a working controller with basic CRUD.

Adjusted query builder to handle optional filters (productId, sku).

Added pagination via query params (page, limit).

Strengthened DTO validation with @IsOptional() and @IsString().

## Why

The AI scaffolded the boilerplate fast. My main work was tightening validation and ensuring the query builder didn’t break when no filters were provided.

## Prompt 2

"Generate a Next.js page using client and server components to list products with search and sort. Include a reusable table component styled with Tailwind and add a button to create a new product."

## AI Output Review

Got a functional page with table + search box.

Replaced the static data with API call to /api/products.

Tweaked Tailwind classes for consistent spacing and responsive layout.

Added routing to product create form via Next.js useRouter().

## Why

AI produced the skeleton instantly. I adapted it to hook into our actual API and match our design system.

## Prompt 3

"Generate a NestJS service for managing Products with CRUD operations using TypeORM. Include reindexing logic when a product is deleted."

## AI Output Review

- Accepted the CRUD skeleton.
- Modified delete method: added transaction + reindexing logic manually.
- Rewrote naming conventions to match project.
- Verified DTO validation, added missing checks.

## Why

The AI gave a useful base, but I adapted it to ensure reindexing works with cascade and proper DB transactions.
