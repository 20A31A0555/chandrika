# Deployment Guide for Vercel

## Prerequisites
1. MongoDB Atlas account (free tier available)
2. Vercel account (free tier available)
3. Git repository

## Step 1: Set up MongoDB Atlas

1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free cluster
3. Create a database user with username and password
4. Whitelist all IP addresses (0.0.0.0/0) for Vercel
5. Get your connection string - it should look like:
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/invoice_system
   ```

## Step 2: Prepare for Deployment

1. Build the TypeScript code:
   ```bash
   npm run build
   ```

2. Make sure all environment variables are set in Vercel dashboard

## Step 3: Deploy to Vercel

### Option A: Deploy via Vercel CLI

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Login to Vercel:
   ```bash
   vercel login
   ```

3. Deploy:
   ```bash
   vercel
   ```

4. Set environment variables:
   ```bash
   vercel env add MONGODB_URI
   vercel env add JWT_SECRET
   vercel env add SESSION_SECRET
   ```

### Option B: Deploy via GitHub

1. Push your code to GitHub
2. Go to https://vercel.com
3. Import your GitHub repository
4. Add environment variables in Vercel dashboard:
   - MONGODB_URI
   - JWT_SECRET
   - SESSION_SECRET
   - NODE_ENV=production
   - All other variables from .env.example

5. Deploy

## Step 4: Initialize Database

After first deployment, run the init script to create admin user:

1. Go to Vercel dashboard
2. Open Functions tab
3. Or connect to MongoDB Atlas directly and run:
   ```javascript
   db.users.insertOne({
     username: "admin",
     passwordHash: "$2a$10$...", // Use bcrypt to hash "admin123"
     role: "admin",
     createdAt: new Date()
   })
   ```

## Environment Variables Required

- `MONGODB_URI` - MongoDB Atlas connection string
- `JWT_SECRET` - Random secret for JWT tokens
- `SESSION_SECRET` - Random secret for sessions
- `NODE_ENV` - Set to "production"
- `COMPANY_NAME` - Your company name
- `COMPANY_ADDRESS` - Your address
- `COMPANY_PHONE` - Your phone
- `COMPANY_EMAIL` - Your email
- `COMPANY_GSTIN` - Your GSTIN

## Important Notes

1. **Build before deploy**: Always run `npm run build` before deploying
2. **Static files**: Vercel will serve files from `static/` directory
3. **Uploads**: Vercel's filesystem is read-only. For file uploads, consider using:
   - AWS S3
   - Cloudinary
   - Vercel Blob Storage
4. **PDFs**: Same as uploads - store in external service
5. **Database**: Must use MongoDB Atlas (cloud) - local MongoDB won't work

## Troubleshooting

1. **Build fails**: Check TypeScript errors with `npm run build`
2. **500 error**: Check Vercel logs for runtime errors
3. **Database connection fails**: Verify MongoDB Atlas connection string and IP whitelist
4. **Static files not loading**: Check paths in HTML files (use `/static/` prefix)

## Post-Deployment

1. Test all features:
   - Login
   - Product management
   - Invoice generation
   - Reports
   - CSV upload

2. Create admin user if not already done
3. Change default password
4. Set up backup strategy for MongoDB

## Updating

To update your deployment:
```bash
git add .
git commit -m "Update message"
git push
```

Vercel will automatically rebuild and redeploy.
