const jwt = require('jsonwebtoken');
const { User } = require('./model'); // ✅ FIXED: Import User (not Users)

const tokenVerify = async (req, res, next) => {
  try {
    // Step 1: Extract token
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      console.error('❌ No Authorization header');
      return res.status(401).json({ error: 'No authorization header' });
    }
    
    const token = authHeader.split(' ')[1]; // ✅ FIXED: Changed from [24] to [1]
    
    if (!token) {
      console.error('❌ No token in Authorization header');
      return res.status(401).json({ error: 'Token missing' });
    }
    
    console.log('🔑 Token received (first 20 chars):', token.substring(0, 20) + '...');
    
    // Step 2: Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || process.env.SECRET_KEY);
    console.log('✅ Token decoded:', { id: decoded.id || decoded._id, role: decoded.role });
    
    // Step 3: Extract user ID
    const userId = decoded.id || decoded._id;
    
    if (!userId) {
      console.error('❌ No user ID in token payload:', decoded);
      return res.status(403).json({ error: 'Invalid token payload - no user ID' });
    }
    
    // Step 4: Find user in database
    console.log('🔍 Looking up user:', userId);
    req.user = await User.findById(userId); // ✅ FIXED: Using User (not Users)
    
    if (!req.user) {
      console.error('❌ User not found in database:', userId);
      return res.status(403).json({ error: 'User not found' });
    }
    
    console.log('✅ User found:', {
      id: req.user._id,
      username: req.user.username,
      role: req.user.role,
      isActive: req.user.isActive
    });
    
    // Step 5: Check if user is active
    if (req.user.isActive === false) {
      console.error('❌ User account is blocked:', userId);
      return res.status(403).json({ error: 'Account is blocked' });
    }
    
    console.log('✅ Token verification complete for:', req.user.username);
    next();
    
  } catch (err) {
    console.error('❌ Token verification error:', err.message);
    console.error('Stack:', err.stack);
    
    // Specific error handling
    if (err.name === 'TokenExpiredError') {
      return res.status(403).json({ 
        error: 'Token expired', 
        details: 'Please log in again' 
      });
    }
    
    if (err.name === 'JsonWebTokenError') {
      return res.status(403).json({ 
        error: 'Invalid token', 
        details: err.message 
      });
    }
    
    return res.status(403).json({ 
      error: 'Token verification failed', 
      details: err.message 
    });
  }
};

const roleVerify = (roles) => (req, res, next) => {
  try {
    if (!req.user) {
      console.error('❌ roleVerify: No user in request');
      return res.status(401).json({ error: 'Unauthorized: User not authenticated' });
    }
    
    if (!req.user.role) {
      console.error('❌ roleVerify: User has no role assigned:', req.user);
      return res.status(403).json({ error: 'Forbidden: No role assigned' });
    }
    
    if (!roles.includes(req.user.role)) {
      console.error(`❌ roleVerify: User role "${req.user.role}" not in allowed roles:`, roles);
      return res.status(403).json({ 
        error: 'Forbidden: Insufficient permissions',
        details: `Required roles: ${roles.join(', ')}`
      });
    }
    
    console.log(`✅ Role "${req.user.role}" authorized for:`, roles);
    next();
    
  } catch (err) {
    console.error('❌ roleVerify error:', err);
    return res.status(500).json({ error: 'Role verification failed' });
  }
};

module.exports = { tokenVerify, roleVerify };