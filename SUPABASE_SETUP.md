# Supabase Setup Guide for Behav AI

This guide will help you set up Supabase authentication and database for your AI behavioral interview platform.

## 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/sign in
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - **Name**: `behav-ai` (or your preferred name)
   - **Database Password**: Generate a secure password
   - **Region**: Choose closest to your users
5. Click "Create new project"

## 2. Get Your Project Credentials

1. Go to your project dashboard
2. Click on "Settings" in the sidebar
3. Click on "API"
4. Copy the following:
   - **Project URL** (under "Project URL")
   - **Anon Public Key** (under "Project API keys")

## 3. Set Up Environment Variables

1. Create a `.env.local` file in your project root:
```bash
# In glimmer-ai-craft/.env.local
VITE_SUPABASE_URL=your_project_url_here
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

Replace the values with your actual Supabase credentials.

## 4. Create Database Tables

Run these SQL commands in your Supabase SQL editor (Database > SQL Editor):

### Create profiles table
```sql
-- Create profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable RLS (Row Level Security)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create policy for users to see their own profile
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Create policy for users to update their own profile
CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Create function to handle user creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create profile on signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

### Create interview sessions table
```sql
-- Create interview sessions table
CREATE TABLE interview_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  session_type TEXT CHECK (session_type IN ('behavioral', 'leadership', 'communication', 'problem_solving')) NOT NULL,
  score INTEGER CHECK (score >= 0 AND score <= 100),
  feedback TEXT,
  audio_url TEXT,
  transcript TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  completed_at TIMESTAMPTZ
);

-- Enable RLS
ALTER TABLE interview_sessions ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own sessions" ON interview_sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own sessions" ON interview_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own sessions" ON interview_sessions
  FOR UPDATE USING (auth.uid() = user_id);
```

### Create voice analysis table
```sql
-- Create voice analysis table
CREATE TABLE voice_analysis (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES interview_sessions(id) ON DELETE CASCADE NOT NULL,
  clarity_score INTEGER CHECK (clarity_score >= 0 AND clarity_score <= 100) NOT NULL,
  emotional_score INTEGER CHECK (emotional_score >= 0 AND emotional_score <= 100) NOT NULL,
  confidence_score INTEGER CHECK (confidence_score >= 0 AND confidence_score <= 100) NOT NULL,
  pace_score INTEGER CHECK (pace_score >= 0 AND pace_score <= 100) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable RLS
ALTER TABLE voice_analysis ENABLE ROW LEVEL SECURITY;

-- Create policy
CREATE POLICY "Users can view analysis for their sessions" ON voice_analysis
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM interview_sessions 
      WHERE interview_sessions.id = voice_analysis.session_id 
      AND interview_sessions.user_id = auth.uid()
    )
  );
```

## 5. Enable Authentication

1. Go to Authentication > Settings
2. Enable "Email" provider (should be enabled by default)
3. Configure email templates if needed
4. Set up redirect URLs for your domain

## 6. Test Your Setup

1. Start your development server: `npm run dev`
2. Navigate to `/signup` and create a test account
3. Check your Supabase dashboard to see the new user and profile

## 7. Optional: Set Up Storage (for audio files)

If you plan to store audio recordings:

1. Go to Storage in your Supabase dashboard
2. Create a new bucket called `audio-recordings`
3. Set up RLS policies for the bucket

## Authentication Features Included

- ✅ User registration with email/password
- ✅ User login with email/password  
- ✅ Automatic profile creation
- ✅ Protected routes
- ✅ Session management
- ✅ Logout functionality
- ✅ Form validation and error handling
- ✅ Loading states

## Next Steps

Once Supabase is set up, you can:

1. Add more user profile fields
2. Implement interview session recording
3. Add voice analysis data storage
4. Set up file storage for audio recordings
5. Add social authentication (Google, GitHub, etc.)

## Security Notes

- Never commit your `.env.local` file to version control
- Use environment variables for all sensitive data
- RLS (Row Level Security) is enabled to protect user data
- All database operations respect user authentication

## Troubleshooting

**Common Issues:**
- Make sure environment variables are prefixed with `VITE_`
- Restart your dev server after adding environment variables
- Check Supabase logs for authentication errors
- Verify RLS policies are correctly set up

For more help, check the [Supabase documentation](https://supabase.com/docs).
