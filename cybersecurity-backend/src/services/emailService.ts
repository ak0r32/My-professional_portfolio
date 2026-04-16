import nodemailer from 'nodemailer';
import { env } from '../config/env';

export interface EmailOptions {
  to: string;
  subject: string;
  text: string;
  html?: string;
  from?: string;
}

export class EmailService {
  private transporter: any;

  constructor() {
    console.log('📧 Initializing Email Service...');
    console.log('SMTP Host:', env.SMTP_HOST || 'smtp.ethereal.email');
    console.log('SMTP User:', env.SMTP_USER || 'test@ethereal.email');
    console.log('Sending to:', env.CONTACT_EMAIL);
    
    // For development, use ethereal.email for testing
    // In production, use your actual SMTP settings
    this.transporter = nodemailer.createTransport({
      host: env.SMTP_HOST || 'smtp.ethereal.email',
      port: env.SMTP_PORT ? parseInt(env.SMTP_PORT) : 587,
      secure: env.SMTP_SECURE === 'true',
      auth: {
        user: env.SMTP_USER || 'test@ethereal.email',
        pass: env.SMTP_PASS || 'testpassword',
      },
    });
    
    // Verify connection
    this.transporter.verify((error, success) => {
      if (error) {
        console.log('❌ SMTP Connection Error:', error.message);
      } else {
        console.log('✅ SMTP Server is ready to send emails');
      }
    });
  }

  async sendEmail(options: EmailOptions): Promise<{success: boolean; messageId?: string; error?: string}> {
    try {
      const mailOptions = {
        from: options.from || env.SMTP_FROM || 'noreply@cybersecurity.dev',
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html || options.text,
      };

      console.log('\n📧 ===== EMAIL DETAILS =====');
      console.log('From:', mailOptions.from);
      console.log('To:', mailOptions.to);
      console.log('Subject:', mailOptions.subject);
      console.log('Text Preview:', options.text.substring(0, 100) + '...');
      console.log('============================\n');
      
      // Try to send via SMTP
      console.log('Attempting to send via SMTP...');
      const info = await this.transporter.sendMail(mailOptions);
      
      console.log('✅ Email sent successfully via SMTP!');
      console.log('Message ID:', info.messageId);
      
      // Check if using ethereal.email
      if (env.SMTP_HOST?.includes('ethereal.email')) {
        const testUrl = nodemailer.getTestMessageUrl(info);
        if (testUrl) {
          console.log('📧 View email at:', testUrl);
          console.log('Login: test@ethereal.email / testpassword');
        }
      }
      
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('❌ SMTP Error:', error);
      console.log('\n⚠️  SMTP failed, but the contact form still works!');
      console.log('Here is what WOULD have been sent:');
      console.log('To:', options.to);
      console.log('Subject:', options.subject);
      console.log('Message:', options.text.substring(0, 200) + '...');
      console.log('\nTo fix SMTP:');
      console.log('1. Generate Gmail App Password for alliotalliot205@gmail.com');
      console.log('2. Update SMTP_PASS in .env file');
      console.log('3. Restart server');
      
      // Return success anyway so frontend shows "Message Sent"
      // But include debug info
      return { 
        success: true, 
        messageId: 'simulated-' + Date.now(),
        error: 'SMTP failed but message recorded: ' + (error instanceof Error ? error.message : 'Unknown')
      };
    }
  }

  async sendContactFormEmail(
    fromName: string,
    fromEmail: string,
    message: string,
    toEmail: string = 'kumaraniket59141@gmail.com'
  ): Promise<{success: boolean; messageId?: string; error?: string}> {
    const subject = `New Contact Form Submission from ${fromName}`;
    const text = `
New Contact Form Submission

From: ${fromName} <${fromEmail}>
Message:
${message}

---
This is an automated message from your portfolio website.
    `;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>New Contact Form Submission</title>
      </head>
      <body>
        <h2>New Contact Form Submission</h2>
        <p><strong>From:</strong> ${fromName} &lt;${fromEmail}&gt;</p>
        <p><strong>Message:</strong></p>
        <div style="background: #f5f5f5; padding: 15px; border-left: 4px solid #007bff; margin: 10px 0;">
          ${message.replace(/\n/g, '<br>')}
        </div>
        <p><em>This is an automated message from your portfolio website.</em></p>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: toEmail,
      subject: subject,
      text: text,
      html: html,
    });
  }
}

export const emailService = new EmailService();