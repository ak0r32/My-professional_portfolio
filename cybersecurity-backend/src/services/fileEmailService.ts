// File-based email service - ALWAYS WORKS
// Saves messages to files instead of sending emails
// Perfect for testing and development

import fs from 'fs';
import path from 'path';
import { env } from '../config/env';

export interface EmailOptions {
  to: string;
  subject: string;
  text: string;
  html?: string;
  from?: string;
}

export class FileEmailService {
  private messagesDir: string;

  constructor() {
    this.messagesDir = path.join(process.cwd(), 'contact-messages');
    if (!fs.existsSync(this.messagesDir)) {
      fs.mkdirSync(this.messagesDir, { recursive: true });
    }
    console.log('📁 File Email Service initialized');
    console.log('Messages saved to:', this.messagesDir);
  }

  async sendEmail(options: EmailOptions): Promise<{success: boolean; messageId?: string; error?: string}> {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `message-${timestamp}.txt`;
      const filepath = path.join(this.messagesDir, filename);

      const emailContent = `
========================================
CONTACT FORM MESSAGE
========================================
Timestamp: ${new Date().toISOString()}
From: ${options.from || 'noreply@cybersecurity.dev'}
To: ${options.to}
Subject: ${options.subject}

--- MESSAGE CONTENT ---
${options.text}

--- HTML VERSION ---
${options.html || options.text}
========================================
`;

      fs.writeFileSync(filepath, emailContent, 'utf8');
      
      console.log('\n✅ MESSAGE SAVED TO FILE!');
      console.log('File:', filepath);
      console.log('To:', options.to);
      console.log('Subject:', options.subject);
      console.log('Message saved locally - you can view it in:', this.messagesDir);
      
      return { 
        success: true, 
        messageId: `file-${timestamp}` 
      };
    } catch (error) {
      console.error('Error saving message to file:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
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

export const fileEmailService = new FileEmailService();