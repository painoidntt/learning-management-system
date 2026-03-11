const prisma = require('../config/prisma');

const assignmentController = {
  getAssignmentsByCourse: async (req, res) => {
    try {
      const courseId = parseInt(req.params.courseId);

      const userId = req.user.id;

      const course = await prisma.course.findUnique({
        where: { id: courseId },
        include: { 
            enrollments:{
                where: { userId: userId }
            }
        }
      });

      if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học" });

      if (req.user.role !== 'ADMIN' && course.instructorId !== userId && course.enrollments.length === 0) {
        return res.status(403).json({ message: "Bạn không có quyền xem bài tập của khóa học này" });
      }

      const assignments = await prisma.assignment.findMany({
        where: { courseId: courseId },
        include: { _count: { select: { submissions: true } } }
      });

      res.json(assignments);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  getStudentSubmissions: async (req, res) => {
    try {
      const assignmentId = parseInt(req.params.assignmentId);

      const assignment = await prisma.assignment.findUnique({
        where: { id: assignmentId },
        include: { course: true }
      });

      if (!assignment) return res.status(404).json({ message: "Không tìm thấy bài tập" });

      const course = assignment.course;

      const instructorId = req.user.id;

      if (req.user.role !== 'ADMIN' && course.instructorId !== instructorId) {
        return res.status(403).json({ message: "Bạn không có quyền xem bài nộp của bài tập này" });
      }

      const submissions = await prisma.assignmentSubmission.findMany({
        where: { assignmentId: assignmentId },
        include: { 
          student: { select: { id: true, fullName: true, email: true } } 
        }
      });
      res.json(submissions);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  getMyAssignments: async (req, res) => {
    try {
      const studentId = req.user.id;

      const myTasks = await prisma.assignmentSubmission.findMany({
        where: { studentId },
        include: {
          assignment: {
            include: { course: { select: { title: true } } }
          }
        }
      });
      res.json(myTasks);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  createAssignment: async (req, res) => {
    try {
      const { title, description, courseId } = req.body;
      
      const instructorId = req.user.id;

      const course = await prisma.course.findUnique({
        where: { id: parseInt(courseId) },
        include: { enrollments: true } 
      });

      if (!course) return res.status(404).json({ message: "Khóa học không tồn tại" });

      if (req.user.role !== 'ADMIN' && course.instructorId !== instructorId) {
        return res.status(403).json({ message: "Bạn không có quyền giao bài tập cho khóa này" });
      }

      const newAssignment = await prisma.$transaction(async (tx) => {
        const assignment = await tx.assignment.create({
          data: { title, description, courseId: parseInt(courseId) }
        });

        if (course.enrollments.length > 0) {
          const submissionData = course.enrollments.map(enroll => ({
            studentId: enroll.userId,
            assignmentId: assignment.id,
            status: 'PENDING',
            content: "" 
          }));

          await tx.assignmentSubmission.createMany({
            data: submissionData
          });
        }
        return assignment;
      });

      res.status(201).json({ message: "Đã giao bài tập cho cả lớp", data: newAssignment });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  gradeSubmission: async (req, res) => {
    try {
      const submissionId = parseInt(req.params.submissionId);
      const instructorId = req.user.id;
      
      const submission = await prisma.assignmentSubmission.findUnique({
        where: { id: submissionId },
        include: {
          assignment: {
            include: { course: true }
          }
        }
      });

      if (!submission) return res.status(404).json({ message: "Không tìm thấy bài nộp" });

      const course = submission.assignment.course;

      if (req.user.role !== 'ADMIN' && course.instructorId !== instructorId) {
        return res.status(403).json({ message: "Bạn không có quyền chấm điểm bài tập này" });
      }

      if (!submission || submission.status !== 'SUBMITTED') {
        return res.status(400).json({ message: "Chỉ có thể chấm điểm những bài đã nộp (SUBMITTED)" });
      }

      const graded = await prisma.assignmentSubmission.update({
        where: { id: submissionId },
        data: { status: 'GRADED' }
      });

      res.json({ message: "Đã chấm điểm thành công", data: graded });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  updateAssignment: async (req, res) => {
    try {
      const assignmentId = parseInt(req.params.assignmentId);

      const instructorId = req.user.id;

      const assignment = await prisma.assignment.findUnique({
        where: { id: assignmentId },
        include: { course: true }
      });

      if (!assignment) return res.status(404).json({ message: "Không tìm thấy bài tập" });

      const course = assignment.course;

      if (req.user.role !== 'ADMIN' && course.instructorId !== instructorId) {
        return res.status(403).json({ message: "Bạn không có quyền sửa bài tập của khóa học này" });
      }

      const submittedCount = await prisma.assignmentSubmission.count({
        where: { assignmentId: parseInt(assignmentId), status: { in: ['SUBMITTED', 'GRADED'] } }
      });

      if (submittedCount > 0) {
        return res.status(400).json({ message: "Không thể sửa vì đã có học sinh nộp bài" });
      }

      const updated = await prisma.assignment.update({
        where: { id: assignmentId },
        data: req.body
      });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  submitAssignment: async (req, res) => {
    try {
      const submissionId  = parseInt(req.params.submissionId); 
      const { content } = req.body;        
      const studentId = req.user.id;

      const submission = await prisma.assignmentSubmission.findUnique({
        where: { id: submissionId }
      });

      if (!submission) {
        return res.status(404).json({ message: "Không tìm thấy bản ghi nộp bài" });
      }

      if (submission.studentId !== studentId) {
        return res.status(403).json({ message: "Bạn không có quyền nộp bài cho tài khoản khác" });
      }

      if (submission.status === 'GRADED') {
        return res.status(400).json({ message: "Bài tập đã được chấm điểm, không thể chỉnh sửa" });
      }

      const updatedSubmission = await prisma.assignmentSubmission.update({
        where: { id: submissionId },
        data: {
          content: content,
          status: 'SUBMITTED',
          submittedAt: new Date() 
        }
      });

      res.json({
        message: "Nộp bài thành công!",
        data: updatedSubmission
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  deleteAssignment: async (req, res) => {
    try {
      const assignmentId = parseInt(req.params.assignmentId);

      const instructorId = req.user.id;

      const assignment = await prisma.assignment.findUnique({
        where: { id: assignmentId },
        include: { course: true }
      });

      if (!assignment) return res.status(404).json({ message: "Không tìm thấy bài tập" });

      const course = assignment.course;

      if (req.user.role !== 'ADMIN' && course.instructorId !== instructorId) {
        return res.status(403).json({ message: "Bạn không có quyền xóa bài tập của khóa học này" });
      }

      await prisma.assignment.delete({ where: { id: assignmentId } });

      res.json({ message: "Xóa bài tập thành công" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};

module.exports = assignmentController;