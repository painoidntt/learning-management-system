const prisma = require('../config/prisma');

const lessonController = {
  getLessonsByCourse: async (req, res) => {
    try {
      const courseId  = parseInt(req.params.courseId);

      const userId = req.user.id;

      const course = await prisma.course.findUnique({
        where: { id: courseId },
          include: {
            enrollments: {
              where: { userId: userId } 
            }
          }
      });

      if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học" });

      if (req.user.role !== 'ADMIN' && course.instructorId !== userId && course.enrollments.length === 0) {
        return res.status(403).json({ message: "Bạn không có quyền xem bài học của khóa học này" });
      }

      const lessons = await prisma.lesson.findMany({
        where: { courseId: courseId }
      });

      res.json(lessons);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  createLesson: async (req, res) => {
    try {
      const { title, content, courseId } = req.body;

      const instructorId = req.user.id;

      const course = await prisma.course.findUnique({
        where: { id: parseInt(courseId) }
      });

      if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học" });

      if (req.user.role !== 'ADMIN' && course.instructorId !== instructorId) {
        return res.status(403).json({ message: "Bạn không có quyền thêm bài học vào khóa học này" });
      }

      const lesson = await prisma.lesson.create({
        data: {
          title,
          content,
          courseId: parseInt(courseId)
        }
      });

      res.status(201).json(lesson);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  updateLesson: async (req, res) => {
    try {
        const { courseId, lessonId } = req.params;

        const instructorId = req.user.id;

        const course = await prisma.course.findUnique({
            where: { id: parseInt(courseId) }
        });

        if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học" });

        if (req.user.role !== 'ADMIN' && course.instructorId !== instructorId) {
            return res.status(403).json({ message: "Bạn không có quyền sửa bài học của khóa học này" });
        }

        const updatedLesson = await prisma.lesson.update({
            where: { id: parseInt(lessonId) },
            data: req.body 
        });

        res.json({message: "Cập nhật thành công", data: updatedLesson });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
  },

  deleteLesson: async (req, res) => {
    try {
        const { courseId, lessonId } = req.params;

        const instructorId = req.user.id;

        const course = await prisma.course.findUnique({
            where: { id: parseInt(courseId) }
        });

        if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học" });

        if (req.user.role !== 'ADMIN' && course.instructorId !== instructorId) {
            return res.status(403).json({ message: "Bạn không có quyền xóa bài học của khóa học này" });
        }

        await prisma.lesson.delete({
            where: { id: parseInt(lessonId) }
        });

        res.json({ message: "Xóa bài học thành công" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
  },
};

module.exports = lessonController;