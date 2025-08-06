# Gemini Chat App

Hey there! 👋

This is a fun little chat app I built using React, TypeScript, and Tailwind CSS. The idea was to create a modern, mobile-friendly chat interface where you can talk to "Gemini" (an AI bot that sends back friendly responses). It's not a real AI backend—just some simulated responses for demo purposes, but the UI is ready for the real thing!

## Why I Made This

I wanted to:
- Practice building a clean, responsive chat UI
- Try out Redux Toolkit and Tailwind CSS together
- Make something that feels like a real messaging app, but is easy to run locally

## Features
- 💬 Chat with "Gemini" (the bot)
- 🌓 Light & dark mode toggle
- 📱 Fully mobile responsive (try it on your phone!)
- 🖼️ Send images in chat
- 🔒 Simple OTP-style login (no real SMS, just for show)
- 🧑‍💻 Modern React (hooks, functional components, TypeScript)

## Quick Start

1. **Clone this repo:**
   ```bash
   git clone <your-repo-url>
   cd gemini-chat-app
   ```
2. **Install dependencies:**
   ```bash
   npm install
   # or
   yarn
   ```
3. **Run the app:**
   ```bash
   npm start
   # or
   yarn start
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure (the important bits)

```
src/
  components/      # Chatroom UI, etc.
  pages/           # Login, Dashboard
  store/           # Redux slices
  hooks/           # Custom hooks
  utils/           # Helper functions
  App.tsx          # Main app entry
```

## A Few Tips
- The chat bot is just for demo—responses are random/fixed, but you can easily swap in a real API.
- Try resizing your browser or opening on your phone. The layout adapts nicely!
- If you want to reset the app, clear your browser's localStorage.
- The login is just a fake OTP flow (no real SMS, just enter anything).

## Tech Stack
- React 18 + TypeScript
- Redux Toolkit
- Tailwind CSS
- React Hook Form + Zod (for forms/validation)
- Lucide React (icons)

## License
MIT — use it, remix it, have fun!

---

If you have any questions or want to suggest improvements, feel free to open an issue or PR. Happy coding! 🚀
