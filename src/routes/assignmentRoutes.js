const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const auth = require('../middlewares/authMiddleware');
const checkRole = require('../middlewares/roleMiddleware');

/**
 * @swagger
 * tags:
 *   name: Assignments
 *   description: Quản lý bài tập và nộp bài (Học tập & Chấm điểm)
 */

/**
 * @swagger
 * /assignments/course/{courseId}:
 *   get:
 *     summary: Xem danh sách các bài tập đã giao trong một khóa học
 *     tags: [Assignments]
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
 *         description: Danh sách bài tập
 *       403:
 *         description: Bạn không có quyền xem bài tập của khóa học này
 *       404:
 *         description: Khóa học không tồn tại
 *       500:
 *         description: Lỗi server
 */
router.get('/course/:courseId', auth, checkRole(['STUDENT','INSTRUCTOR', 'ADMIN']), assignmentController.getAssignmentsByCourse);

/**
 * @swagger
 * /assignments/submissions/{assignmentId}:
 *   get:
 *     summary: Xem danh sách trạng thái nộp bài của toàn bộ học sinh trong một bài tập
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: assignmentId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Danh sách bài nộp và trạng thái (PENDING, SUBMITTED, GRADED)
 *       403:
 *         description: Bạn không có quyền xem bài nộp của bài tập này
 *       404:
 *         description: Không tìm thấy bài tập
 *       500:
 *         description: Lỗi server 
 */
router.get('/submissions/:assignmentId', auth, checkRole(['INSTRUCTOR', 'ADMIN']), assignmentController.getStudentSubmissions);

/**
 * @swagger
 * /assignments/my-tasks:
 *   get:
 *     summary: Học sinh xem danh sách tất cả bài tập cần làm và trạng thái cá nhân
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Trả về danh sách bài tập kèm trạng thái PENDING/SUBMITTED/GRADED
 *       403:
 *         description: Chỉ học sinh mới có thể xem bài tập của mình
 *       500:
 *         description: Lỗi server
 */
router.get('/my-tasks', auth, checkRole(['STUDENT']), assignmentController.getMyAssignments);

/**
 * @swagger
 * /assignments/create:
 *   post:
 *     summary: Giao bài tập mới (Tự động tạo bản ghi PENDING cho toàn bộ học sinh trong khóa)
 *     tags: [Assignments]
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
 *               - courseId
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               courseId:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Giao bài thành công
 *       403:
 *         description: Bạn không có quyền giao bài tập cho khóa này
 *       404:
 *         description: Khóa học không tồn tại
 *       500:
 *         description: Lỗi server
 */
router.post('/create', auth, checkRole(['INSTRUCTOR', 'ADMIN']), assignmentController.createAssignment);

/**
 * @swagger
 * /assignments/grade/{submissionId}:
 *   patch:
 *     summary: Chấm điểm bài tập (Chuyển trạng thái từ SUBMITTED sang GRADED)
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: submissionId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Đã chấm điểm thành công
 *       400:
 *         description: Bài tập chưa được nộp hoặc ID không hợp lệ
 *       403:
 *         description: Bạn không có quyền chấm điểm bài tập này
 *       404:
 *         description: Không tìm thấy bài nộp
 *       500:
 *         description: Lỗi server
 */
router.patch('/grade/:submissionId', auth, checkRole(['INSTRUCTOR', 'ADMIN']), assignmentController.gradeSubmission);

/**
 * @swagger
 * /assignments/update/{assignmentId}:
 *   patch:
 *     summary: Cập nhật nội dung bài tập (Chỉ cho phép nếu CHƯA có học sinh nào nộp bài)
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: assignmentId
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
 *       400:
 *         description: Không thể cập nhật vì đã có học sinh nộp bài
 *       403:
 *         description: Bạn không có quyền sửa bài tập của khóa học này
 *       404:
 *         description: Không tìm thấy bài tập
 *       500:
 *         description: Lỗi server
 */
router.patch('/update/:assignmentId', auth, checkRole(['INSTRUCTOR', 'ADMIN']), assignmentController.updateAssignment);

/**
 * @swagger
 * /assignments/submit/{submissionId}:
 *   patch:
 *     summary: Học sinh nộp bài làm (Chuyển từ PENDING sang SUBMITTED)
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: submissionId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               content:
 *                 type: string
 *                 description: Nội dung bài làm (ví dụ link Google Drive hoặc nội dung văn bản)
 *     responses:
 *       200:
 *         description: Nộp bài thành công
 *       400:
 *         description: Bài tập đã được nộp hoặc ID không hợp lệ
 *       403:
 *         description: Chỉ học sinh mới có thể nộp bài tập
 *       404:
 *         description: Không tìm thấy bài nộp
 *       500:
 *         description: Lỗi server
 */
router.patch('/submit/:submissionId', auth, checkRole(['STUDENT']), assignmentController.submitAssignment);

/**
 * @swagger
 * /assignments/delete/{assignmentId}:
 *   delete:
 *     summary: Xóa bài tập
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: assignmentId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Xóa bài tập thành công
 *       403:
 *         description: Bạn không có quyền xóa bài tập của khóa học này
 *       404:
 *         description: Không tìm thấy bài tập
 *       500:
 *         description: Lỗi server
 */
router.delete('/delete/:assignmentId', auth, checkRole(['INSTRUCTOR', 'ADMIN']), assignmentController.deleteAssignment);

module.exports = router;