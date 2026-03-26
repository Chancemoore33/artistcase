# Supabase Setup Guide for Artistcase Mobile App ONLY

## Overview

**MOBILE APP ONLY - NO WEB APP CODING**

Supabase has been integrated into the Artistcase mobile app (iOS and Android via Capacitor) to provide:
- **Authentication**: User sign up, sign in, password reset
- **Database**: Posts, likes, follows, stories, profiles
- **Storage**: Video and image uploads

## Installation

1. **Install Supabase client** (if not already installed):
   ```bash
   npm install @supabase/supabase-js
   ```

2. **Create a Supabase project**:
   - Go to [https://app.supabase.com](https://app.supabase.com)
   - Create a new project
   - Wait for the project to be fully provisioned

3. **Get your Supabase credentials**:
   - Go to Project Settings > API
   - Copy your **Project URL** and **anon/public key**

4. **Update `.env` file**:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

## Database Schema

You'll need to create the following tables in your Supabase database:

### 1. Profiles Table
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 2. Posts Table
```sql
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  video_url TEXT NOT NULL,
  thumbnail_url TEXT,
  caption TEXT,
  music_id TEXT,
  filter_id TEXT,
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 3. Likes Table
```sql
CREATE TABLE likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);
```

### 4. Follows Table
```sql
CREATE TABLE follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  following_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(follower_id, following_id)
);
```

### 5. Stories Table
```sql
CREATE TABLE stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  media_url TEXT NOT NULL,
  media_type TEXT CHECK (media_type IN ('image', 'video')),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## Storage Buckets

Create the following storage buckets in Supabase:

1. **Videos Bucket**:
   - Name: `videos`
   - Public: Yes
   - File size limit: 100MB (or as needed)
   - Allowed MIME types: `video/*`

2. **Images Bucket**:
   - Name: `images`
   - Public: Yes
   - File size limit: 10MB
   - Allowed MIME types: `image/*`

## Row Level Security (RLS) Policies

Enable RLS on all tables and create policies:

### Profiles
```sql
-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Anyone can read profiles
CREATE POLICY "Profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);
```

### Posts
```sql
-- Enable RLS
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- Anyone can read posts
CREATE POLICY "Posts are viewable by everyone"
  ON posts FOR SELECT
  USING (true);

-- Users can insert their own posts
CREATE POLICY "Users can insert own posts"
  ON posts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own posts
CREATE POLICY "Users can update own posts"
  ON posts FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own posts
CREATE POLICY "Users can delete own posts"
  ON posts FOR DELETE
  USING (auth.uid() = user_id);
```

### Likes
```sql
-- Enable RLS
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

-- Anyone can read likes
CREATE POLICY "Likes are viewable by everyone"
  ON likes FOR SELECT
  USING (true);

-- Users can insert their own likes
CREATE POLICY "Users can insert own likes"
  ON likes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own likes
CREATE POLICY "Users can delete own likes"
  ON likes FOR DELETE
  USING (auth.uid() = user_id);
```

### Follows
```sql
-- Enable RLS
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;

-- Anyone can read follows
CREATE POLICY "Follows are viewable by everyone"
  ON follows FOR SELECT
  USING (true);

-- Users can insert their own follows
CREATE POLICY "Users can insert own follows"
  ON follows FOR INSERT
  WITH CHECK (auth.uid() = follower_id);

-- Users can delete their own follows
CREATE POLICY "Users can delete own follows"
  ON follows FOR DELETE
  USING (auth.uid() = follower_id);
```

### Stories
```sql
-- Enable RLS
ALTER TABLE stories ENABLE ROW LEVEL SECURITY;

-- Anyone can read stories
CREATE POLICY "Stories are viewable by everyone"
  ON stories FOR SELECT
  USING (true);

-- Users can insert their own stories
CREATE POLICY "Users can insert own stories"
  ON stories FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own stories
CREATE POLICY "Users can delete own stories"
  ON stories FOR DELETE
  USING (auth.uid() = user_id);
```

## Storage Policies

### Videos Bucket
```sql
-- Allow public read access
CREATE POLICY "Videos are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'videos');

-- Allow authenticated users to upload
CREATE POLICY "Users can upload videos"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'videos' AND auth.role() = 'authenticated');

-- Allow users to delete their own videos
CREATE POLICY "Users can delete own videos"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'videos' AND auth.uid()::text = (storage.foldername(name))[1]);
```

### Images Bucket
```sql
-- Allow public read access
CREATE POLICY "Images are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'images');

-- Allow authenticated users to upload
CREATE POLICY "Users can upload images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'images' AND auth.role() = 'authenticated');

-- Allow users to delete their own images
CREATE POLICY "Users can delete own images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'images' AND auth.uid()::text = (storage.foldername(name))[1]);
```

## Usage in Code

### Authentication
```typescript
import { signUpWithSupabase, signInWithSupabase, signOutWithSupabase } from '@/utils/supabaseAuth'

// Sign up
const { user, error } = await signUpWithSupabase(email, password, username, displayName)

// Sign in
const { user, error } = await signInWithSupabase(email, password)

// Sign out
const { error } = await signOutWithSupabase()
```

### Database Operations
```typescript
import { saveVideoToSupabase, getUserPosts, likePost } from '@/utils/supabaseDatabase'

// Save video
const { id, error } = await saveVideoToSupabase(userId, videoUrl, thumbnailUrl, caption)

// Get posts
const { posts, error } = await getUserPosts(userId, 20, 0)

// Like post
const { error } = await likePost(userId, postId)
```

### Storage Operations
```typescript
import { uploadVideoToSupabase, uploadImageToSupabase } from '@/utils/supabaseStorage'

// Upload video
const { url, error } = await uploadVideoToSupabase(file, userId, fileName, (progress) => {
  console.log(`Upload progress: ${progress}%`)
})

// Upload image
const { url, error } = await uploadImageToSupabase(file, userId, fileName)
```

## Mobile App ONLY Features

The Supabase integration is optimized for mobile app ONLY (NO web app):

1. **Session Persistence**: Sessions are stored in localStorage for offline access
2. **Auto Token Refresh**: Tokens are automatically refreshed for seamless UX
3. **Connection Reuse**: Singleton client pattern reduces battery and data usage
4. **Error Handling**: Graceful fallbacks for offline scenarios
5. **Progress Tracking**: Upload progress callbacks for better UX

## Testing

1. Test authentication flow (sign up, sign in, sign out)
2. Test video/image uploads
3. Test database operations (create post, like, follow)
4. Test offline scenarios (app should handle gracefully)

## Troubleshooting

- **"Supabase not configured" error**: Check that `.env` has correct `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **Upload failures**: Check storage bucket policies and file size limits
- **Database errors**: Verify RLS policies are set up correctly
- **Auth errors**: Check that email confirmation is disabled in Supabase Auth settings (for mobile apps ONLY)
- **Mobile deep links**: Password reset uses `artistcase://reset-password` deep link scheme for mobile app

## Next Steps

1. Set up your Supabase project
2. Run the SQL scripts to create tables and policies
3. Create storage buckets
4. Update `.env` with your credentials
5. Test the integration
6. Deploy to production
