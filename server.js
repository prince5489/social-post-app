// The existing Render service starts from the repository root.
// Use fresh production settings so a redeploy cannot reuse the old credentials.
if (process.env.RENDER) {
  process.env.MONGO_URI = process.env.ATLAS_URI || '';
  process.env.JWT_SECRET = process.env.SESSION_SECRET || '';
  process.env.CLIENT_ORIGIN ||= 'https://social-post-app-555c.vercel.app';
}
require('./backend/server').start();
