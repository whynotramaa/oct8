import { betterAuth } from "better-auth";
import { emailOTP } from "better-auth/plugins";
import { Resend } from "resend";
import { db } from "@/lib/db";

const resend = new Resend(process.env.RESEND_API_KEY);
const from = process.env.EMAIL_FROM ?? "Oct8 <onboarding@resend.dev>";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: db,
  emailAndPassword: { enabled: false },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // stay signed in for 30 days
    updateAge: 60 * 60 * 24, // refresh the expiry once a day
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 10 * 60,
      async sendVerificationOTP({ email, otp }) {
        await resend.emails.send({
          from,
          to: email,
          subject: `${otp} is your Oct8 sign-in code`,
          html: otpEmail(otp),
        });
      },
    }),
  ],
});

function otpEmail(otp: string) {
  return `
  <div style="margin:0;padding:40px 24px;background:#f4f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif">
    <div style="max-width:440px;margin:0 auto;background:#ffffff;border:1px solid rgba(18,19,24,.10);border-radius:20px;padding:40px">
      <div style="display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;background:#121318;color:#fff;border-radius:12px;font-weight:700;font-size:18px">8</div>
      <h1 style="margin:28px 0 8px;font-size:22px;color:#121318;letter-spacing:-.02em">Your sign-in code</h1>
      <p style="margin:0 0 28px;font-size:15px;line-height:1.6;color:#737780">Enter this code to sign in to Oct8. It expires in 10 minutes.</p>
      <div style="font-size:34px;font-weight:700;letter-spacing:10px;color:#5b63ee;background:#ececff;border-radius:12px;padding:18px 0;text-align:center">${otp}</div>
      <p style="margin:28px 0 0;font-size:13px;line-height:1.6;color:#737780">If you didn't request this, you can safely ignore this email.</p>
    </div>
  </div>`;
}
