import { Router } from 'express';
// Fix: Use `import type` to ensure correct type resolution for Express Request and Response objects.
import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from './models/user.model';

const router = Router();

const generateToken = (id: string, name: string, email: string) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
  return jwt.sign({ id, name, email }, secret, { expiresIn: '1d' });
};

// @route   POST api/auth/register
// @desc    Register a new user
router.post('/register', async (req: Request, res: Response) => {
  const { name, email, password } = req.body;

  try {
    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ msg: 'User already exists' });
    }

    // Create a new user instance
    user = new User({
      name,
      email,
      password,
    });

    // Save the user (password will be hashed by the pre-save hook in the model)
    await user.save();

    // Fix: Use `user._id.toString()` instead of `user.id` to prevent TypeScript errors, as the `id` virtual may not be in the type definitions.
    // Generate and return JWT
    const token = generateToken(user._id.toString(), user.name, user.email);
    res.status(201).json({ token });

  } catch (err: any) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});


// @route   POST api/auth/login
// @desc    Authenticate user & get token
router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    // Check if user exists, and select the password field
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }
    
    // Compare password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    // Fix: Use `user._id.toString()` instead of `user.id` to prevent TypeScript errors, as the `id` virtual may not be in the type definitions.
    // Generate and return JWT
    const token = generateToken(user._id.toString(), user.name, user.email);
    res.json({ token });

  } catch (err: any) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

export default router;
