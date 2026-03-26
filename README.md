# Artistcase

A modern social media platform for artists, similar to TikTok and Twitch, featuring video sharing, live chat, direct messaging, and creative tools.

## Features

- 🎥 **Video Feed**: TikTok-style vertical video feed with smooth scrolling
- 🎨 **Video Upload**: Upload videos with filters and music before posting
- 💬 **Live Chat**: Real-time chat with Twitch-style colorful word styling
- 📱 **Direct Messaging**: Private messaging with colorful text effects
- 🎵 **Music Library**: Add music tracks to your videos
- 🖼️ **Filters**: Apply various filters (Vintage, B&W, Sepia, Cool, Warm, etc.)
- 🏷️ **Logo Watermark**: Artistcase logo automatically added to all uploads
- 🎨 **Purple & White Theme**: Beautiful gradient purple theme throughout
- 📱 **Fully Responsive**: Works on all device sizes

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
artistcase/
├── app/
│   ├── page.tsx          # Main feed page
│   ├── upload/
│   │   └── page.tsx      # Upload page with filters & music
│   ├── messages/
│   │   └── page.tsx      # Direct messaging page
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Global styles
├── components/
│   ├── Logo.tsx          # Artistcase logo component
│   ├── VideoPlayer.tsx   # Video player with logo watermark
│   ├── ChatMessage.tsx   # Chat message with colorful words
│   ├── FilterSelector.tsx # Filter selection component
│   └── MusicSelector.tsx  # Music selection component
└── package.json
```

## Key Features Explained

### Logo Watermark
Every video upload automatically includes the Artistcase logo in the top-right corner, ensuring brand consistency across all content.

### Twitch-Style Chat
Messages use colorful word styling where each word gets a unique gradient background, creating a vibrant, eye-catching chat experience.

### Rapid Workflow
The app is optimized for fast interactions with smooth animations, instant feedback, and efficient state management.

### Responsive Design
All components are fully responsive and adapt to different screen sizes, from mobile phones to desktop displays.

## Technologies Used

- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first CSS framework
- **Framer Motion**: Smooth animations
- **React Player**: Video playback

## Build for Production

```bash
npm run build
npm start
```

## License

MIT
