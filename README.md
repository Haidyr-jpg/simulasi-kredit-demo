# Simulasi Kredit

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app), using **TypeScript**, **Material UI**, and **Supabase**.

## Environment Variables

Create a `.env.local` file in the project root with the following variables:

```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_BASE_URL=http://localhost:3000
SMTP_HOST=your-smtp-host
SMTP_PORT=your-smtp-port
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-pass
SMTP_FROM=your-from@email.com
```

- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anon public key
- `NEXT_PUBLIC_BASE_URL`: The base URL for your app (usually `http://localhost:3000` for local dev)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`: SMTP credentials for sending emails (e.g., Mailtrap for development)

> **Note:** Never commit your real secrets to version control.

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Set up environment variables:**
   Create a `.env.local` file in the root directory with:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
3. **Run the development server:**
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Features
- Next.js 15 (App Router, TypeScript)
- Material UI components
- Supabase client integration (see `src/app/page.tsx` for example)

## Customization
- Edit `src/app/page.tsx` to start building your app.
- Update `.env.local` with your Supabase credentials.

## Learn More
- [Next.js Documentation](https://nextjs.org/docs)
- [Material UI Documentation](https://mui.com/)
- [Supabase Documentation](https://supabase.com/docs)

## Project Structure
- Environment variables are loaded from `.env.local`.
- Supabase is used for authentication and data storage.
- SMTP settings are used for email features (e.g., verification, notifications).

## API Documentation

- [Decision Engine API Documentation](./src/app/api/simulation/decision-engine/README.md)

---

For more details, see the code and comments in the repository.

### TODO
admin langsung akses ke dashboard 
product type enum as selected value.
bikin excel untuk perhitungan ini. 
tambah tab tenors di bawah preview, dan sudah ada result .
download PDF untuk hasil simulasi, format nya? 
--- 
integrasi perhitungan dengan sistem lain:
- hasil preview di cache, per agen dan per user 
- agen punya multiple user, agen lain gak boleh punya nik user yang , selama tiga puluh hari

--- 

# Simulasi Kredit

Coba-coba branch: feature/coba-coba ✨
Edit kecil dari branch feature/coba-branch
