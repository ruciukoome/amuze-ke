// Version: 1.0.0 - 2025-02-19T12:30:00Z
// Test SendGrid Email Integration
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const VERSION = "1.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const handler = async (req: Request): Promise<Response> => {
  console.log(`🚀 test-sendgrid function started (v${VERSION})`);
  console.log(`📍 Request method: ${req.method}`);
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('🧪 Testing SendGrid configuration...');
    
    const sendGridApiKey = Deno.env.get('SENDGRID_API_KEY');
    
    if (!sendGridApiKey) {
      console.error('❌ SENDGRID_API_KEY not found in environment variables');
      return new Response(
        JSON.stringify({ 
          error: 'SENDGRID_API_KEY not configured',
          success: false,
          help: 'Please add the SENDGRID_API_KEY secret in your Supabase dashboard'
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    console.log('✅ SENDGRID_API_KEY found');
    console.log('🔑 API Key prefix:', sendGridApiKey.substring(0, 10) + '...');
    console.log('📧 Attempting to send test email...');

    const { testEmail } = await req.json();
    const recipientEmail = testEmail || 'test@example.com';
    console.log('📮 Recipient:', recipientEmail);

    const emailResponse = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${sendGridApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        personalizations: [{
          to: [{ email: recipientEmail }]
        }],
        from: {
          email: 'peterokata47@gmail.com',
          name: 'Amuse Kenya Test'
        },
        subject: 'SendGrid Integration Test - Amuse Kenya',
        content: [{
          type: 'text/html',
          value: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h1 style="color: #2d5016;">✅ SendGrid Integration Test</h1>
              <p>This is a test email from Amuse Kenya to verify SendGrid integration.</p>
              <p>If you're seeing this, your SendGrid configuration is working correctly!</p>
              <hr style="margin: 20px 0;">
              <p style="color: #666; font-size: 12px;">Sent at: ${new Date().toISOString()}</p>
            </div>
          `
        }],
        tracking_settings: {
          click_tracking: { enable: true },
          open_tracking: { enable: true }
        }
      })
    });

    const responseStatus = emailResponse.status;
    console.log('📤 SendGrid response status:', responseStatus);

    if (!emailResponse.ok) {
      const errorText = await emailResponse.text();
      console.error('❌ SendGrid API error:', errorText);
      
      let errorDetails = errorText;
      try {
        const errorJson = JSON.parse(errorText);
        errorDetails = JSON.stringify(errorJson, null, 2);
      } catch (e) {
        // Keep as plain text if not JSON
      }
      
      return new Response(
        JSON.stringify({ 
          success: false,
          error: `SendGrid API returned ${responseStatus}`,
          details: errorDetails,
          status: responseStatus,
          help: responseStatus === 401 
            ? 'Invalid API key. Please check your SENDGRID_API_KEY secret.'
            : responseStatus === 403
            ? 'API key does not have permission to send emails. Check your SendGrid account settings.'
            : 'Check the details field for more information.'
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    const messageId = emailResponse.headers.get('X-Message-Id') || 'no-message-id';
    console.log('✅ Email sent successfully! Message ID:', messageId);

    return new Response(
      JSON.stringify({ 
        success: true,
        messageId: messageId,
        recipient: recipientEmail,
        status: responseStatus,
        message: 'Test email sent successfully! Check your inbox.'
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );

  } catch (error: any) {
    console.error("❌ Exception in test-sendgrid function:", error);
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error.message,
        stack: error.stack,
        help: 'An unexpected error occurred. Check the stack trace for details.'
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
