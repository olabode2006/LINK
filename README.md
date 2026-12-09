# Link

A tutor-matching web app I'm building for a friend's tutoring business. Parents search for a tutor by subject, postal code, online or in-person preference and minimum experience, and see matching tutors sorted by distance. They can send a connection request to a tutor, and there's an AI homework helper powered by the OpenAI API.

> **Status: actively in development.** The core flow works, but the UI/UX is still being designed and the AI tutor is still being improved, so expect rough edges. See [What works today](#what-works-today) and [Roadmap](#roadmap) for what's finished and what's next.

![Find a tutor screen](screenshots/3-find-tutor.png)

## Demo

- **Sign-up, tutor profile and tutor search (1:23):** https://youtu.be/nmC8ff5yTko
- **AI Help (0:26):** https://youtu.be/kP4K-LMSWvo

## What works today

**Accounts**
- Tutors and parents sign up and log in with their own accounts (Supabase auth)
- Sign-up asks whether you're a parent looking for a tutor or a tutor, and validates the email and password

**Tutors**
- Complete a tutor profile: name, subject, years of experience, postal code and whether they teach online, in person or both

**Parents**
- Search for tutors by subject, postal code, online or in-person, and minimum years of experience
- Results show each tutor's distance from the parent's postal code, sorted nearest first (postal codes are converted to locations with the Mapbox Geocoding API)
- Send a connection request to a tutor and track it under "My Requests" (shown as pending)

**AI Help (partly working)**
- A chat where a student asks a homework question and gets a step-by-step explanation from an AI tutor. The request goes through a Supabase Edge Function that calls the OpenAI API, so the API key stays on the server

## Roadmap

**1. Improve the AI tutor (current focus)**
- Make it give a clear, correct answer the first time, with a cleaner, shorter step-by-step explanation
- Handle follow-ups well when a student asks again, for example by rephrasing or simplifying
- Fix formatting: replies currently show raw characters like `**`
- Refine the tutor prompt and test it on real homework questions
- **Practice questions from a textbook chapter:** a student pastes in a chapter and the AI generates key ideas plus practice questions with explained answers. The backend endpoint (`/practice` in the FastAPI backend) is written. Still to do: build the frontend page for it, then test and refine the prompt.

**2. UI/UX**
- The interface is a plain first version. I'm redesigning the layout, styling and flows for tutors and parents.

**3. Other improvements**
- Tutors accepting or declining requests
- A better "best match" score that combines distance and experience
- General cleanup of the code and project structure

## Screenshots

| Sign-up | Tutor profile |
|---|---|
| ![Sign-up](screenshots/1-signup.png) | ![Tutor profile](screenshots/2-tutor-profile.png) |

| AI Help |
|---|
| ![AI Help](screenshots/4-ai-help.png) |

## How it works

- **Frontend (React + Vite):** sign-up and login, tutor profile form, tutor search and requests, and the AI Help chat
- **Supabase:** authentication, the database for tutor profiles and connection requests, and an Edge Function (`homework-ai`, TypeScript on Deno) that calls the OpenAI API for AI Help
- **Mapbox Geocoding API:** turns postal codes into coordinates so distances can be calculated
- **Python backend (FastAPI):** a `/practice` endpoint that takes a pasted textbook chapter and asks the OpenAI API for practice questions with explained answers. The frontend doesn't call it yet.
- **OpenAI API:** powers the AI tutor

I'm building all of it myself: the frontend, backend, database and the API integrations.

## Running it locally

You'll need your own Supabase project, a Mapbox public token and an OpenAI API key. Never commit these. Copy `.env.example` and fill in your own values.

```bash
git clone https://github.com/olabode2006/LINK.git
cd LINK

# Frontend
cd frontend
npm install
npm run dev
```

Frontend environment variables go in `frontend/.env`, for example `VITE_MAPBOX_TOKEN=your-mapbox-public-token`. Use a Mapbox **public** token (starts with `pk.`).

```bash
# Backend (second terminal, from the LINK folder)
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

The backend runs at `http://127.0.0.1:8000`. It's only needed for the `/practice` endpoint, which the frontend doesn't use yet. The OpenAI key goes in the backend's `.env`, and in your Supabase project's secrets for the `homework-ai` Edge Function. It never goes in the frontend.

## Tech stack

React, Vite, Python, FastAPI, Supabase (auth, database, Edge Functions with TypeScript/Deno), Mapbox Geocoding API, OpenAI API

## What I'm learning from it

- Building a full app with user accounts, a database and third-party APIs
- Keeping secrets safe: the OpenAI key stays on the backend and `.env` files stay out of git
- Turning a postal code into a distance-ranked list of results
- Prompting an AI model to act as a tutor, and where that still needs work
