const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: "Vui lòng đăng nhập để truy cập" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 3. Gán thông tin user vào request object
    req.user = decoded; 
    next(); // Cho phép đi tiếp
  } catch (error) {
    return res.status(403).json({ message: "Token không hợp lệ hoặc đã hết hạn" });
  }
};

module.exports = authMiddleware;