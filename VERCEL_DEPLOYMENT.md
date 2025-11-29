# Vercel Deployment Guide

## Required Environment Variables

Add these environment variables in your Vercel project settings:

### Database
- `MONGODB_URI` - Your MongoDB connection string (e.g., from MongoDB Atlas)

### Security (IMPORTANT - Change these!)
- `JWT_SECRET` - Random secret key for JWT tokens
- `SESSION_SECRET` - Random secret key for sessions

### Server
- `NODE_ENV` = `production`
- `PORT` = `3000` (Vercel will override this)
- `HOST` = `0.0.0.0`

### CORS
- `CORS_ORIGIN` - Your Vercel deployment URL (e.g., `https://yourapp.vercel.app`)

### Company Info (Optional - defaults are set)
- `COMPANY_NAME`
- `COMPANY_ADDRESS`
- `COMPANY_PHONE`
- `COMPANY_EMAIL`
- `COMPANY_GSTIN`

### Optional Settings
- `JWT_EXPIRES_IN` = `7d`
- `COOKIE_MAX_AGE` = `604800000`
- `RATE_LIMIT_WINDOW_MS` = `900000`
- `RATE_LIMIT_MAX_REQUESTS` = `100`
- `MAX_FILE_SIZE` = `10485760`
- `LOG_LEVEL` = `info`

## Deployment Steps

1. **Push your code to GitHub**
   ```bash
   git add .
   git commit -m "Configure for Vercel deployment"
   git push origin master
   ```

2. **Go to Vercel**
   - Visit https://vercel.com
   - Sign in with GitHub
   - Click "Add New Project"
   - Import your repository

3. **Configure Project**
   - Framework Preset: **Other**
   - Build Command: `npm run vercel-build`
   - Output Directory: Leave blank
   - Install Command: `npm install`

4. **Add Environment Variables**
   - Go to Project Settings → Environment Variables
   - Add all required variables listed above
   - Make sure to add them for Production, Preview, and Development

5. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Your app will be live at `https://yourproject.vercel.app`

## Important Notes

### File Uploads/PDFs
⚠️ **Vercel has a read-only filesystem** - PDF generation will work, but files won't persist between requests.

**Solutions:**
1. **Use Vercel Blob Storage** (recommended)
   - Install: `npm install @vercel/blob`
   - Store PDFs in Blob storage instead of local filesystem
   
2. **Use external storage** (S3, Cloudinary, etc.)

### Database Connection
- Use **MongoDB Atlas** for production database
- Get connection string from https://cloud.mongodb.com
- Whitelist Vercel IP addresses (or use 0.0.0.0/0 for all IPs)

### Cold Starts
- Serverless functions may have 1-2 second delay on first request
- Subsequent requests will be faster

### Function Timeout
- Free tier: 10 second timeout
- Pro tier: 60 seconds
- If PDF generation takes too long, consider async processing

## Testing Locally

Test with Vercel CLI:
```bash
npm install -g vercel
vercel dev
```

## Troubleshooting

### "Page not found" error
- Check that `vercel.json` routes are correct
- Verify `api/index.ts` exists and builds properly

### Database connection errors
- Verify MONGODB_URI is set correctly
- Check MongoDB Atlas network access settings
- Ensure database user has proper permissions

### PDF generation fails
- Check file size limits
- Consider implementing Vercel Blob storage
- Use external storage service for production

### Build fails
- Check build logs in Vercel dashboard
- Ensure all dependencies are in `package.json`
- Verify TypeScript compiles without errors locally

## Need Help?

Check Vercel documentation:
- https://vercel.com/docs
- https://vercel.com/docs/frameworks/express
