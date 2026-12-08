import transporter from "../config/mailer.js";  
import env from "../config/env.js";
import otpEMailtemplate from "../templates/otpEMail.template.js";


export const sendOtp = async (userEmail: string, userName: string, otp: string) => {
  try {
    if (!env.userEmail) {
      throw new Error("SMTP sender email is not configured");
    }
    if (!/^\d{6}$/.test(otp)) {
      throw new Error("OTP must be exactly 6 digits");
    }

    const info = await transporter.sendMail({
      from: `Locked In Circle <${env.userEmail}>`,
      to: userEmail,
      subject: "OTP VERIFICATION CODE",
      html: otpEMailtemplate(userName, otp),
    });

    const accepted = info.accepted ?? [];
    const rejected = info.rejected ?? [];
    if (accepted.length === 0 || rejected.length > 0) {
      throw new Error(
        `SMTP did not accept the OTP email: ${info.response || "recipient rejected"}`,
      );
    }
    return info;
  } catch (error) {
    const mailError =
      error && typeof error === "object"
        ? (error as {
            code?: unknown;
            response?: unknown;
            responseCode?: unknown;
            command?: unknown;
            message?: unknown;
          })
        : {};

    console.error("Failed to send OTP email:", {
      recipient: userEmail,
      message:
        typeof mailError.message === "string"
          ? mailError.message
          : String(error),
      code: mailError.code,
      smtpResponse: mailError.response,
      responseCode: mailError.responseCode,
      command: mailError.command,
      error,
    });
    throw error;
  }
}