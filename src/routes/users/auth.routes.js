import { Router } from "express";
import { registerUser, verifyEmail, loginUser, forgotPassword, resetPassword } from "../../app/users/auth.controller.js";
import upload from "../../config/multer.js";

const router = Router();

// authentication routes will be defined here

router.get('/', (req, res) => {
    res.send('User authentication route is working!');
});

router.post('/register', upload.single('profilePicture'), registerUser);
router.post('/verify', verifyEmail)
router.post('/login', loginUser);
router.post('/forgot-password',forgotPassword );
router.post('/reset-password', resetPassword );

export default router;