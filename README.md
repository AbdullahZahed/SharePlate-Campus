# SharePlate Campus

**Surplus Canteen Food Sales and Waste Tracking Web App Prototype**

SharePlate Campus helps a university canteen stall sell leftover food at a reduced price instead of throwing it away. The stall lists surplus packs, students and staff reserve them and receive a QR pickup code, and the stall tracks what was sold and what was left.

Student project for **WIX2002 Project Management**, Universiti Malaya, Semester 1 2026/2027.
Collaborating stall: **Dear Wifey**.

> **Prototype notice:** this is a front-end prototype. Payments and camera scanning are simulated, data is stored in the browser, and the packs and figures shown inside the app are sample data.

![Home page](assets/screenshots/home.png)

## The problem

Canteen stalls often prepare food in advance, and unsold food is thrown away at the end of the day although it is still edible. Many UM students are looking for affordable meals, but stalls have no easy way to tell them about discounted surplus food in real time.

## Objective

To design, develop and test a web app prototype that lets UM canteen stalls sell leftover food at a discount, and helps stall owners track what they list, sell and have left.

## Pilot results

We ran a 3-day campus pilot in Week 12.

| Metric | Result |
| --- | --- |
| Testers | 12 (target: at least 5) |
| Completed orders | 15 |
| Average pickup time | 42 seconds |
| Pilot price per meal | RM 4.50 (normally RM 9.00) |
| Stall revenue recovered | RM 67.50 |
| Food rescued (estimate) | 5.25 kg, at 0.35 kg per meal |
| Emissions avoided (estimate) | 13.1 kg CO₂e, at 2.5 kg CO₂e per kg of food |
| Testers rating 4 or 5 stars | 11 of 12 (91.7%) |
| Stall usability rating | 4.5 / 5 |

Pilot figures are recorded separately from the sample data inside the app, so the prices and totals in the screenshots differ from this table.

## Features

| Area | What you can do |
| --- | --- |
| **Buyer** | Browse, filter and sort packs, see prices, stock, pickup times and allergens |
| **Order** | Change quantities, choose a simulated payment method, cancel before pickup |
| **Pickup** | Get a unique reference and QR code, and find it again under My orders |
| **Stall** | List preset packs in one click, add or edit packs, change stock, mark packs sold out |
| **Pickup check** | Enter a reference or simulate a scan, then mark the order collected |
| **Waste tracker** | See packs sold, food rescued and discarded, money saved and estimated emissions avoided |

## Screenshots

All figures inside these screenshots are sample data, shown to demonstrate the user interface.

### Surplus packs

![Surplus packs](assets/screenshots/packs.png)

### Payment and pickup code

<p>
  <img src="assets/screenshots/checkout.png" alt="Simulated payment" width="45%">
  <img src="assets/screenshots/ticket.png" alt="Pickup QR code" width="45%">
</p>

### Stall dashboard

![Stall dashboard](assets/screenshots/stall.png)

### Waste tracker

The Waste Tracker shows food rescued, estimated CO₂e avoided, money saved by buyers, packs listed, sold and left, a daily chart of rescued and discarded food, and the best-selling packs.

![Waste tracker](assets/screenshots/impact.png)

## Run it

1. Click **Code**, then **Download ZIP**, and extract it.
2. Open `index.html` in a browser. Nothing needs to be installed.

To restore the sample data, click **Reset demo data** at the bottom of any page.

## Quick demo

1. Open **Packs**, add one or two packs and continue to payment.
2. Choose **Test mode**, accept the pickup agreement and place the order.
3. Note the pickup reference and QR code.
4. Switch to **Stall**, click **Simulate scan**, then **Mark as collected**.
5. Open **Waste tracker** to see the updated figures.

## Technology

- HTML, CSS and plain JavaScript, with no framework or build step
- `localStorage` for data
- A small QR code generator written for this project (`qr.js`)
- Google Fonts, with system fonts as a fallback

**Design and project tools:** Wix (UI/UX mockups), Trello and Google Sheets (task and time tracking), GitHub and Microsoft Teams (collaboration).

## Limitations

- Data is not shared between devices.
- There are no user accounts, so anyone can open the stall view.
- No payment provider is connected and no money is charged in the app.
- The camera scan is simulated, and pickup times are not enforced.
- Pack weights and the emissions factor are estimates.
- Allergen information is sample text and must not be relied on.

## Testing

The main flows were checked with an automated run in Chrome on Windows, including ordering, stock limits, cancelling, pickup checks and layouts at 1280, 820 and 375 pixels wide. User feedback from the pilot is summarised above.

## Future improvements

- A shared database so buyers and the stall can use different devices
- Separate buyer and stall accounts
- Camera scanning in the stall view
- An approved payment provider
- Measured pack weights and a sourced emissions factor

## Sustainability

| Goal | How the project supports it |
| --- | --- |
| **SDG 2: Zero Hunger** | Makes meals more affordable |
| **SDG 12: Responsible Consumption and Production** | Sells edible food before it is discarded |
| **SDG 13: Climate Action** | Aims to reduce emissions from food waste |

## Team

| Role | Name |
| --- | --- |
| Project Lead / Project Manager | Yan Zihe |
| PM Tools and Schedule Specialist | Du Yifei |
| Budget and Finance Controller | Omar Ashraf Taha Mohamed Elfasakhany |
| Requirements and Vendor Lead | Ding Boyun |
| UI/UX Lead Designer | Arshad Abdullah |
| Frontend Developer | Abdullah Bin Mohammed Zahed |
| Backend and Database Lead | Mohammed Khan |
| QA and Sustainability Analyst | Kong Lingchen |
| Video Producer and Director | Hu Sitong |
| Video Editor and Documentation Lead | Han Yunuo |

**Supervisor:** Dr. Hema Subramaniam

This is not an official Universiti Malaya service. DuitNow is mentioned only to describe a simulated payment option.
