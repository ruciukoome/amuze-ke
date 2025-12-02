// Resend-based confirmation email sender
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ProgramConfirmationRequest {
  email: string;
  programType: string;
  registrationDetails: any;
  invoiceDetails?: {
    totalAmount: number;
    paymentMethod: string;
  };
}

const handler = async (req: Request): Promise<Response> => {
  console.log('🚀 send-confirmation-email function started');
  console.log(`📍 Request method: ${req.method}`);
  
  if (req.method === "OPTIONS") {
    return new Response(null, { 
      status: 200,
      headers: corsHeaders 
    });
  }

  try {
    // Get environment variables
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    console.log('🔑 Environment check:', {
      hasResendKey: !!resendApiKey,
      hasSupabaseUrl: !!supabaseUrl,
      hasServiceKey: !!supabaseServiceKey
    });

    if (!resendApiKey) {
      console.error('❌ RESEND_API_KEY not configured');
      throw new Error('RESEND_API_KEY not configured');
    }

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('❌ Supabase credentials not configured');
      throw new Error('Supabase credentials not configured');
    }

    // Parse request body
    const requestBody = await req.text();
    console.log('📦 Raw request body length:', requestBody.length);
    
    const { email, programType, registrationDetails, invoiceDetails }: ProgramConfirmationRequest = JSON.parse(requestBody);
    console.log('📧 Sending confirmation to:', email, 'for program:', programType);
    console.log('📋 Registration details keys:', Object.keys(registrationDetails || {}));

    // Initialize Supabase client
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check if email is suppressed
    const { data: suppression, error: suppressionError } = await supabase
      .from('email_suppressions')
      .select('email, suppression_type, reason')
      .eq('email', email)
      .maybeSingle();

    if (suppressionError) {
      console.error('Error checking suppression:', suppressionError);
    }

    if (suppression) {
      console.warn(`Email suppressed: ${email} (${suppression.suppression_type})`);
      return new Response(
        JSON.stringify({ 
          error: `Cannot send to ${email}: ${suppression.suppression_type}`,
          suppressed: true 
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Generate program-specific content
    let programTitle = '';
    let programDetails = '';

    switch (programType) {
      case 'kenyan-experiences':
        programTitle = 'Kenyan Experiences (5-Day Program)';
        programDetails = `
          <h3>Program Details:</h3>
          <ul>
            <li><strong>Duration:</strong> 5 Days</li>
            <li><strong>Activities:</strong> Cultural immersion, nature walks, traditional crafts</li>
            <li><strong>Location:</strong> Various locations across Kenya</li>
          </ul>
        `;
        break;
      case 'homeschooling':
        programTitle = 'Homeschooling Outdoor Experience';
        programDetails = `
          <h3>Program Details:</h3>
          <ul>
            <li><strong>Focus:</strong> Nature-based learning and outdoor education</li>
            <li><strong>Activities:</strong> Science experiments, nature exploration, hands-on learning</li>
          </ul>
        `;
        break;
      case 'school-experience':
        programTitle = 'School Experience Program';
        programDetails = `
          <h3>Program Details:</h3>
          <ul>
            <li><strong>Type:</strong> Educational outdoor experience for schools</li>
            <li><strong>Activities:</strong> Team building, environmental education, adventure activities</li>
          </ul>
        `;
        break;
      case 'team-building':
        programTitle = 'Team Building Experience';
        programDetails = `
          <h3>Program Details:</h3>
          <ul>
            <li><strong>Focus:</strong> Corporate team building and bonding</li>
            <li><strong>Activities:</strong> Challenge courses, problem-solving activities, outdoor adventures</li>
          </ul>
        `;
        break;
      case 'parties':
        programTitle = 'Party Experience';
        programDetails = `
          <h3>Event Details:</h3>
          <ul>
            <li><strong>Type:</strong> Birthday parties and special celebrations</li>
            <li><strong>Activities:</strong> Games, nature activities, customized experiences</li>
          </ul>
        `;
        break;
      case 'day-camps':
        programTitle = 'Nairobi Day Camps';
        programDetails = `
          <h3>Camp Details:</h3>
          <ul>
            <li><strong>Type:</strong> Day camp experience</li>
            <li><strong>Activities:</strong> Outdoor adventures, nature exploration, team activities</li>
          </ul>
        `;
        break;
      case 'holiday-camp':
        programTitle = 'Holiday Camp';
        programDetails = `
          <h3>Camp Details:</h3>
          <ul>
            <li><strong>Type:</strong> Multi-day holiday camp</li>
            <li><strong>Activities:</strong> Adventure activities, nature immersion, skills development</li>
          </ul>
        `;
        break;
      default:
        programTitle = 'Amuse Kenya Program';
        programDetails = `<p>Thank you for your registration!</p>`;
    }

    // Build invoice section if provided
    let invoiceSection = '';
    if (invoiceDetails) {
      invoiceSection = `
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Invoice Summary</h3>
          <p><strong>Total Amount:</strong> KES ${invoiceDetails.totalAmount.toLocaleString()}</p>
          <p><strong>Payment Method:</strong> ${invoiceDetails.paymentMethod}</p>
        </div>
      `;
    }

    // Build complete email HTML
    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: #2d5016; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="margin: 0;">Amuse Kenya</h1>
            <p style="margin: 5px 0 0 0;">Registration Confirmation</p>
          </div>
          
          <div style="background-color: white; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 8px 8px;">
            <h2 style="color: #2d5016;">Thank You for Your Registration!</h2>
            <p>We're excited to confirm your registration for <strong>${programTitle}</strong>.</p>
            
            ${programDetails}
            
            ${invoiceSection}
            
            <div style="background-color: #f0f8ff; padding: 15px; border-left: 4px solid #2d5016; margin: 20px 0;">
              <h3 style="margin-top: 0;">Important Information:</h3>
              <ul>
                <li>Please keep this email for your records</li>
                <li>Our team will contact you shortly with additional details</li>
                <li>If you have any questions, feel free to reach out to us</li>
              </ul>
            </div>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
              <h3>Contact Us</h3>
              <p>
                <strong>Email:</strong> info@amusekenya.co.ke<br>
                <strong>Phone:</strong> +254 123 456 789<br>
                <strong>Website:</strong> <a href="https://amusekenya.co.ke" style="color: #2d5016;">amusekenya.co.ke</a>
              </p>
            </div>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #666; font-size: 12px;">
            <p>&copy; 2025 Amuse Kenya. All rights reserved.</p>
          </div>
        </body>
      </html>
    `;

    // Initialize Resend and send email
    const resend = new Resend(resendApiKey);
    
    console.log('📤 Sending email via Resend...');
    console.log('📧 From: Amuse Kenya <onboarding@resend.dev>');
    console.log('📧 To:', email);
    console.log('📧 Subject:', `Registration Confirmed - ${programTitle}`);
    
    let emailResponse;
    try {
      emailResponse = await resend.emails.send({
        from: 'Amuse Kenya <onboarding@resend.dev>',
        to: [email],
        subject: `Registration Confirmed - ${programTitle}`,
        html: emailHtml,
      });
      
      console.log('📧 Resend response:', JSON.stringify(emailResponse));
    } catch (resendError: any) {
      console.error('❌ Resend API error:', resendError);
      console.error('❌ Resend error message:', resendError?.message);
      console.error('❌ Resend error name:', resendError?.name);
      throw new Error(`Resend API error: ${resendError?.message || 'Unknown Resend error'}`);
    }

    // Check if Resend returned an error in the response
    if (emailResponse.error) {
      console.error('❌ Resend returned error:', JSON.stringify(emailResponse.error));
      throw new Error(`Resend error: ${emailResponse.error.message || JSON.stringify(emailResponse.error)}`);
    }

    console.log('✅ Email sent successfully:', JSON.stringify(emailResponse));

    // Track delivery in database
    const messageId = emailResponse.data?.id || `resend-${Date.now()}`;
    
    try {
      await supabase
        .from('email_deliveries')
        .insert({
          email: email,
          message_id: messageId,
          recipient_type: 'registration',
          email_type: 'confirmation',
          subject: `Registration Confirmed - ${programTitle}`,
          status: 'sent',
          postmark_data: { provider: 'resend', message_id: messageId },
          sent_at: new Date().toISOString()
        });
      console.log('📊 Email delivery tracked in database');
    } catch (trackingError) {
      console.error('⚠️ Error tracking email delivery:', trackingError);
      // Don't fail the email send if tracking fails
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        messageId: messageId,
        provider: 'resend'
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );

  } catch (error: any) {
    console.error('❌ Error in send-confirmation-email:', error);
    console.error('❌ Error stack:', error.stack);
    console.error('❌ Error name:', error.name);
    console.error('❌ Error message:', error.message);
    
    return new Response(
      JSON.stringify({ 
        error: error.message,
        details: error.stack || 'No stack trace available',
        errorType: error.name
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
};

serve(handler);
