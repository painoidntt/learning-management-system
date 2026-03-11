const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const auth = require('../middlewares/authMiddleware');
const checkRole = require('../middlewares/roleMiddleware');

/**
 * @swagger
 * tags:
 *   name: Courses
 *   description: Quản lý khóa học
 */

/**
 * @swagger
 * /courses/all:
 *   get:
 *     summary: Lấy danh sách tất cả khóa học
 *     tags: [Courses]
 *     responses:
 *       200:
 *         description: Danh sách khóa học
 *       500:
 *         description: Lỗi máy chủ khi truy xuất danh sách khóa học
 */
router.get('/all', courseController.getAllCourses);

/**
 * @swagger
 * /courses/detail/{courseId}:
 *   get:
 *     summary: Xem chi tiết một khóa học
 *     tags: [Courses]
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Thông tin chi tiết khóa học
 *       404:
 *         description: Không tìm thấy khóa học
 */
router.get('/detail/:courseId', courseController.getCourseById);

/**
 * @swagger
 * /courses/create:
 *   post:
 *     summary: Tạo khóa học mới (Giảng viên/Admin)
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Khóa học lập trình Node.js"
 *               description:
 *                 type: string
 *                 example: "Học cách xây dựng API với Node.js và Express"
 *     responses:
 *       201:
 *         description: Tạo thành công
 */
router.post('/create', auth, checkRole(['INSTRUCTOR', 'ADMIN']), courseController.createCourse);

/**
 * @swagger
 * /courses/update/{courseId}:
 *   patch:
 *     summary: Cập nhật thông tin khóa học
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Cập nhật thành công
 *       403:
 *         description: Không có quyền sửa khóa học này
 *       404:
 *         description: Không tìm thấy khóa học
 *       500:
 *         description: Lỗi máy chủ khi cập nhật khóa học
 */
router.patch('/update/:courseId', auth, checkRole(['INSTRUCTOR', 'ADMIN']), courseController.updateCourse);

/**
 * @swagger
 * /courses/delete/{courseId}:
 *   delete:
 *     summary: Xóa khóa học
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Xóa thành công
 *       403:
 *         description: Không có quyền xóa khóa học này
 *       404:
 *         description: Không tìm thấy khóa học
 *       500:
 *         description: Lỗi máy chủ khi xóa khóa học
 */
router.delete('/delete/:courseId', auth, checkRole(['INSTRUCTOR', 'ADMIN']), courseController.deleteCourse);

module.exports = router;