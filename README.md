# Civic Sync - Election Assistant

Civic Sync is an intelligent, multi-lingual web application designed to guide citizens of India through the electoral process. By combining interactive timelines, AI-powered chatbots, localized news, and personalized language settings (English and Hindi), the platform makes civic knowledge accessible and actionable.

## Features

- **Personalization:** Tailor the experience based on your State/Union Territory, Age, and Language (English & Hindi).
- **Authentication:** Secure sign-in using Email/Password, Google OAuth, or Phone Number (OTP) powered by Firebase Auth.
- **Accessibility-First Design:** Features four distinct reading themes (Light, Dark, Sepia, Ocean) and a Sightreadable Mode for better contrast and size.
- **Interactive Election Timeline:** Step-by-step guidance of the election process, explained in simple terms using AI and featuring Text-to-Speech (TTS) narration.
- **AI-Powered Civic Chatbot:** A live chat interface that answers all your voting doubts by acting as a personalized educational election assistant.
- **Localized News Insights:** Uses Google Search Grounding to fetch and summarize the top three most recent and relevant political or election updates for your state.
- **Quick Links:** Direct links to official Election Commission of India (ECI) portals to register to vote (Form 6) or track application status.

## Technologies Used

- **Frontend:** React (TypeScript), Vite, Tailwind CSS, Lucide React (Icons).
- **Backend/BaaS:** Firebase (Authentication, Firestore Database).
- **AI Integration:** Google Gemini API (`@google/genai`) for text generation, translation, and news grounding via Google Search.
- **Markdown Rendering:** `react-markdown` for displaying AI-generated conversational data and insights.

## Project Structure

- `src/App.tsx`: Main application component encompassing authentication, UI state, themes, AI queries, and layout.
- `src/firebase.ts`: Firebase configuration and initialization (Auth + Firestore).
- `src/index.css`: Tailwind configuration and custom theme color classes (`.theme-dark`, `.theme-light`, `.theme-sepia`, `.theme-ocean`).

## How to Run Locally

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Configure Environment:**
   No extra variables required! The Gemini API key and Firebase settings are self-contained. 

3. **Start Development Server:**
   ```bash
   npm run dev
   ```

4. **Build for Production:**
   ```bash
   npm run build
   ```

## Design Philosophy

The application employs an adaptable, component-rich interface tailored to improve accessibility. With variable font rendering, multiple themes, and fluid component transitions, Civic Sync aims to help individuals overcome civic apathy and complex institutional information through clean, conversational AI assistance.
