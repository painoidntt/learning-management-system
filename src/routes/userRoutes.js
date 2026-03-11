const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middlewares/authMiddleware');
const checkRole = require('../middlewares/roleMiddleware');

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: API quản lý người dùng
 */

/**
 * @swagger
 * /users/all:
 *   get:
 *     summary: Danh sách toàn bộ người dùng (Chỉ Admin)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Danh sách người dùng
 *       403:
 *         description: Chỉ Admin mới có quyền xem danh sách người dùng
 *       500:
 *         description: Lỗi máy chủ khi truy xuất danh sách người dùng
 */
router.get('/all', auth, checkRole(['ADMIN']), userController.getAllUsers);

/**
 * @swagger
 * /users/profile/{userId}:
 *   get:
 *     summary: Xem thông tin chi tiết một người dùng
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Thông tin chi tiết người dùng
 *       404:
 *         description: Người dùng không tồn tại hoặc không có quyền xem thông tin này
 *       500:
 *         description: Lỗi máy chủ khi truy xuất thông tin người dùng
 */
router.get('/profile/:userId', auth, userController.getUserById);

/**
 * @swagger
 * /users/update/{userId}:
 *   patch:
 *     summary: Cập nhật thông tin (Chính chủ hoặc Admin)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: Cập nhật tài khoản thành công
 *       403:
 *         description: Không có quyền cập nhật tài khoản này
 *       400:
 *         description: Email đã tồn tại
 *       500:
 *         description: Lỗi máy chủ khi cập nhật thông tin
 */
router.patch('/update/:userId', auth, userController.updateUser);

/**
 * @swagger
 * /users/delete/{userId}:
 *   delete:
 *     summary: Xóa tài khoản (Chính chủ hoặc Admin)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Bye bye
 *       403:
 *         description: Không có quyền xóa tài khoản này
 *       400:
 *         description: Admin không được tự xóa chính mình
 *       500:
 *         description: Lỗi máy chủ khi xóa tài khoản
 */
router.delete('/delete/:userId', auth, userController.deleteUser);

module.exports = router;