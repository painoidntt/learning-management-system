const express = require('express');
const router = express.Router();

const authRoutes = require('../routes/authRoutes');
const courseRoutes = require('../routes/courseRoutes');
const lessonRoutes = require('../routes/lessonRoutes');
const enrollmentRoutes = require('../routes/enrollmentRoutes');
const userRoutes = require('../routes/userRoutes');
const assignmentRoutes = require('../routes/assignmentRoutes');

router.use('/assignments', assignmentRoutes);

router.use('/users', userRoutes);     

router.use('/enrollments', enrollmentRoutes);

router.use('/lessons', lessonRoutes);

router.use('/courses', courseRoutes);

router.use('/auth', authRoutes);

module.exports = router;