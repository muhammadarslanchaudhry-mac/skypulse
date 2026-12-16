const User = require('../models/User');
const { signToken } = require('../middleware/auth');

const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  passportNumber: user.passportNumber,
  role: user.role,
});

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone, passportNumber } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      phone: phone || '',
      passportNumber: passportNumber || '',
      role: 'customer',
    });

    const token = signToken(user);
    res.status(201).json({ token, user: formatUserResponse(user) });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user);
    res.json({ token, user: formatUserResponse(user) });
  } catch (err) {
    next(err);
  }
};

exports.getProfile = async (req, res) => {
  res.json({ user: formatUserResponse(req.user) });
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, passportNumber } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      {
        ...(name !== undefined && { name }),
        ...(phone !== undefined && { phone }),
        ...(passportNumber !== undefined && { passportNumber }),
      },
      { new: true, runValidators: true }
    );

    res.json({ user: formatUserResponse(updated) });
  } catch (err) {
    next(err);
  }
};
