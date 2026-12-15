# StockMotion API

Every request of the API, by area. To try them, download [StockMotion.postman_collection.json](postman/StockMotion.postman_collection.json) and import it into [Postman](https://www.postman.com/downloads/).

## Getting started

1. Start the app with `npm run dev`. The collection uses `http://localhost:3000`; change its `baseUrl` variable for another server.
2. Send **Auth > Register**, **Billing > Plans and Checkout > Start free trial**, then **Inventories > Create inventory**.
3. Send any other request. The access token and ids are saved for you.

Requests need an `Authorization: Bearer <accessToken>` header unless they are marked **public**. Values in `{braces}` are ids, numbers or codes from earlier answers.

| Status | Meaning |
| --- | --- |
| 400 | Something in the request is not valid |
| 401 | Not signed in, or the token has expired |
| 402 | The plan has ended |
| 403 | Your role or plan does not allow it |
| 404 | Not found, or not your inventory |
| 409 | Conflicts with the current state, such as not enough stock |
| 429 | Too many requests |

## System

Is the server up?

| Request | Method | Path | Notes |
| --- | --- | --- | --- |
| Health check **(public)** | `GET` | `/api/system/health` |  |

## Auth

Sign up, sign in and the signed-in account. The access token is saved for every other request; the refresh token lives in an httpOnly cookie that Postman keeps. Register and login share a limit of 20 requests in 15 minutes.

| Request | Method | Path | Notes |
| --- | --- | --- | --- |
| Register **(public)** | `POST` | `/api/auth/register` | Creates an account with a new email each time, then uses it for the requests that follow. Passwords need at least 8 characters. |
| Login **(public)** | `POST` | `/api/auth/login` | Signs in as the `email` and `password` collection variables. Register fills in `email`. |
| Refresh access token **(public)** | `POST` | `/api/auth/refresh` | Uses the refresh cookie set by the last sign-in, and issues a new access token. |
| Get my account | `GET` | `/api/auth/me` |  |
| Update my profile | `PATCH` | `/api/auth/me` |  |
| Logout **(public)** | `POST` | `/api/auth/logout` | Ends the refresh session and clears the cookie. The current access token still works until it expires. |

## Business Templates

The kinds of business (RETAIL, CAFE, TRADES) with their labels, roles and tabs, order stages, categories and storage zones.

| Request | Method | Path | Notes |
| --- | --- | --- | --- |
| List templates **(public)** | `GET` | `/api/templates` |  |

## Billing

The plan of the signed-in account, priced per inventory.

| Request | Method | Path | Notes |
| --- | --- | --- | --- |
| Get my billing | `GET` | `/api/billing` | The current plan, usage, next bill and the plans on sale. |
| Start free trial | `POST` | `/api/billing/trial` | Uses the 14-day trial for this plan. |
| Start checkout | `POST` | `/api/billing/checkout` | With Razorpay keys: returns the order (or subscription) to open in Razorpay Checkout. In development without keys: switches the plan at once. In production without keys: refused. |
| Verify checkout payment | `POST` | `/api/billing/checkout/verify` | Replace the values with what Razorpay Checkout returned. The placeholders are refused on purpose. For a subscription send `razorpay_subscription_id` instead of `razorpay_order_id`. |
| Sync with Razorpay | `POST` | `/api/billing/sync` | Fetches the latest payment state from Razorpay. |
| Cancel plan | `POST` | `/api/billing/cancel` | The plan keeps working until the end of the paid period. Refused when there is no paid plan to cancel. |
| List invoices | `GET` | `/api/billing/invoices` |  |
| Get invoice | `GET` | `/api/billing/invoices/{invoiceId}` | Run List invoices first. Answers 404 when the account has no invoices. |
| Razorpay webhook **(public)** | `POST` | `/api/billing/webhook` | Set the `webhookSecret` variable to the server's RAZORPAY_WEBHOOK_SECRET. The signature is worked out before sending. Refused when the secret is missing or different. |

## Inventories

A business is one inventory. Creating one saves its id as `businessId`, which all requests below use.

| Request | Method | Path | Notes |
| --- | --- | --- | --- |
| Create inventory | `POST` | `/api/businesses` | Needs a free slot on the plan. `type`: RETAIL, CAFE or TRADES. The sample requests below use RETAIL codes. |
| Create several inventories | `POST` | `/api/businesses/batch` | One or more at once, up to the number the plan still covers. |
| List my inventories | `GET` | `/api/businesses` |  |
| Get inventory | `GET` | `/api/businesses/{businessId}` | The inventory with its template and your role. |
| Update inventory | `PATCH` | `/api/businesses/{businessId}` | Owner only. |

## Team

Members, their roles and invite links. Roles for RETAIL: OWNER, MANAGER, PICKER, PACKER, RECEIVING, FORKLIFT.

| Request | Method | Path | Notes |
| --- | --- | --- | --- |
| Create invite | `POST` | `/api/businesses/{businessId}/invites` | Owner only. `days`: 1 to 30. |
| List open invites | `GET` | `/api/businesses/{businessId}/invites` | Owner only. |
| Preview invite **(public)** | `GET` | `/api/invites/{inviteToken}` | Public: what the invited person sees. |
| Sign up from invite **(public)** | `POST` | `/api/invites/{inviteToken}/register` | Creates an account that joins the team. Its token is saved as `memberToken`, so you stay signed in as the owner. Its cookie replaces yours: use Login, not Refresh, to get a new owner token. |
| List members | `GET` | `/api/businesses/{businessId}/members` |  |
| Change member role | `PATCH` | `/api/businesses/{businessId}/members/{memberId}` | Owner only. There is always at least one owner. |
| Remove member | `DELETE` | `/api/businesses/{businessId}/members/{memberId}` | Owners remove other members; anyone else can only remove themselves. An owner cannot be removed until their role is changed. |
| Accept invite | `POST` | `/api/invites/{inviteToken}/accept` | Sent as the invited person (`memberToken`), not as the owner. |
| Revoke invite | `DELETE` | `/api/businesses/{businessId}/invites/{inviteId}` | Owner only. |

## Categories

Groups of items.

| Request | Method | Path | Notes |
| --- | --- | --- | --- |
| Create category | `POST` | `/api/businesses/{businessId}/categories` | Owner only. |
| List categories | `GET` | `/api/businesses/{businessId}/categories` |  |
| Delete category | `DELETE` | `/api/businesses/{businessId}/categories/{categoryCode}` | Owner only. |

## Locations

Where stock is kept.

| Request | Method | Path | Notes |
| --- | --- | --- | --- |
| Create location | `POST` | `/api/businesses/{businessId}/locations` | Owner only. Use an existing zone code or a new one. |
| List locations | `GET` | `/api/businesses/{businessId}/locations` |  |

## Suppliers

Who you buy from. Owners and managers make changes.

| Request | Method | Path | Notes |
| --- | --- | --- | --- |
| Create supplier | `POST` | `/api/businesses/{businessId}/suppliers` | Owners and managers only. |
| List suppliers | `GET` | `/api/businesses/{businessId}/suppliers` |  |
| Get supplier | `GET` | `/api/businesses/{businessId}/suppliers/{supplierId}` |  |
| Update supplier | `PUT` | `/api/businesses/{businessId}/suppliers/{supplierId}` | Owners and managers only. Send every field. |
| Delete supplier | `DELETE` | `/api/businesses/{businessId}/suppliers/{supplierId}` | Owners and managers only. |

## Customers

Who you sell to.

| Request | Method | Path | Notes |
| --- | --- | --- | --- |
| Create customer | `POST` | `/api/businesses/{businessId}/customers` |  |
| List customers | `GET` | `/api/businesses/{businessId}/customers` |  |
| Get customer | `GET` | `/api/businesses/{businessId}/customers/{customerId}` |  |
| Update customer | `PUT` | `/api/businesses/{businessId}/customers/{customerId}` | Send every field. |
| Delete customer | `DELETE` | `/api/businesses/{businessId}/customers/{customerId}` | Owners and managers only. |

## Items

Products, bundles and services, by SKU. Owners and managers change the catalogue; anyone with the Products tab can adjust or move stock.

| Request | Method | Path | Notes |
| --- | --- | --- | --- |
| Create stock item | `POST` | `/api/businesses/{businessId}/items` | Owners and managers only. `kind`: STOCK, MADE or SERVICE. |
| List items | `GET` | `/api/businesses/{businessId}/items` |  |
| Get item | `GET` | `/api/businesses/{businessId}/items/{sku}` | With components, stock movements, open orders and incoming deliveries. |
| Update item | `PUT` | `/api/businesses/{businessId}/items/{sku}` | Owners and managers only. Send every field. Stock and location have their own requests. |
| Set bundle components | `PUT` | `/api/businesses/{businessId}/items/{sku}/components` | Owners and managers only. Replaces the whole list. |
| Archive item | `DELETE` | `/api/businesses/{businessId}/items/{sku}` | Owners and managers only. |
| Adjust stock | `POST` | `/api/businesses/{businessId}/items/{sku}/adjustments` | - `mode`: ADD, REMOVE or SET |
| Move item to location | `POST` | `/api/businesses/{businessId}/items/{sku}/relocate` | Send `null` to take the item off its shelf. |

## Import Items

Add or update items from CSV. Owners and managers only.

| Request | Method | Path | Notes |
| --- | --- | --- | --- |
| Preview import | `POST` | `/api/businesses/{businessId}/imports/items/preview` | Checks the file and shows what would change. Saves nothing. |
| Import items | `POST` | `/api/businesses/{businessId}/imports/items` | Applies the file. |

## Orders

RETAIL stages: NEW, PICKING, PACKED, SHIPPED. Stock is reserved in PICKING and leaves as lines are picked. Other kinds of business have their own stages (see List templates).

| Request | Method | Path | Notes |
| --- | --- | --- | --- |
| Create order | `POST` | `/api/businesses/{businessId}/orders` | Send a `customerId` or a `customerName`. `unitPrice` on a line defaults to the item's price. |
| List orders | `GET` | `/api/businesses/{businessId}/orders` |  |
| Get order | `GET` | `/api/businesses/{businessId}/orders/{orderNumber}` |  |
| Update order | `PATCH` | `/api/businesses/{businessId}/orders/{orderNumber}` | Send only what changes: customerId, customerName, dueAt, assigneeId or notes. |
| Set order lines | `PUT` | `/api/businesses/{businessId}/orders/{orderNumber}/lines` | Replaces the whole list. |
| Move order to Picking | `POST` | `/api/businesses/{businessId}/orders/{orderNumber}/advance` | Reserves stock. `to` must be the next stage. |
| Pick order lines | `POST` | `/api/businesses/{businessId}/orders/{orderNumber}/consume` | Takes stock out. Leave out `qty` for the rest of the line, and `sku` for every open line. |
| Cancel order | `POST` | `/api/businesses/{businessId}/orders/{orderNumber}/cancel` | Owners and managers only. |

## Deliveries

Stock on its way in: SCHEDULED, IN_TRANSIT, ARRIVED, RECEIVED.

| Request | Method | Path | Notes |
| --- | --- | --- | --- |
| Create delivery | `POST` | `/api/businesses/{businessId}/deliveries` | Owners and managers only. Send a `supplierId` or a `supplierName`. |
| List deliveries | `GET` | `/api/businesses/{businessId}/deliveries` |  |
| Get delivery | `GET` | `/api/businesses/{businessId}/deliveries/{deliveryNumber}` |  |
| Mark delivery in transit | `POST` | `/api/businesses/{businessId}/deliveries/{deliveryNumber}/status` |  |
| Receive delivery | `POST` | `/api/businesses/{businessId}/deliveries/{deliveryNumber}/receive` | Adds the counted quantities to stock. Lines left out are received as expected. |
| Reorder low stock | `POST` | `/api/businesses/{businessId}/deliveries/reorder` | Owners and managers only. Books deliveries for items at or below their reorder level, optionally from one supplier. Only items that have a supplier are ordered. Answers 409 when nothing needs reordering. |

## Dashboard

Figures for this inventory.

| Request | Method | Path | Notes |
| --- | --- | --- | --- |
| Get dashboard | `GET` | `/api/businesses/{businessId}/dashboard` | Owner only. |
| Get summary | `GET` | `/api/businesses/{businessId}/dashboard/summary` | Every member. Revenue figures are null unless you are the owner. |

## Activity History

Who did what. It can only be read.

| Request | Method | Path | Notes |
| --- | --- | --- | --- |
| List activity | `GET` | `/api/businesses/{businessId}/activity` |  |

## Danger Zone

Clears or deletes the inventory in `businessId`. Owner only.

| Request | Method | Path | Notes |
| --- | --- | --- | --- |
| Clear all data | `POST` | `/api/businesses/{businessId}/reset` | Hides every item, order, delivery, customer and supplier. The team and settings stay. |
| Delete inventory | `DELETE` | `/api/businesses/{businessId}` | Removes the inventory for its whole team and frees its slot on the plan. |
