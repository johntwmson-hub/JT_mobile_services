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

1. In [Formspree](https://formspree.io/), verify `johntwmson@gmail.com`, create a form named **JT Mobile Services Quote Requests**, and set that verified address as the target of its Email action.
2. Copy the ID at the end of `https://formspree.io/f/<form-id>` from the Integration tab. Copy `.env.example` to `.env` and set `PUBLIC_FORMSPREE_ID` to that ID. A public form ID is not a password or API key. Set the same variable in the preview host and rebuild.
3. Use Formspree’s spam filtering; the form already includes its `_gotcha` honeypot. If restricting submission origins in the dashboard, include both the preview and production domains as needed.
4. On the hosted preview, submit two clearly labelled test requests: one with an email and one with a phone number. Confirm both arrive in Gmail; for the email submission, verify that replying targets the test email. The phone-only submission should include the callback number. Check Spam if needed.

Without a form ID, the site provides direct call/text/email links and an **Open Email Draft** button. It does not claim the draft was sent.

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
> John Thomas Williamson  
> JT Mobile Services
