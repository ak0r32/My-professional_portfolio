import { Request, Response } from 'express';
import { IApiResponse } from '../types';
import { z } from 'zod';
import { emailService } from '../services/emailService';
import { fileEmailService } from '../services/fileEmailService';
import { env } from '../config/env';

// Contact form validation schema
const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name is too long'),
  email: z.string().email('Invalid email address'),
  message: z.string().min(10, 'Message must be at least 10 characters').max(2000, 'Message is too long'),
});

// Rate limiting store (in production, use Redis or database)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export class ContactController {
  // Send contact message
  static async sendMessage(req: Request, res: Response): Promise<void> {
    try {
      // Rate limiting check (5 requests per hour per IP)
      const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
      const now = Date.now();
      const hourInMs = 60 * 60 * 1000;
      
      const clientData = rateLimitStore.get(clientIp);
      
      if (clientData) {
        if (now < clientData.resetTime) {
          // Still within the rate limit window
          if (clientData.count >= 5) {
            const response: IApiResponse = {
              success: false,
              message: 'Rate limit exceeded',
              error: 'Too many requests. Please try again in an hour.',
            };
            res.status(429).json(response);
            return;
          }
          clientData.count += 1;
        } else {
          // Reset window has passed
          rateLimitStore.set(clientIp, { count: 1, resetTime: now + hourInMs });
        }
      } else {
        // First request from this IP
        rateLimitStore.set(clientIp, { count: 1, resetTime: now + hourInMs });
      }

      // Clean up old entries (optional, to prevent memory leak)
      if (rateLimitStore.size > 1000) {
        for (const [ip, data] of rateLimitStore.entries()) {
          if (now > data.resetTime) {
            rateLimitStore.delete(ip);
          }
        }
      }

      // Validate input
      const validatedData = contactSchema.parse(req.body);

      // Security checks
      // 1. Check for spam keywords
      const spamKeywords = [
        'viagra', 'cialis', 'casino', 'lottery', 'loan', 'mortgage',
        'click here', 'buy now', 'discount', 'free money', 'winner',
        'urgent', 'important', 'attention', 'dear friend'
      ];
      
      const messageLower = validatedData.message.toLowerCase();
      const nameLower = validatedData.name.toLowerCase();
      
      const hasSpam = spamKeywords.some(keyword => 
        messageLower.includes(keyword) || nameLower.includes(keyword)
      );
      
      if (hasSpam) {
        const response: IApiResponse = {
          success: false,
          message: 'Message blocked',
          error: 'Your message contains suspicious content.',
        };
        res.status(400).json(response);
        return;
      }

      // 2. Check email domain validity (basic check)
      const emailDomain = validatedData.email.split('@')[1];
      const suspiciousDomains = [
        'tempmail.com', 'mailinator.com', 'guerrillamail.com',
        '10minutemail.com', 'throwawaymail.com', 'yopmail.com'
      ];
      
      if (suspiciousDomains.includes(emailDomain?.toLowerCase())) {
        const response: IApiResponse = {
          success: false,
          message: 'Email validation failed',
          error: 'Please use a valid email address.',
        };
        res.status(400).json(response);
        return;
      }

      // 3. Check message length and complexity
      const wordCount = validatedData.message.split(/\s+/).length;
      if (wordCount < 5) {
        const response: IApiResponse = {
          success: false,
          message: 'Message too short',
          error: 'Please provide a more detailed message.',
        };
        res.status(400).json(response);
        return;
      }

      // Send email to admin
      console.log('\n📧 Contact Form Details:');
      console.log('Name:', validatedData.name);
      console.log('Email:', validatedData.email);
      console.log('Message length:', validatedData.message.length, 'characters');
      console.log('Sending to:', env.CONTACT_EMAIL);
      
      // Try regular email service first
      let emailResult = await emailService.sendContactFormEmail(
        validatedData.name,
        validatedData.email,
        validatedData.message,
        env.CONTACT_EMAIL
      );
      
      console.log('Email Result:', emailResult);
      
      // If email fails, use file-based service as fallback
      if (!emailResult.success) {
        console.log('\n⚠️  SMTP failed, using file-based service as fallback...');
        emailResult = await fileEmailService.sendContactFormEmail(
          validatedData.name,
          validatedData.email,
          validatedData.message,
          env.CONTACT_EMAIL
        );
        
        if (emailResult.success) {
          console.log('✅ Message saved to file successfully!');
          console.log('Check the "contact-messages" folder for saved messages.');
        }
      }
      
      if (!emailResult.success) {
        console.error('❌ Both email services failed:', emailResult.error);
        const response: IApiResponse = {
          success: false,
          message: 'Failed to process your message',
          error: 'Unable to process your message. Please try again later.',
          data: {
            emailError: emailResult.error,
          },
        };
        res.status(500).json(response);
        return;
      }
      
      console.log('✅ Message processed successfully!');

      // Create audit log (if you have audit logging)
      // await prisma.auditLog.create({
      //   data: {
      //     action: 'CONTACT_FORM',
      //     entityType: 'CONTACT',
      //     details: JSON.stringify({
      //       name: validatedData.name,
      //       email: validatedData.email,
      //       messageLength: validatedData.message.length,
      //     }),
      //   },
      // });

      const response: IApiResponse = {
        success: true,
        message: 'Message sent successfully!',
        data: {
          name: validatedData.name,
          email: validatedData.email,
          timestamp: new Date().toISOString(),
        },
      };
      
      res.status(200).json(response);
    } catch (error) {
      console.error('Error processing contact form:', error);
      
      if (error instanceof z.ZodError) {
        const response: IApiResponse = {
          success: false,
          message: 'Validation failed',
          error: 'Invalid form data',
          data: {
            errors: error.errors.map(err => ({
              field: err.path.join('.'),
              message: err.message,
            })),
          },
        };
        res.status(400).json(response);
      } else {
        const response: IApiResponse = {
          success: false,
          message: 'Failed to send message',
          error: error instanceof Error ? error.message : 'Unknown error',
        };
        res.status(500).json(response);
      }
    }
  }

  // Get contact statistics (admin only)
  static async getStatistics(req: Request, res: Response): Promise<void> {
    try {
      // In a real implementation, fetch from database
      const statistics = {
        totalMessages: 0,
        messagesToday: 0,
        uniqueSenders: 0,
        spamBlocked: 0,
      };

      const response: IApiResponse = {
        success: true,
        message: 'Statistics retrieved',
        data: statistics,
      };
      
      res.status(200).json(response);
    } catch (error) {
      const response: IApiResponse = {
        success: false,
        message: 'Failed to get statistics',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
      res.status(500).json(response);
    }
  }
}