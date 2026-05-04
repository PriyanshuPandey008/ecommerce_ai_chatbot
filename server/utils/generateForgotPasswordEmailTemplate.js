export const generateEmailTemplate = (resetPasswordUrl, user) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Reset Your Password</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: Arial, sans-serif;">
    
    <table width="100%" cellspacing="0" cellpadding="0" style="background-color: #f3f4f6; padding: 40px 0;">
      <tr>
        <td align="center">
          
          <table width="600" cellspacing="0" cellpadding="0" style="background-color: #111827; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
            
            <!-- Header -->
            <tr>
              <td style="background-color: #000000; padding: 30px; text-align: center;">
                <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">
                  Ecommerce
                </h1>
                <p style="margin: 10px 0 0; color: #9ca3af; font-size: 14px;">
                  Secure Password Reset Request
                </p>
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding: 40px 30px; color: #d1d5db;">
                <p style="font-size: 16px; margin: 0 0 20px;">
                  Hi ${user.name},
                </p>

                <p style="font-size: 16px; line-height: 1.8; margin: 0 0 20px;">
                  We received a request to reset your password. Click the button below to create a new password for your account.
                </p>

                <div style="text-align: center; margin: 35px 0;">
                  <a 
                    href="${resetPasswordUrl}"
                    style="display: inline-block; background-color: #ffffff; color: #000000; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-size: 16px; font-weight: bold; border: 1px solid #ffffff;"
                  >
                    Reset Password
                  </a>
                </div>

                <p style="font-size: 15px; line-height: 1.8; margin: 0 0 15px;">
                  This reset link will expire in <strong>15 minutes</strong> for security reasons.
                </p>

                <p style="font-size: 15px; line-height: 1.8; margin: 0 0 20px;">
                  If you did not request a password reset, you can safely ignore this email. Your account will remain secure.
                </p>

                <div style="background-color: #1f2937; padding: 15px; border-radius: 8px; word-break: break-word; margin-top: 20px;">
                  <p style="margin: 0 0 8px; color: #9ca3af; font-size: 13px;">
                    Or copy and paste this link into your browser:
                  </p>
                  <p style="margin: 0; color: #ffffff; font-size: 14px;">
                    ${resetPasswordUrl}
                  </p>
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #0b0f19; padding: 25px; text-align: center; border-top: 1px solid #1f2937;">
                <p style="margin: 0; color: #9ca3af; font-size: 14px;">
                  Thank you,<br />
                  <strong style="color: #ffffff;">Ecommerce Team</strong>
                </p>
                <p style="margin-top: 15px; color: #6b7280; font-size: 12px;">
                  This is an automated email. Please do not reply.
                </p>
              </td>
            </tr>

          </table>

        </td>
      </tr>
    </table>

  </body>
  </html>
  `;
};