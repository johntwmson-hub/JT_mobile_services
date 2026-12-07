# JT Mobile Services

Responsive Astro website for an owner-operated mobile service business in Milton, Ontario.

## Run and verify locally

Use Node.js 24 LTS (or 22.23.4 or newer).

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

`npm run preview` serves the production build at `http://localhost:4321/`. For browser tests, run `npx playwright install chromium` once and then `npm test`. The tests simulate the form provider without sending real email.

## Enable quote delivery

1. In [Formspree](https://formspree.io/), verify `info@jtmobileservices.ca` and set it as the target of the quote form's Email action. If the form doesn't exist yet, create one named **JT Mobile Services Quote Requests**.
2. Copy the ID at the end of `https://formspree.io/f/<form-id>` from the Integration tab. For local use, copy `.env.example` to `.env` and set `PUBLIC_FORMSPREE_ID` to that ID. Set the same build-time variable in the preview and production hosting environments and rebuild.
3. Use Formspree’s spam filtering; the form already includes its `_gotcha` honeypot. If restricting submission origins in the dashboard, include both the preview and production domains as needed.
4. On the deployed site, submit two clearly labelled test requests, one with an email and one with a phone number. Confirm both show a success message on the page, appear in Formspree, and arrive at `info@jtmobileservices.ca`. Verify that replying to the email submission targets the test email and that the phone submission includes the callback number.

Without a form ID, the quote section shows an availability message and a phone link.

## Preview and launch

On a static host, select this folder as the project root, use `npm run build`, and serve `dist/` at the root of the preview URL. The `netlify.toml` file supplies those settings for Netlify. Review all four pages before connecting the business domain. The About page uses confirmed facts and a brand illustration; replace them with the approved owner story, logo or photo when supplied.

## Send a separate quote for each job

The website collects inquiries; it does not set prices or send customer quotes. Save this template in Gmail and use a separate email and quote number for each job. For a phone-only request, send the same details by text.

**Subject:** JT Mobile Services Quote #[number] — [job]

> Hi [first name],
>
> Here's your quote for [job] at [job location]:
>
> Work included: [scope]  
> Total: $[amount] [tax details, if applicable]  
> Availability: [date or timeframe]  
> Quote valid until: [date]
>
> If you'd like to go ahead with this job, reply and I'll confirm scheduling.
>
> Thanks,  
> John Williamson\
> JT Mobile Services
