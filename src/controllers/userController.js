const prisma = require('../config/prisma');

const userController = {
  getAllUsers: async (req, res) => {
    try {
      const users = await prisma.user.findMany({
        select: { id: true, fullName: true, email: true, role: true, createdAt: true }
      });

      res.json(users);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  getUserById: async (req, res) => {
    try {
      const targetId = parseInt(req.params.userId);

      const user = await prisma.user.findUnique({
        where: { id: targetId },
        select: { id: true, fullName: true, email: true, role: true }
      });

      if (!user || (user.role === 'ADMIN' && req.user.role !== 'ADMIN')) {
        return res.status(404).json({ message: "Người dùng không tồn tại" });
       }

      res.json(user);

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  updateUser: async (req, res) => {
    try {
      const targetId = parseInt(req.params.userId);
      const requester = req.user; 

      if (requester.role !== 'ADMIN' && requester.id !== targetId) {
        return res.status(403).json({ message: "Bạn không có quyền cập nhật tài khoản này" });
      }

      const { fullName, email } = req.body;

      const updatedUser = await prisma.user.update({
        where: { id: targetId },
        data: req.body
      });

      const { password, ...result } = updatedUser;

      res.json({ message: "Cập nhật thành công", user: result });
    } catch (error) {
      if (error.code === 'P2002') {
         return res.status(400).json({ message: "Email này đã được sử dụng" });
      }
      res.status(500).json({ error: "Lỗi máy chủ khi cập nhật thông tin" });
    }
  },

  deleteUser: async (req, res) => {
    try {
      const targetId = parseInt(req.params.userId);
      const requester = req.user;

      if (requester.role !== 'ADMIN' && requester.id !== targetId) {
        return res.status(403).json({ message: "Bạn không có quyền xóa tài khoản này" });
      }

      if (requester.id === targetId && requester.role === 'ADMIN') {
        return res.status(400).json({ message: "Tài khoản Admin không được tự xóa chính mình. Hãy dùng một tài khoản Admin khác để thực hiện." });
      }

      await prisma.user.delete({ where: { id: targetId } });

      res.json({ message: "Xóa người dùng thành công" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = userController;