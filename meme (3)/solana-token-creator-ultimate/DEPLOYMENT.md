# Deployment Guide

This guide covers deploying the Solana Token Creator to production environments.

## Table of Contents
- [Frontend Deployment](#frontend-deployment)
- [Backend Deployment](#backend-deployment)
- [Environment Variables](#environment-variables)
- [Security Checklist](#security-checklist)

## Frontend Deployment

The frontend is a static React application that can be deployed to any static hosting service.

### Recommended Platforms

#### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Build frontend
cd frontend
npm run build

# Deploy
vercel

# Or deploy to production
vercel --prod
```

Configuration (vercel.json):
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

#### Netlify
```bash
# Install Netlify CLI
npm i -g netlify-cli

# Build and deploy
cd frontend
npm run build
netlify deploy --prod --dir=dist
```

netlify.toml:
```toml
[build]
  command = "npm run build"
  publish = "dist"
```

#### GitHub Pages
```bash
# Install gh-pages
cd frontend
npm install --save-dev gh-pages

# Add to package.json scripts
"predeploy": "npm run build",
"deploy": "gh-pages -d dist"

# Deploy
npm run deploy
```

### Frontend Environment Variables

Set these in your hosting platform:
```
VITE_API_URL=https://your-api-domain.com
VITE_DEVNET_RPC=https://api.devnet.solana.com
VITE_MAINNET_RPC=https://api.mainnet-beta.solana.com
```

## Backend Deployment

The backend is a Node.js Express server.

### Recommended Platforms

#### Railway
1. Create Railway account
2. Click "New Project" → "Deploy from GitHub"
3. Select your repository
4. Railway auto-detects Node.js
5. Add environment variables
6. Deploy!

Environment variables in Railway:
```
PORT=3001
NODE_ENV=production
DEVNET_RPC=https://api.devnet.solana.com
MAINNET_RPC=https://api.mainnet-beta.solana.com
```

#### Render
1. Create Render account
2. New → Web Service
3. Connect repository
4. Configure:
   - Build Command: `cd backend && npm install`
   - Start Command: `cd backend && npm start`
5. Add environment variables
6. Deploy

#### Heroku
```bash
# Install Heroku CLI
npm i -g heroku

# Login
heroku login

# Create app
heroku create your-app-name

# Add root package.json script for Heroku
# In root package.json:
"scripts": {
  "start": "cd backend && npm start"
}

# Deploy
git push heroku main

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set PORT=3001
```

#### DigitalOcean App Platform
1. Create DigitalOcean account
2. Apps → Create App
3. Connect GitHub repository
4. Configure:
   - Source Directory: `/backend`
   - Build Command: `npm install`
   - Run Command: `npm start`
5. Add environment variables
6. Deploy

### Backend Environment Variables

Required in production:
```env
PORT=3001
NODE_ENV=production

# Solana RPC Endpoints
DEVNET_RPC=https://api.devnet.solana.com
MAINNET_RPC=https://api.mainnet-beta.solana.com

# Optional: Use premium RPC for better performance
# MAINNET_RPC=https://your-premium-rpc.com
```

## Custom RPC Endpoints

For production, consider using premium RPC providers for better reliability:

### QuickNode
1. Sign up at quicknode.com
2. Create endpoint for Solana Mainnet
3. Use the HTTPS endpoint in your .env

### Alchemy
1. Sign up at alchemy.com
2. Create Solana app
3. Use provided RPC URL

### Helius
1. Sign up at helius.xyz
2. Create API key
3. Use RPC endpoint

Update your .env:
```env
MAINNET_RPC=https://your-premium-rpc-endpoint.com
```

## Environment Variables Reference

### Frontend (.env)
| Variable | Description | Example |
|----------|-------------|---------|
| VITE_API_URL | Backend API URL | https://api.yourapp.com |
| VITE_DEVNET_RPC | Devnet RPC endpoint | https://api.devnet.solana.com |
| VITE_MAINNET_RPC | Mainnet RPC endpoint | https://api.mainnet-beta.solana.com |

### Backend (.env)
| Variable | Description | Example |
|----------|-------------|---------|
| PORT | Server port | 3001 |
| NODE_ENV | Environment | production |
| DEVNET_RPC | Devnet RPC endpoint | https://api.devnet.solana.com |
| MAINNET_RPC | Mainnet RPC endpoint | https://api.mainnet-beta.solana.com |

## Database Setup (Optional)

The current implementation uses in-memory storage. For production, consider:

### PostgreSQL
```bash
npm install pg

# Update backend to use PostgreSQL
# Create tables for:
# - tokens
# - whitelists
# - blacklists
# - liquidity_pools
# - liquidity_locks
```

### MongoDB
```bash
npm install mongodb

# Update backend to use MongoDB collections
```

### Redis (for caching)
```bash
npm install redis

# Use for caching RPC responses
```

## Security Checklist

### Before Deployment

- [ ] All environment variables set correctly
- [ ] API keys secured (not in code)
- [ ] CORS configured for production domain
- [ ] Rate limiting implemented
- [ ] Input validation on all endpoints
- [ ] File upload size limits set
- [ ] SQL injection protection (if using database)
- [ ] XSS protection enabled
- [ ] HTTPS enforced
- [ ] Security headers configured

### CORS Configuration

Update backend/src/index.js:
```javascript
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? 'https://yourdomain.com' 
    : 'http://localhost:3000',
  credentials: true
}));
```

### Rate Limiting

Add to backend:
```bash
npm install express-rate-limit
```

```javascript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

## SSL/HTTPS

Most platforms (Vercel, Netlify, Railway, Render) provide SSL automatically.

For custom domains:
- Obtain SSL certificate (Let's Encrypt recommended)
- Configure in your hosting platform
- Redirect HTTP to HTTPS

## Monitoring

### Recommended Tools
- **Sentry**: Error tracking
- **LogRocket**: Session replay
- **Datadog**: Performance monitoring
- **Uptime Robot**: Uptime monitoring

### Setup Sentry (Example)

```bash
# Frontend
npm install @sentry/react

# Backend
npm install @sentry/node
```

Add to your apps:
```javascript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: process.env.NODE_ENV,
});
```

## Performance Optimization

### Frontend
- Enable production build optimization
- Use CDN for static assets
- Enable gzip/brotli compression
- Implement code splitting
- Lazy load routes

### Backend
- Use caching (Redis)
- Connection pooling for databases
- Optimize RPC calls
- Implement request batching
- Use PM2 for process management

### PM2 Setup
```bash
npm install -g pm2

# Start backend with PM2
cd backend
pm2 start src/index.js --name token-creator-api

# Auto-restart on reboot
pm2 startup
pm2 save
```

## Backup Strategy

### Regular Backups
- Database (if using one)
- Uploaded files
- Configuration files
- Environment variables

### Automated Backups
Set up cron jobs or use platform backup features.

## Troubleshooting

### Common Issues

**Build fails**
- Check Node.js version (v18+ required)
- Clear node_modules and reinstall
- Check for dependency conflicts

**API not connecting**
- Verify VITE_API_URL is correct
- Check CORS settings
- Ensure backend is running
- Check network/firewall rules

**Transactions failing**
- Verify RPC endpoint is responding
- Check wallet has sufficient SOL
- Ensure correct network (devnet vs mainnet)
- Check Solana network status

**File uploads not working**
- Check file size limits
- Verify upload directory permissions
- Check multer configuration
- Ensure correct MIME types

## Scaling

### Horizontal Scaling
- Use load balancer
- Multiple backend instances
- Shared session storage (Redis)
- Distributed file storage (S3)

### Vertical Scaling
- Increase server resources
- Optimize database queries
- Implement caching
- Use faster RPC endpoints

## Post-Deployment

1. Test all features on production
2. Monitor error logs
3. Set up alerts for downtime
4. Regular security updates
5. Backup verification
6. Performance monitoring
7. User feedback collection

## Support

For deployment issues:
- Check documentation
- Review error logs
- Contact hosting platform support
- Community Discord/Telegram

---

Remember: Always test on Devnet before deploying features to Mainnet!
