const prisma = require('../config/prisma');

const enrollmentController = {
  getMyStudents: async (req, res) => {
    try {
      const courseId = parseInt(req.params.courseId);

      const instructorId = req.user.id;
      
      const course = await prisma.course.findUnique({
        where: { id: courseId }
      });

      if (!course) return res.status(404).json({ message: "Khóa học không tồn tại" });

      if (req.user.role !== 'ADMIN' && course.instructorId !== instructorId) {
        return res.status(403).json({ message: "Bạn không có quyền xem danh sách học sinh của khóa học này" });
      }

      const students = await prisma.enrollment.findMany({
        where: { courseId: courseId },
        include: {
          user: {
            select: { fullName: true, email: true }
          }
        }
      });

      res.json(students);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  getMyEnrollments: async (req, res) => {
    try {
      const enrollments = await prisma.enrollment.findMany({
        where: { userId: req.user.id },
        include: {
          course: {
            select: { title: true, instructor: { select: { fullName: true } } }
          }
        }
      });

      res.json(enrollments);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  enrollCourse: async (req, res) => {
    try {
      const courseId = parseInt(req.params.courseId);

      const userId = req.user.id; 

      const course = await prisma.course.findUnique({
        where: { id: courseId }
      });

      if (!course) return res.status(404).json({ message: "Khóa học không tồn tại" });
      
      const existingEnrollment = await prisma.enrollment.findUnique({
        where: {
          userId_courseId: { userId, courseId: parseInt(courseId) }
        }
      });

      if (existingEnrollment) {
        return res.status(400).json({ message: "Bạn đã đăng ký khóa học này rồi" });
      }

      const enrollment = await prisma.enrollment.create({
        data: {
          userId,
          courseId: parseInt(courseId)
        }
      });

      res.status(201).json({ message: "Đăng ký khóa học thành công", enrollment });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  unenrollCourse: async (req, res) => {
    try {
      const { courseId } = req.params;

      const userId = req.user.id;

      await prisma.enrollment.delete({
        where: {
          userId_courseId: { 
            userId, 
            courseId: parseInt(courseId) 
          }
        }
      });

      res.json({ message: "Bạn đã rời khỏi khóa học thành công" });
    } catch (error) {
      if (error.code === 'P2025') return res.status(404).json({ message: "Bạn chưa đăng ký khóa học này" });
      res.status(500).json({ error: error.message });
    }
  },

  removeStudent: async (req, res) => {
    try {
      const { courseId, studentId } = req.params;

      const instructorId = req.user.id;

      const course = await prisma.course.findUnique({
        where: { id: parseInt(courseId) }
      });

      if (!course) return res.status(404).json({ message: "Khóa học không tồn tại" });

      if (req.user.role !== 'ADMIN' && course.instructorId !== instructorId) {
        return res.status(403).json({ message: "Bạn không có quyền quản lý học sinh ở khóa học này" });
      }

      await prisma.enrollment.delete({
        where: {
          userId_courseId: { 
            userId: parseInt(studentId), 
            courseId: parseInt(courseId) 
          }
        }
      });

      res.json({ message: "Đã xóa học sinh ra khỏi khóa học" });
    } catch (error) {
      if (error.code === 'P2025') return res.status(404).json({ message: "Học sinh này không có trong lớp" });
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = enrollmentController;