# Quiz Night

Quiz Night is a responsive multiple-choice trivia game. It gets questions from the
[Open Trivia Database](https://opentdb.com/), supports guest play, and can save
signed-in scores to a Supabase leaderboard. It does not use generative AI.

## Launch guide

### Requirements

- Node.js 20.9 or newer (includes npm)
- Git
- An internet connection for fetching trivia questions from Open Trivia Database

### Option 1: Launch without Supabase

This is the quickest way to play. No Supabase account, credentials, or `.env.local` file
are needed. Players can use all six categories as guests; accounts, saving scores, and the
shared leaderboard are unavailable.

Clone the repository and launch from a terminal:

```sh
git clone https://github.com/veroni4/Trivia-Game.git
cd Trivia-Game
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The commands are the same in
macOS Terminal, Linux shells, and Windows PowerShell.

### Option 2: Launch with Supabase accounts and leaderboard

Each person or deployment that needs accounts and a shared leaderboard must be configured
with a Supabase project.

1. In Supabase, create a project and select **Next.js** if asked for a framework.
2. In the project’s **SQL Editor**, run [`supabase/schema.sql`](./supabase/schema.sql).
   This creates the profiles and scores tables, row-level security policies, and the
   new-user profile trigger. If the database already has the older schema, run
   [`supabase/migrations/20261118_add_art_category.sql`](./supabase/migrations/20261118_add_art_category.sql)
   instead to add Art scores.
3. Copy [`.env.example`](./.env.example) to `.env.local`. Set
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the values
   shown in Supabase project settings.
4. In Supabase **Authentication** settings, enable email/password sign-in and add
   `http://localhost:3000/auth/callback` to the allowed redirect URLs.
5. From the repository directory, run:

   ```sh
   npm install
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000). Restart the dev server after
   changing `.env.local`.

The publishable key is intended for application use. Never put a database password or
Supabase secret/service-role key in `.env.local`, browser code, or the repository. The
`.env.local` file is ignored by Git.
