import { Router } from 'express';
// Fix: Use `import type` to ensure correct type resolution for Express Response and custom AuthenticatedRequest.
import type { Response } from 'express';
import { protect } from './auth.middleware';
import type { AuthenticatedRequest } from './types';
import { User } from './models/user.model';

const router = Router();

// @route   GET api/profile
// @desc    Get current user's profile
// @access  Private
router.get('/', protect, async (req: AuthenticatedRequest, res: Response) => {
  try {
    // The user's ID is attached to the request by the `protect` middleware
    const user = await User.findById(req.user?.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err: any) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

export default router;
