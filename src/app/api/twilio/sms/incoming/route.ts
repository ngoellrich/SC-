import { NextRequest, NextResponse } from "next/server";
import twilio from "twilio";

const MessagingResponse = twilio.twiml.MessagingResponse;

export async function POST(req: NextRequest) {
  const body = await req.formData();
  const from = body.get("From") as string;
  const messageBody = body.get("Body") as string;

  // TODO: persist inbound SMS to DB keyed by phone number → contact/lead
  console.log(`Inbound SMS from ${from}: ${messageBody}`);

  // Acknowledge receipt (no auto-reply)
  const twiml = new MessagingResponse();
  return new NextResponse(twiml.toString(), {
    headers: { "Content-Type": "text/xml" },
  });
}
