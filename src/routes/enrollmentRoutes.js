const express = require('express');
const router = express.Router();
const enrollmentController = require('../controllers/enrollmentController');
const auth = require('../middlewares/authMiddleware');
const checkRole = require('../middlewares/roleMiddleware');

/**
 * @swagger
 * tags:
 *   name: Enrollments
 *   description: Quản lý đăng ký khóa học
 */

/**
 * @swagger
 * /enrollments/my-students/{courseId}:
 *   get:
 *     summary: Xem danh sách học sinh đã đăng ký khóa học của tôi (Chỉ Giảng viên/Admin)
 *     tags: [Enrollments]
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
 *         description: Danh sách học sinh đã đăng ký khóa học
 *       403:
 *         description: Bạn không có quyền xem danh sách học sinh của khóa học này
 *       404:
 *         description: Khóa học không tồn tại
 *       500:
 *         description: Lỗi server
 */
router.get('/my-students/:courseId', auth, checkRole(['INSTRUCTOR', 'ADMIN']), enrollmentController.getMyStudents);

/**
 * @swagger
 * /enrollments/my-courses:
 *   get:
 *     summary: Xem danh sách khóa học tôi đã tham gia
 *     tags: [Enrollments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Danh sách khóa học đã đăng ký
 *       500:
 *         description: Lỗi server
 */
router.get('/my-courses', auth, checkRole(['STUDENT']), enrollmentController.getMyEnrollments);

/**
 * @swagger
 * /enrollments/join/{courseId}:
 *   post:
 *     summary: Đăng ký tham gia khóa học (Chỉ Học sinh)
 *     tags: [Enrollments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       201:
 *         description: Đăng ký khóa học thành công
 *       400:
 *         description: Bạn đã đăng ký khóa học này rồi hoặc dữ liệu không hợp lệ
 *       404:
 *         description: Khóa học không tồn tại
 *       500:
 *         description: Lỗi server
 */
router.post('/join/:courseId', auth, checkRole(['STUDENT']), enrollmentController.enrollCourse);

/**
 * @swagger
 * /enrollments/leave/{courseId}:
 *   delete:
 *     summary: Học sinh tự rời khóa học
 *     tags: [Enrollments]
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
 *         description: Rời khóa học thành công
 *       400:
 *         description: Bạn chưa đăng ký khóa học này hoặc dữ liệu không hợp lệ
 *       404:
 *         description: Khóa học không tồn tại
 *       500:
 *         description: Lỗi server
 */
router.delete('/leave/:courseId', auth, checkRole(['STUDENT']), enrollmentController.unenrollCourse);

/**
 * @swagger
 * /enrollments/remove/{courseId}/{studentId}:
 *   delete:
 *     summary: Giảng viên xóa học sinh khỏi khóa học
 *     tags: [Enrollments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Xóa học sinh khỏi khóa học thành công
 *       403:
 *         description: Bạn không có quyền quản lý học sinh ở khóa học này
 *       404:
 *         description: Khóa học không tồn tại hoặc học sinh này không có trong lớp
 *       500:
 *         description: Lỗi server
 */
router.delete('/remove/:courseId/:studentId', auth, checkRole(['INSTRUCTOR', 'ADMIN']), enrollmentController.removeStudent);

module.exports = router;