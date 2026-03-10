import { NextRequest, NextResponse } from "next/server";
import twilio from "twilio";

const VoiceResponse = twilio.twiml.VoiceResponse;

export async function POST(req: NextRequest) {
  const body = await req.formData();
  // Log all params for debugging
  console.log("Voice webhook params:", Object.fromEntries(body.entries()));
  const to = (body.get("PhoneTo") as string) || (body.get("To") as string) || (body.get("to") as string);

  const twiml = new VoiceResponse();

  if (to) {
    // Normalize to E.164: strip everything except digits and leading +
    const normalized = to.startsWith("+") ? to : `+${to.replace(/\D/g, "")}`;
    const dial = twiml.dial({
      callerId: process.env.TWILIO_PHONE_NUMBER!,
      record: "record-from-ringing",
      recordingStatusCallback: `${process.env.NEXT_PUBLIC_APP_URL}/api/twilio/recording-status`,
      recordingStatusCallbackMethod: "POST",
    });
    dial.number(normalized);
  } else {
    twiml.say("No destination number provided.");
  }

  return new NextResponse(twiml.toString(), {
    headers: { "Content-Type": "text/xml" },
  });
}
