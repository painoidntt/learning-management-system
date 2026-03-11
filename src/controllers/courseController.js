const prisma = require('../config/prisma');

const courseController = {
    getAllCourses: async (req, res) => {
        const courses = await prisma.course.findMany({ include: { instructor: true } });

        res.json(courses);
    },

    getCourseById: async (req, res) => {
        try {
            const courseId = parseInt(req.params.courseId);

            const course = await prisma.course.findUnique({
                where: { id: courseId }
            });

            if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học" });
        
            res.json(course);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },

    createCourse: async (req, res) => {
        const { title, description } = req.body;

        const user = req.user;

        if (user.role !== 'ADMIN' && user.role !== 'INSTRUCTOR') {
            return res.status(403).json({ message: "Bạn không có quyền tạo khóa học!" });
        }

        const course = await prisma.course.create({
            data: { title, description, instructorId: parseInt(user.id) }
        });

        res.status(201).json(course);
    },

    updateCourse: async (req, res) => {
        try {
            const courseId = parseInt(req.params.courseId);

            const instructorId = req.user.id;

            const course = await prisma.course.findUnique({ 
                where: { id: courseId } 
            });

            if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học" });

            if (req.user.role !== 'ADMIN' && course.instructorId !== instructorId) {
                return res.status(403).json({ message: "Bạn không có quyền sửa khóa học này" });
            }

            const updatedCourse = await prisma.course.update({
                where: { id: courseId },
                data: req.body 
            });

            res.json({
                message: "Cập nhật thành công",
                data: updatedCourse
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    deleteCourse: async (req, res) => {
        try {
            const courseId = parseInt(req.params.courseId);

            const instructorId = req.user.id;

            const course = await prisma.course.findUnique({ 
                where: { id: courseId } 
            });
            
            if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học" });

            if (req.user.role !== 'ADMIN' && course.instructorId !== instructorId) {
                return res.status(403).json({ message: "Bạn không có quyền xóa khóa học này!" });
            }

            await prisma.course.delete({ where: { id: courseId } });

            res.json({ message: "Xóa khóa học thành công (Bởi Admin hoặc Giảng viên sở hữu)" });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
};

module.exports = courseController;