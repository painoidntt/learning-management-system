const express = require('express');
const router = express.Router();
const lessonController = require('../controllers/lessonController');
const auth = require('../middlewares/authMiddleware');
const checkRole = require('../middlewares/roleMiddleware');

/**
 * @swagger
 * tags:
 *   name: Lessons
 *   description: Quản lý bài học
 */

/**
 * @swagger
 * /lessons/all/{courseId}:
 *   get:
 *     summary: Lấy tất cả bài học của một khóa học cụ thể
 *     tags: [Lessons]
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
 *         description: Danh sách bài học của khóa học
 *       404:
 *         description: Không tìm thấy khóa học
 *       500:
 *         description: Lỗi server   
 */
router.get('/all/:courseId', auth, lessonController.getLessonsByCourse);

/**
 * @swagger
 * /lessons/create:
 *   post:
 *     summary: Thêm bài học mới vào khóa học
 *     tags: [Lessons]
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
 *               - content
 *               - courseId
 *             properties:
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *               courseId:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Tạo bài học thành công
 *       403:
 *         description: Bạn không có quyền thêm bài học vào khóa học này
 *       404:
 *         description: Không tìm thấy khóa học
 *       500:
 *         description: Lỗi server
 */
router.post('/create', auth, checkRole(['INSTRUCTOR', 'ADMIN']), lessonController.createLesson);

/**
 * @swagger
 * /lessons/update/{courseId}/{lessonId}:
 *   patch:
 *     summary: Cập nhật thông tin bài học (Giảng viên/Admin)
 *     tags: [Lessons]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: lessonId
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
 *               content:
 *                 type: string
 *     responses:
 *       200:
 *         description: Cập nhật thành công
 *       403:
 *         description: Bạn không có quyền sửa bài học của khóa học này
 *       404:
 *         description: Không tìm thấy khóa học hoặc bài học
 *       500:
 *         description: Lỗi server
 */
router.patch('/update/:courseId/:lessonId', auth, checkRole(['INSTRUCTOR', 'ADMIN']), lessonController.updateLesson);

/**
 * @swagger
 * /lessons/delete/{courseId}/{lessonId}:
 *   delete:
 *     summary: Xóa bài học khỏi khóa học (Giảng viên/Admin)
 *     tags: [Lessons]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: lessonId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Xóa bài học thành công
 *       403:
 *         description: Bạn không có quyền xóa bài học của khóa học này
 *       404:
 *         description: Không tìm thấy khóa học hoặc bài học
 *       500:
 *         description: Lỗi server
 */
router.delete('/delete/:courseId/:lessonId', auth, checkRole(['INSTRUCTOR', 'ADMIN']), lessonController.deleteLesson);

module.exports = router;