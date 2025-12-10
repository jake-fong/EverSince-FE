import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { errorMessage, digest } = await request.json();
    const webhookUrl = process.env.DISCORD_WEBHOOK_URL;

    if (!webhookUrl) {
      return NextResponse.json({ error: 'Webhook URL not configured' }, { status: 500 });
    }

    const payload = {
      embeds: [
        {
          title: "🚨 EverSince Runtime Error",
          description: `\`\`\`${errorMessage?.slice(0, 2000) || "Unknown error"}\`\`\``,
          color: 15158332, // Red
          fields: [
            { name: "Digest ID", value: digest || "N/A", inline: true },
            { name: "Environment", value: process.env.NODE_ENV || "development", inline: true },
            { 
              name: "Commit", 
              value: process.env.VERCEL_GIT_COMMIT_MESSAGE || "Unknown", 
              inline: false 
            },
            { 
              name: "Time", 
              value: new Date().toLocaleString(), 
              inline: false 
            }
          ]
        }
      ]
    };

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'Discord rejected payload' }, { status: response.status });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Crash Notification Failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}