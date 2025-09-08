import nodemailer from 'nodemailer';

export interface EmailConfig {
    host: string;
    port: number;
    secure: boolean;
    auth: {
        user: string;
        pass: string;
    };
}

export interface SendEmailOptions {
    to: string;
    subject: string;
    html: string;
    text?: string;
}

export class EmailService {
    private transporter: nodemailer.Transporter;

    constructor(config: EmailConfig) {
        this.transporter = nodemailer.createTransport(config);
    }

    async sendEmail(options: SendEmailOptions): Promise<void> {
        try {
            await this.transporter.sendMail({
                from: process.env.SMTP_FROM || 'noreply@simulasi-kredit.com',
                to: options.to,
                subject: options.subject,
                html: options.html,
                text: options.text,
            });
        } catch (error) {
            console.error('Error sending email:', error);
            throw new Error('Failed to send email');
        }
    }

    async sendActivationEmail(to: string, name: string, activationUrl: string): Promise<void> {
        const subject = 'Activate Your Account - Credit Simulation';
        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <title>Activate Your Account</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        line-height: 1.6;
                        color: #333;
                        max-width: 600px;
                        margin: 0 auto;
                        padding: 20px;
                    }
                    .header {
                        background-color: #1976d2;
                        color: white;
                        padding: 20px;
                        text-align: center;
                        border-radius: 5px 5px 0 0;
                    }
                    .content {
                        background-color: #f9f9f9;
                        padding: 30px;
                        border-radius: 0 0 5px 5px;
                    }
                    .button {
                        display: inline-block;
                        background-color: #1976d2;
                        color: white;
                        padding: 12px 30px;
                        text-decoration: none;
                        border-radius: 5px;
                        margin: 20px 0;
                    }
                    .footer {
                        text-align: center;
                        margin-top: 30px;
                        color: #666;
                        font-size: 12px;
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>Welcome to Credit Simulation</h1>
                </div>
                <div class="content">
                    <h2>Hello ${name || 'User'},</h2>
                    <p>Your account has been created successfully. To get started, please follow these steps:</p>
                    
                    <ol style="text-align: left; margin: 20px 0;">
                        <li><strong>Activate your account</strong> by clicking the button below</li>
                        <li><strong>Set your password</strong> using the "Forgot Password" option on the sign-in page</li>
                        <li><strong>Sign in</strong> with your new password</li>
                    </ol>
                    
                    <div style="text-align: center;">
                        <a href="${activationUrl}" class="button">Activate Account</a>
                    </div>
                    
                    <p>If the button doesn't work, you can copy and paste the following link into your browser:</p>
                    <p style="word-break: break-all; color: #1976d2;">${activationUrl}</p>
                    
                    <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; color: #856404; padding: 15px; border-radius: 5px; margin: 20px 0;">
                        <p><strong>Important:</strong></p>
                        <ul style="margin: 10px 0; padding-left: 20px;">
                            <li>This activation link will expire in 24 hours</li>
                            <li>After activation, you must set your own password before you can sign in</li>
                            <li>Use the "Forgot Password" link on the sign-in page to set your password</li>
                        </ul>
                    </div>
                    
                    <p>If you didn't expect this email, please ignore it or contact support.</p>
                    
                    <p>Best regards,<br>Credit Simulation Team</p>
                </div>
                <div class="footer">
                    <p>This is an automated message. Please do not reply to this email.</p>
                </div>
            </body>
            </html>
        `;

        const text = `
            Welcome to Credit Simulation!

            Hello ${name || 'User'},

            Your account has been created successfully. Please visit the following link to activate your account and set up your password:

            ${activationUrl}

            Important:
            - This activation link will expire in 24 hours
            - After clicking the link, you'll be required to set your own secure password
            - You must complete the password setup before you can access your account

            If you didn't expect this email, please ignore it or contact support.

            Best regards,
            Credit Simulation Team
        `;

        await this.sendEmail({ to, subject, html, text });
    }

    async sendPasswordResetEmail(to: string, name: string, resetUrl: string): Promise<void> {
        const subject = 'Reset Your Password - Credit Simulation';
        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <title>Reset Your Password</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        line-height: 1.6;
                        color: #333;
                        max-width: 600px;
                        margin: 0 auto;
                        padding: 20px;
                    }
                    .header {
                        background-color: #d32f2f;
                        color: white;
                        padding: 20px;
                        text-align: center;
                        border-radius: 5px 5px 0 0;
                    }
                    .content {
                        background-color: #f9f9f9;
                        padding: 30px;
                        border-radius: 0 0 5px 5px;
                    }
                    .button {
                        display: inline-block;
                        background-color: #d32f2f;
                        color: white;
                        padding: 12px 30px;
                        text-decoration: none;
                        border-radius: 5px;
                        margin: 20px 0;
                    }
                    .footer {
                        text-align: center;
                        margin-top: 30px;
                        color: #666;
                        font-size: 12px;
                    }
                    .warning {
                        background-color: #fff3cd;
                        border: 1px solid #ffeaa7;
                        color: #856404;
                        padding: 15px;
                        border-radius: 5px;
                        margin: 20px 0;
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>Password Reset Request</h1>
                </div>
                <div class="content">
                    <h2>Hello ${name || 'User'},</h2>
                    <p>We received a request to reset your password for your Credit Simulation account.</p>
                    
                    <div style="text-align: center;">
                        <a href="${resetUrl}" class="button">Reset Password</a>
                    </div>
                    
                    <p>If the button doesn't work, you can copy and paste the following link into your browser:</p>
                    <p style="word-break: break-all; color: #d32f2f;">${resetUrl}</p>
                    
                    <div class="warning">
                        <p><strong>Security Notice:</strong></p>
                        <ul>
                            <li>This password reset link will expire in 1 hour for security reasons</li>
                            <li>If you didn't request this password reset, please ignore this email</li>
                            <li>Your password will remain unchanged unless you click the link above</li>
                        </ul>
                    </div>
                    
                    <p>If you're having trouble or didn't request this reset, please contact your administrator immediately.</p>
                    
                    <p>Best regards,<br>Credit Simulation Team</p>
                </div>
                <div class="footer">
                    <p>This is an automated message. Please do not reply to this email.</p>
                </div>
            </body>
            </html>
        `;

        const text = `
            Password Reset Request - Credit Simulation

            Hello ${name || 'User'},

            We received a request to reset your password for your Credit Simulation account.

            Please visit the following link to reset your password:
            ${resetUrl}

            Security Notice:
            - This password reset link will expire in 1 hour for security reasons
            - If you didn't request this password reset, please ignore this email
            - Your password will remain unchanged unless you click the link above

            If you're having trouble or didn't request this reset, please contact your administrator immediately.

            Best regards,
            Credit Simulation Team
        `;

        await this.sendEmail({ to, subject, html, text });
    }
}

// Create default email service instance
export function createEmailService(): EmailService {
    const config: EmailConfig = {
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
            user: process.env.SMTP_USER || '',
            pass: process.env.SMTP_PASS || '',
        },
    };

    return new EmailService(config);
}
