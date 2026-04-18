// src/utils/mailer.js
import nodemailer from 'nodemailer';

export const sendVerificationEmail = async (email, token) => {
    // ใช้ Gmail จริงตามที่ตั้งค่าไว้ใน .env
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    console.log(`\n===========================================`);
    console.log(`[MAILER] Sending OTP Email to: ${email}`);
    console.log(`[MAILER] OTP Code: ${token}`);
    console.log(`===========================================\n`);

    try {
        const info = await transporter.sendMail({
            from: '"Udee Property" <support.UDEE@gmail.com>',
            to: email,
            subject: "รหัสยืนยันอีเมลของคุณ - Udee Property",
            html: `
                <div style="font-family: Arial, sans-serif; text-align: center; padding: 30px; max-width: 500px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 10px;">
                    <img src="https://via.placeholder.com/150x50?text=Udee+Property" alt="Udee Property" style="margin-bottom: 20px;">
                    <h2 style="color: #333;">ยินดีต้อนรับสู่ Udee Property!</h2>
                    <p style="color: #555; font-size: 16px;">รหัสยืนยันตัวตน (OTP) ของคุณคือ:</p>
                    <div style="background-color: #f4f4f4; padding: 15px 30px; display: inline-block; border-radius: 8px; margin: 20px 0;">
                        <h1 style="margin: 0; color: #4F46E5; font-size: 36px; letter-spacing: 5px;">${token}</h1>
                    </div>
                    <p style="color: #777; font-size: 14px;">โปรดนำรหัสนี้ไปกรอกในหน้ายืนยันอีเมล รหัสนี้ใช้ได้เพียงครั้งเดียว</p>
                    <hr style="border: none; border-top: 1px solid #eaeaea; margin: 30px 0;">
                    <p style="color: #aaa; font-size: 12px;">หากคุณไม่ได้ทำการลลงทะเบียนใดๆ กรุณาเพิกเฉยต่ออีเมลฉบับนี้</p>
                </div>
            `
        });
        console.log("OTP Email Message sent: %s", info.messageId);
    } catch (error) {
        console.error("[MAILER ERROR]", error);
    }
};
