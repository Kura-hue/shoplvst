# Game Items Shop
## Setup Guide

---

## File Structure

```
shop/
├── index.html      ← Main page (open this in browser)
├── styles.css      ← All visual styles
├── config.js       ← ⭐ YOUR CONFIG FILE — edit everything here
├── cart.js         ← Cart state & drawer logic
├── ui.js           ← Rendering: cards, tabs, modals, toasts
├── payment.js      ← Checkout flow & Discord webhook
└── README.md       ← This file
```

---

## Quick Start

1. **Open `config.js`** — this is the only file you need to edit for normal use.
2. Set your Discord webhook URL in `discordWebhook`.
3. Add/edit categories and products.
4. Open `index.html` in a browser (or deploy to any static host).

---

## Configuring `config.js`

### Site Info
```js
siteName: "VaultTrade",
siteTagline: "Premium In-Game Items Marketplace",
siteLogo: "⚡",
```

### Discord Webhook
Go to your Discord server → Channel Settings → Integrations → Webhooks → New Webhook → Copy URL.
```js
discordWebhook: "https://discord.com/api/webhooks/123.../abc...",
```

### Payment Method
**Option A — Manual (PayPal/CashApp etc.):**
```js
paymentMethod: "manual",
manualPaymentInstructions: `Send payment via PayPal to your@email.com...`
```

**Option B — Stripe:**
1. Create a Stripe account at stripe.com
2. Create Payment Links for each product
3. Set `paymentMethod: "stripe"` and add `stripeLink` to each product

---

## Adding a New Category (Game)

In `config.js`, add a new object inside the `categories` array:

```js
{
  id: "your-game",          // unique ID, no spaces
  name: "Your Game Name",   // display name
  icon: "🎮",               // emoji icon
  description: "Short description of what you sell",
  banner: "linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)", // CSS gradient
  products: [
    // add products here
  ]
}
```

---

## Adding a Product

Inside any category's `products` array:

```js
{
  id: "unique-product-id",        // unique within the category
  name: "Item Name",
  price: 4.99,
  originalPrice: 7.99,            // set to null if no sale
  description: "Describe the item, how delivery works, etc.",
  image: "https://...",           // image URL or leave empty ""
  badge: "Best Seller",           // or null — shows colored badge
  stock: 10,                      // set to 999 for unlimited
  stripeLink: ""                  // Stripe Payment Link if using Stripe
}
```

**Badge colors** (auto-assigned by keyword):
- "Sale", "Hot" → pink
- "Rare", "Top", "Best Seller" → gold
- "Limited", "Bundle" → red
- "Service", "New" → green
- anything else → purple

---

## Deploying

The shop is 100% static — no server needed.

**Options:**
- **Netlify** (free): Drag the `shop/` folder to [app.netlify.com/drop](https://app.netlify.com/drop)
- **GitHub Pages**: Push to a repo, enable Pages in settings
- **Vercel**: `vercel deploy`
- **Any web host**: Upload all files, open `index.html`

---

## Notes

- Cart is saved to `sessionStorage` (persists during the browser tab session)
- Discord webhook fires when the customer clicks "Place Order"
- The shop works fully offline/locally — just open `index.html`