# Recruiter Mailer

A free, public website for sending job application emails with a resume attached to recruiters.
Anyone can use it: each visitor sends from **their own Gmail** using a Gmail App Password.
The password is only used for that one send and is never stored.

Everything is JavaScript. A small Node function (`api/send-mail.js`, using nodemailer) sends the mail through Gmail SMTP.
Browsers can't send email over SMTP directly, so this function is needed. It runs inside `npm run dev` locally and as a serverless function on Vercel, with no extra setup.

```
recruiter-mailer/
├── api/send-mail.js            email function (POST /api/send-mail), Node + nodemailer
├── src/App.jsx                 the page
├── src/components/Editor.jsx   drag-and-drop email editor
├── src/components/HeroArt.jsx  airmail envelope illustration
├── src/templates.js            default "Java" and "Full Stack" templates
├── vite.config.js              also serves /api/send-mail during npm run dev
└── vercel.json
```

## Features
- Editable **sender name**, **sender Gmail** + App Password, **subject** and **email body**
- **Drag-and-drop editor:** drag blocks (greeting, paragraph, heading, lists, button, details table, divider, signature…) into the email, or click a block to add it at the cursor. There are also bold, italic, underline and link buttons, and a live preview.
- Templates you can add, reset and delete. They are saved in your browser.
- Resume PDF upload (max 3 MB)
- Several recruiters at once. Each recruiter can get their own email (the default), so nobody sees the other addresses. CC is optional.
- Warnings before sending for address typos (e.g. `gamil.com`) and for leftover `[placeholders]`

## Run locally

```bash
npm install
npm run dev                 # open http://localhost:5173
```

> Gmail needs an **App Password**, not your normal password:
> Google Account → Security → 2-Step Verification → App passwords
> (https://myaccount.google.com/apppasswords).

## Push to GitLab

```bash
git add -A
git commit -m "New design and drag-and-drop editor"
git push
```

For a brand-new repo:

```bash
git init
git add .
git commit -m "Recruiter mailer"
git branch -M main
git remote add origin https://gitlab.com/<your-username>/recruiter-mailer.git
git push -u origin main
```

## Deploy on Vercel

1. On https://vercel.com, go to **Add New → Project → Import Git Repository**, choose **GitLab** and select the repo.
2. Vercel detects **Vite** automatically. Click **Deploy**. No environment variables are needed.
3. After this, every `git push` redeploys automatically.

## Limits
- Resume up to 3 MB (Vercel limits each request to 4.5 MB).
- Up to 50 recipients per send.
- Gmail allows about 500 emails a day per account.
