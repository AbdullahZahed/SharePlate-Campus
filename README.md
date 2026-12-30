# SharePlate  ampus

**Surplus Canteen Food Sales and Waste Tracking Web-App Prototype**

SharePlate Campus helps a university canteen stall sell the food it has left at the end of a service, instead of throwing it away. The stall lists surplus packs at a reduced price. Students and staff reserve a pack, receive a QR pickup code, and collect the food from the stall. Every pack is counted, so the stall can see how much waste it prevented.

This is a student project for **WIX2002 Project Management** at **Universiti Malaya**, Semester 1 2026/2027.

> **This is a frontend prototype.** Orders, payments, stock and pickups are simulated in your browser.  There is no server, no real payment, and no connection to a real UM canteen stall.

![SharePlate Campus home page](assets/screenshots/home.png)

## Contents

1. [Run it on your computer](#run-it-on-your-computer)
2. [Five-minute demo](#five-minute-demo)
3. [The problem](#the-problem)
4. [Objectives](#objectives)
5. [Features](#features)
6. [Screenshots](#screenshots)
7. [Buyer guide](#buyer-guide)
8. [Stall guide](#stall-guide)
9. [How the simulation works](#how-the-simulation-works)
10. [How waste is tracked](#how-waste-is-tracked)
11. [Technology](#technology)
12. [Project structure](#project-structure)
13. [Scope](#scope)
14. [Limitations](#limitations)
15. [Testing](#testing)
16. [Future improvements](#future-improvements)
17. [Sustainability](#sustainability)
18. [Academic context and credits](#academic-context-and-credits)

## Run it on your computer

You only need a web browser. There is nothing to install.

1. On the GitHub page, click **Code**, then **Download ZIP**.
2. Right-click the ZIP file and choose **Extract All**.
3. Open the extracted folder and double-click **index.html**.

If you use Git, you can clone the repository instead and open `index.html` in the same way.

The prototype also works offline. The only difference is that the text uses your computer's own fonts, because the web fonts come from Google Fonts.

**To start again with fresh sample data**, click **Reset demo data** at the bottom of any page.

## Five-minute demo

1. **Home.** Explain the problem and scroll through the four steps.
2. **Packs.** Add a Vegetarian Saver Box and a Bakery Rescue Box. Point out that Mee Goreng Box is sold out and cannot be ordered.
3. **Order.** Open your order, continue to payment, choose **Test mode**, tick the pickup agreement and place the order.
4. **Pickup code.** Show the QR code and the reference, for example `SP-7K4MQ`.
5. **Stall.** Switch to **Stall** at the top right. The new order is in the list and the stock has gone down.
6. **Check the pickup.** Click **Simulate scan**, then **Mark as collected**. Check the same reference again to show that it cannot be used twice.
7. **List more food.** Click a preset pack to add five more in one click.
8. **Waste tracker.** Show that the rescued food has gone up.

**Tip for a live demo or video:** open the prototype in two browser windows side by side, one on Buyer and one on Stall. An order placed in one window appears in the other straight away, and the buyer's code changes to "Collected" when the stall confirms it.

## The problem

- **Edible food is thrown away.** Canteen stalls can have unsold food at the end of the day.
- **Students need affordable meals.** The same food could be sold at a lower price.
- **There is no direct channel.** Stalls have no quick way to tell people what is left before it is discarded.

## Objectives

The project proposal sets these goals. The prototype supports the second one and prepares for the third.

- Agree a collaboration with a campus stall and collect baseline waste information.
- Build a web app that lists surplus packs in one click and gives buyers a QR pickup reference.
- Run a pilot with stall staff and at least five students, with sample data as a fallback.

## Features

| Area | What you can do |
| --- | --- |
| **Buyer** | Browse packs, filter and sort them, see full and reduced prices, stock, pickup times and allergens |
| **Order** | Change quantities, see the total and the saving, choose a simulated payment, cancel before pickup |
| **Pickup** | Receive a unique reference and a scannable QR code, and find it again under My orders |
| **Stall** | List preset packs in one click, add or edit packs, change stock, mark packs sold out |
| **Pickup check** | Enter a reference or simulate a scan, see a clear valid or invalid result, mark the order collected |
| **Waste tracker** | See packs sold, food rescued and discarded, money saved, and estimated emissions avoided |

The layout adapts to phones, tablets and computers.

## Screenshots

**Surplus packs**

![Surplus packs with reduced prices](assets/screenshots/packs.png)

**Simulated payment**

![Payment step with three simulated options](assets/screenshots/checkout.png)

**Pickup QR code**

![Order confirmation with QR code and reference](assets/screenshots/ticket.png)

**Stall dashboard**

![Stall dashboard with preset packs and pickup check](assets/screenshots/stall.png)

**Waste tracker**

![Waste tracker with weekly chart](assets/screenshots/impact.png)

## Buyer guide

1. Open **Packs**. Use the buttons to filter by type, or change the sort order.
2. Click a picture to see allergens and other details, or click **Add to order**.
3. Click **Order** at the top right to review quantities.
4. Click **Continue to payment**. Enter a name, choose how to pay, and accept the pickup agreement.
5. Click **Place demo order**. Your QR code and reference appear.
6. Find the order later under **My orders**, where you can also cancel it before pickup.

## Stall guide

Switch to **Stall** at the top right.

- **List surplus in one click.** Each click on a preset adds five packs at the preset price.
- **Your packs.** Use − and + to correct the stock, **Mark sold out** to stop sales, or **Edit** to change the price, pickup time and other details.
- **Add a new pack.** Fill in a short form for something that is not in the presets. The surplus price must be lower than the full price.
- **Check a pickup.** Type the buyer's reference and click **Check**. Capital letters and the dash are optional.
- **Close the day.** Records unsold packs as discarded food and takes them off sale.

## How the simulation works

### Orders

When an order is placed, `script.js` checks the stock again, takes the packs out of stock, creates a reference and saves the order. If the stock changed during payment, the order is refused and the buyer is asked to review it. Cancelling an order puts the packs back on sale.

Everything is saved in the browser's `localStorage`. It survives a refresh, but it stays on that device and in that browser.

### Payment

| Option | What happens |
| --- | --- |
| **Test mode** | The order is approved immediately |
| **DuitNow QR demo** | A sample QR code is shown. It contains the words "demo only", not payment details |
| **Pay at counter** | The order is reserved, and the stall sees the amount to collect |

No option contacts a bank or payment provider. No real money is charged.

### Pickup verification

Each order gets a random reference such as `SP-7K4MQ`. Look-alike characters such as 0 and O are left out. The QR code is generated on the device by `qr.js`, and a phone camera can read it. It contains only text such as `SHAREPLATE:SP-7K4MQ`.

The stall side checks the reference against the orders saved in the same browser. It rejects references that are unknown, cancelled or already collected. **Simulate scan** stands in for a camera and reads the most recent waiting order.

The pickup check shows a note when it is outside the pickup time, but still allows collection so that a demo can be given at any hour.

## How waste is tracked

| Figure | How it is worked out |
| --- | --- |
| Packs listed | Sold + left + discarded |
| Packs sold | All packs in orders that were not cancelled |
| Food rescued | Weight per pack × packs marked as collected |
| Food discarded | Weight of packs left when the stall closes the day |
| Money saved | Full price − surplus price, for each pack sold |
| CO₂e avoided | Food rescued × 2.5 |

The 2.5 kg CO₂e per kg of food is a rough planning assumption, not a measurement. The pack weights are also estimates. Both should be reviewed before any figure is used outside this demo.

The weekly chart combines **six days of made-up sample data** with today's activity in the demo.

## Technology

- **HTML, CSS and plain JavaScript**, with no framework, package or build step
- **localStorage** for demo data
- **SVG illustrations** drawn for this project
- A small **QR generator** written for this project, so no outside QR service is needed
- **Google Fonts** (Bricolage Grotesque and Figtree), with system fonts as a fallback

The project brief also mentions Firebase or Supabase. The team left a backend out of this version so that it runs locally with no setup.

## Project structure

```text
SharePlate-Campus/
├── index.html            Page frame: header, footer and an empty main area
├── styles.css            Colours, layout and phone styles
├── script.js             Sample data, ordering, stall tools and all pages
├── qr.js                 Generates the QR codes
├── README.md
└── assets/
    ├── images/           Logo and food illustrations
    └── screenshots/      Pictures used in this README
```

To change the sample packs, prices or pickup times, edit `PRESETS` near the top of `script.js`, then click **Reset demo data**.

## Scope

**Included:** one UM canteen stall, preset surplus packs, fixed reduced prices, student and staff ordering, self-pickup, QR references, simulated payment and waste tracking.

**Not included, by decision:** off-campus shops, delivery or riders, native mobile apps, and AI or changing prices.

## Limitations

- Data is not shared between devices. A phone and a laptop each have their own copy.
- There are no user accounts, so anyone can open the stall view.
- Payments are simulated, and pickup times are not enforced.
- The camera scan is simulated. Real QR codes are shown, but the stall view does not open a camera.
- The packs, prices, orders and earlier results are sample data. They do not describe a real stall.
- Allergen information is sample text and must not be relied on.

## Testing

The prototype was tested in Chrome on Windows with an automated run through the main flows: every page, ordering with each payment option, stock limits, cancelling, valid and invalid pickups, adding and editing packs, closing the day, refreshing, two windows open together, and layouts at 1280, 820 and 375 pixels wide. The generated QR codes were read back successfully with a separate QR decoder.

It has not yet been tested with real stall staff or students, or in other browsers.

## Future improvements

- A shared database, so buyers and the stall can use different devices
- Sign-in with separate buyer and stall accounts
- Camera scanning in the stall view
- An approved payment provider
- Enforced pickup times and reminders
- Measured pack weights and a sourced emissions factor
- Malay and Chinese versions
- Changes based on pilot feedback

## Sustainability

| Goal | How the project supports it |
| --- | --- |
| **SDG 2: Zero Hunger** | Makes meals more affordable for students and staff |
| **SDG 12: Responsible Consumption and Production** | Sells edible food before it is discarded and records what is left |
| **SDG 13: Climate Action** | Aims to reduce emissions linked to wasted food |

The project also supports Universiti Malaya's zero-waste direction.

## Academic context and credits

SharePlate Campus is coursework by a 10-member student team for WIX2002 Project Management, Faculty of Computer Science and Information Technology, Universiti Malaya. The concept, scope and colours follow the team's project infographic.

### Project team

| Name | Matric number |
| --- | --- |
| Yan Zihe (Project Manager) | 25064622 |
| Han Yunuo | 25068312 |
| Hu Sitong | 25069186 |
| Ding Boyun | 25064539 |
| Du Yifei | 25063187 |
| Arshad Abdullah | 25062907 |
| Abdullah Bin Mohammed Zahed | 25063986 |
| Kong Lingchen | 25059710 |
| Omar Elfasakhany | 25061116 |
| Mohammed Khan | 25051794 |

**Project supervisor:** Dr. Hema Subramaniam

This is not an official Universiti Malaya service. DuitNow is mentioned only to describe a simulated payment option, and the project has no connection with its operator.

