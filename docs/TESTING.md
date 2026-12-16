# Greha: test checklist

Run the site with `npm run dev` and open http://localhost:3100 (or your live address).
Do every item once on a **desktop browser** and once on a **phone** (or the browser's phone view at 390px wide).
You need at least 2 published properties for sale, 2 for rent and 1 commercial, each with photos.

## Home page `/`
- [ ] Header is clear over the photo, with a white logo and Buy, Rent, Loans. After scrolling a little it turns white with the dark logo.
- [ ] The heading is on ONE line on desktop and tablet, and two lines on a phone.
- [ ] The two white cards (Property, Loans) sit side by side on desktop and stack on a phone. Property goes to Buy, Loans goes to Loans.
- [ ] "Find your next home": 3 homes show. Switching For sale / For rent changes them. "See all" goes to Buy or Rent.
- [ ] The locality chips come from your real properties. Clicking one opens Buy or Rent filtered to that locality.
- [ ] Home loans section: moving the sliders changes the EMI. The three loan rows open the Loans page at that loan.
- [ ] The FAQs open and close.
- [ ] No "Post a property" link anywhere. No "Sample website" note. No "Demo:" text.

## Buy `/buy` and Rent `/rent`
- [ ] Title, count ("3 properties"), and cards with price, type, place, area and floor.
- [ ] Residential / Commercial switch works. BHK filter shows only for Residential.
- [ ] BHK, Locality and Budget filters work and the web address changes (`?cat=&bhk=&loc=&bud=`).
- [ ] Copy the address, open it in a new tab: the same filters are applied.
- [ ] A combination with no results shows "Nothing matches yet". "Clear filters" brings the list back.
- [ ] Sale prices read like ₹92 L and ₹1.45 Cr. Rent reads ₹25,000/mo.

## A property `/p/your-slug`
- [ ] Photo, price, facts, About, Details, Location, Amenities show. Any field with no value is hidden.
- [ ] No owner name or phone anywhere.
- [ ] "See all N photos" opens the photos page. Tabs are named after the photo spots (Kitchen, Bedroom 1 ...). Arrows, the keyboard arrows and swiping (phone) move between photos. Back / Escape closes.
- [ ] Send an enquiry: press "Send an enquiry". Go through the six steps (Category, Looking to, Your details, Requirement, Budget, Preferences). Most answers are already filled in from the property. Leave name and mobile empty at step 3 and press Next, so you see two errors. Fill them in, finish, and send. You see "Thank you, [name]". Check the lead appears in your dashboard (source Website, the property attached, status New). Delete the test lead afterwards.
- [ ] WhatsApp and Call buttons open WhatsApp and the phone dialler.
- [ ] For a SALE property, "Need a loan for this?" opens the call back window with Home loan chosen. A RENT property has no such card.
- [ ] Phone only: the bar at the bottom shows the price, WhatsApp and "Enquire".
- [ ] A wrong address like `/p/not-real` shows "This property is not available" with a "See properties" link.
- [ ] Switch a property off in the dashboard. Within a minute its page shows the "not available" message.

## Loans `/loans`
- [ ] Three loan cards. Each "Get a call back" opens the window with that loan type chosen.
- [ ] The calculator's "Get a call back" carries the amount you set.
- [ ] The call back window: heading and close cross on one line, centred on desktop, slides up from the bottom on a phone.
- [ ] Submit it empty to see the errors. Fill it in and send. You see "Thank you, [first name]. We will call you within one working day on [mobile]." and a Done button. Check the loan lead in your dashboard.
- [ ] Turn your internet off and send: you see a plain message and everything you typed is still there.

## Footer and spacing
- [ ] On inner pages there is a big gap (about 128px, 96px on a phone) between the last content and the footer.
- [ ] On a short page (for example an empty Rent list) the footer sits at the bottom of the screen.

## Sharing and search
- [ ] `/sitemap.xml` lists the home, buy, rent, loans and every published property.
- [ ] `/robots.txt` loads.
- [ ] Paste a property link into WhatsApp: the preview shows the cover photo, title and description.
- [ ] Each page has its own title in the browser tab.

## Privacy
- [ ] In the browser's storage view (Application tab) nothing is saved by the site.
- [ ] `.env.local` holds ONLY the web address and the publishable key. The secret key is nowhere in the project.
