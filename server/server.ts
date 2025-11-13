import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

dotenv.config({ path: path.resolve(__dirname, '.env') });
const fetch = require('node-fetch');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key-for-development';

app.use(cors({ origin: FRONTEND_URL }));
app.use(express.json());

const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; role: string };
        (req as any).user = decoded;
        next();
    } catch (error) {
        res.status(403).json({ error: 'Invalid token' });
    }
};

const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;
    if (user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }
    next();
};

async function seedUsers() {
    const hashedPassword = await bcrypt.hash('password123', 10);
    const adminExists = await prisma.user.findUnique({ where: { email: 'admin@example.com' } });

    if (!adminExists) {
        await prisma.user.createMany({
            data: [
                {
                    id: '1',
                    email: 'user@example.com',
                    name: 'Andrei User',
                    role: 'user',
                    passwordHash: hashedPassword
                },
                {
                    id: '2',
                    email: 'admin@example.com',
                    name: 'Admin User',
                    role: 'admin',
                    passwordHash: hashedPassword
                },
            ],
            skipDuplicates: true,
        });
        console.log('Users seeded successfully');
    }
}

app.get('/', (req: Request, res: Response) => {
    res.json({ message: 'ShopHub API is running', status: 'ok' });
});

app.post('/api/auth/login', async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    const passwordMatch = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatch) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1h' });

    res.json({
        token,
        user: { id: user.id, email: user.email, name: user.name, role: user.role }
    });
});

app.get('/api/products', async (req: Request, res: Response) => {
    try {
        const products = await prisma.product.findMany({
            orderBy: { createdAt: 'desc' },
        });
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

app.post('/api/products', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    const { name, description, price, image, category, inventory } = req.body;

    if (!name || !price || inventory === undefined) {
        return res.status(400).json({ error: 'Missing required fields: name, price, inventory' });
    }

    try {
        const newProduct = await prisma.product.create({
            data: {
                name,
                description: description || null,
                price: parseFloat(price),
                image: image || null,
                category: category || null,
                inventory: parseInt(inventory),
            },
        });
        res.status(201).json(newProduct);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create product' });
    }
});

app.put('/api/products/:id', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;
    const { name, description, price, image, category, inventory } = req.body;

    try {
        const updatedProduct = await prisma.product.update({
            where: { id },
            data: {
                name,
                description,
                price: price ? parseFloat(price) : undefined,
                image,
                category,
                inventory: inventory !== undefined ? parseInt(inventory) : undefined,
            },
        });
        res.json(updatedProduct);
    } catch (error: any) {
        if (error.code === 'P2025') {
            res.status(404).json({ error: `Product with ID ${id} not found.` });
        } else {
            res.status(500).json({ error: 'Failed to update product' });
        }
    }
});

app.delete('/api/products/:id', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        await prisma.product.delete({
            where: { id },
        });
        res.status(204).send();
    } catch (error: any) {
        if (error.code === 'P2025') {
            res.status(404).json({ error: `Product with ID ${id} not found.` });
        } else {
            res.status(500).json({ error: 'Failed to delete product' });
        }
    }
});

app.get('/api/currency/rates', async (req: Request, res: Response) => {
    const EXTERNAL_API_URL = 'https://api.exchangerate-api.com/v4/latest/USD';

    try {
        const response = await fetch(EXTERNAL_API_URL);
        
        if (!response.ok) {
            return res.status(response.status).json({ error: 'Failed to fetch rates from external API' });
        }

        const data = await response.json();
        
        res.json({ rates: data.rates, base: data.base, date: data.date });

    } catch (error) {
        console.error('External API fetch error:', error);
        res.status(500).json({ error: 'Internal server error while fetching external data' });
    }
});


app.get('/api/user/profile', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});


app.put('/api/user/profile', authenticateToken, async (req: Request, res: Response) => {
  const userId = (req as any).user.userId;
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser && existingUser.id !== userId) {
      return res.status(400).json({ error: 'Email already in use' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { name, email },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

app.get('/api/orders', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    
    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
                image: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(orders);
  } catch (error) {
    console.error('Failed to fetch orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

app.post('/api/orders', authenticateToken, async (req: Request, res: Response) => {
  const userId = (req as any).user.userId;
  const { items, total } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'Order must contain at least one item' });
  }

  try {
    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId }
      });

      if (!product) {
        return res.status(404).json({ error: `Product not found` });
      }

      if (product.inventory < item.quantity) {
        return res.status(400).json({ 
          error: `Insufficient stock for ${product.name}. Available: ${product.inventory}, Requested: ${item.quantity}` 
        });
      }
    }

    const order = await prisma.$transaction(async (tx: any) => {
      const newOrder = await tx.order.create({
        data: {
          userId,
          total,
          status: ['pending', 'shipped', 'delivered'][Math.floor(Math.random() * 3)],
          items: {
            create: items.map((item: any) => ({
              productId: item.productId,
              quantity: item.quantity,
            })),
          },
        },
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  price: true,
                  image: true,
                },
              },
            },
          },
        },
      });

      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            inventory: {
              decrement: item.quantity,
            },
          },
        });
      }

      return newOrder;
    });

    res.status(201).json(order);
  } catch (error) {
    console.error('Failed to create order:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

async function main() {
    await seedUsers();

    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
}

main().catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
});