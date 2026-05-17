import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post('/api/confirm-order', (req, res) => {
    const { email, orderId, total, items, location } = req.body;
    
    // In a real app, you would use a service like Resend, SendGrid, or nodemailer here.
    // For this example, we'll log it and return a success message.
    console.log(`[EMAIL SIMULATION] Sending confirmation to ${email}`);
    console.log(`Order ID: ${orderId}`);
    console.log(`Total: ${total}`);
    console.log(`Items: ${JSON.stringify(items)}`);
    console.log(`Delivery to: ${location}`);

    // Mock success
    res.json({ 
      success: true, 
      message: 'Confirmation email queued successfully.',
      deliveryTimeline: 'Expected arrival in Port Harcourt within 4-6 hours.'
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
