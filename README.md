# AI Concierge for a Luxury Boutique (concept demo for STAMP)

A trilingual AI concierge and a request form for a pre-owned luxury boutique. The client asks in English, French or Arabic, sees matching pieces, checks a summary and confirms. The team gets an email and a clean row in a sheet.

> **Concept demo.** I built this on my own as an idea for STAMP. It is not an official STAMP service, and STAMP did not commission or approve it. All names, numbers, prices and pieces in this repository are samples.

**[Presentation (PDF)](docs/STAMP_AI_Concierge_Concept_Demo.pdf)** · **[Technical portfolio](https://mahmoudelnahal.github.io/tech/)**

| Chat, English | Chat, Arabic | Request form | Country codes |
|---|---|---|---|
| ![Chat in English](screenshots/chat-en.png) | ![Chat in Arabic](screenshots/chat-ar.png) | ![Request form](screenshots/request-form.png) | ![Country code picker](screenshots/country-codes.png) |

## What it does

- **Answers about stock:** size, colour, leather, price and what is sold, from a product sheet.
- **Four kinds of request:** reserve a piece, find a piece, book an appointment, sell a bag.
- **Treats a sold piece as a lead:** the assistant offers to look for one like it.
- **One flow for chat and form:** a request sent from the form can be continued in the chat, with no details typed twice.
- **Changes and cancellations:** they update the same row, so the list stays clean.

## How it works

```mermaid
flowchart LR
  A[Client message] --> B[AI reads:<br/>message to JSON]
  B --> C[Code: colours, phone,<br/>piece matching]
  C --> D[Code: search the sheet]
  D --> E[AI writes the reply<br/>from the found rows]
  E --> F[Code: check prices<br/>and claims]
  F --> G[Reply to the client]
  G --> H[Email to the team]
  G --> I[Leads and Logs sheet]
  J[Request form] --> K[Code: check request] --> H
  K --> I
  K --> L[(Chat memory)]
```

The language model is used twice: once to understand the message (strict JSON schema) and once to write the reply. Everything that must be right is plain code.

| Rule | Where |
|---|---|
| A price that is not in the sheet or in the client's own words is removed from the reply | [`check-and-finish.js`](workflows/code/01-web-chat/check-and-finish.js) |
| The assistant can say "registered" only when a request really is | [`check-registration-claims.js`](workflows/code/01-web-chat/check-registration-claims.js) |
| A phone number without a country is asked about, never assumed | [`read-phone.js`](workflows/code/01-web-chat/read-phone.js) |
| "Black" also finds "Noir", and a close colour is named as close | [`colour-names.js`](workflows/code/01-web-chat/colour-names.js) |
| Nothing is registered before the client confirms a summary | [`search-sheet.js`](workflows/code/01-web-chat/search-sheet.js) |
| Daily limits on messages, requests and emails | `route.js`, `check-request.js`, `build-email.js` |

Authenticity, valuation, final price and payment always stay with people.

## What is in the repository

```
workflows/            four n8n workflows, with placeholders for your own accounts
workflows/code/       the code inside each workflow, readable on its own
tests/                11 tests for the rules above, no accounts needed
samples/              column layout of the sheet, with sample rows
screenshots/  docs/   pictures and the presentation
```

| Workflow | Nodes | Job |
|---|---|---|
| `01-web-chat` | 28 | Chat page and the concierge |
| `02-request-form` | 20 | Form page, photo picker, search, request check |
| `03-registration-email` | 5 | Email to the team, with a fallback sender |
| `04-sheet-log` | 5 | Writes the Leads and Logs tabs |

## Try it

Run the tests (Node 20 or newer):

```bash
node --test "tests/*.test.js"
```

Run it in your own n8n:

1. Create a Google Sheet with the tabs `Products`, `About STAMP`, `Leads` and `Logs`, using the headers in `samples/`.
2. Create an n8n data table with the text columns `visitor`, `sid`, `title` and `data`.
3. Import the four workflows and choose your own OpenAI, Google Sheets, Gmail and Brevo accounts.
4. Replace the placeholders: `YOUR_GOOGLE_SHEET_ID`, `YOUR_DATA_TABLE_ID`, `YOUR_EMAIL_WORKFLOW_ID`, `YOUR_SHEET_LOG_WORKFLOW_ID`, `YOUR-N8N-INSTANCE`, `you@example.com` and `sender@example.com`.
5. Publish workflows 3 and 4 first, then 1 and 2.

No keys, credentials or real client data are stored here.

## Next steps

WhatsApp Business as a channel, live Shopify stock in place of the sheet, and a CRM or Airtable for follow-up.

---

Built by **Mahmoud El Nahal**, AI & Automation Engineer, Dubai · [Portfolio](https://mahmoudelnahal.github.io/tech/) · [LinkedIn](https://www.linkedin.com/in/mahmoud-elnahal-29772a22a/)

STAMP and all brand names belong to their owners and are used only to describe the demo.
