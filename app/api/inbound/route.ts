import { NextResponse } from "next/server";
import OpenAI from "openai";
import { Resend } from "resend";
import { saveMessage, upsertContactFromInbound, shouldSendWelcome, markWelcomeSent } from "@/lib/db"
import { sendWelcomeEmail, sendAssistantReplyEmail } from "@/lib/email"
import { inboundAssistantSystemPrompt } from "@/lib/prompts/inbound-assistant";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
    const body = await request.json();

    if (body.type !== 'email.received') {
        return NextResponse.json({ status: "not an inbound email, skipped" })
    }

    const emailId = body.data?.email_id;
    if (!emailId) {
        return NextResponse.json({ status: "no email_id, skipped" })
    }

    // Fetch full email content using email_id
    const { data: emailData, error } = await resend.emails.receiving.get(emailId);

    if (error || !emailData) {
        console.error("[inbound] failed to fetch email", error)
        return NextResponse.json({ status: "failed to fetch email" }, { status: 500 })
    }

    console.log("EMAIL DATA:", JSON.stringify(emailData, null, 2))

    const senderEmail = emailData.from;
    const displayName = null;
    const subject = emailData.subject || "(no subject)";
    const userMessage = (emailData.text || "").trim();
    const messageId = emailId;

    if (!userMessage) {
        return NextResponse.json({ status: "empty message, skipped" })
    }

    const conversationKey = messageId;

    await upsertContactFromInbound(senderEmail, displayName);

    if (await shouldSendWelcome(senderEmail)) {
        try {
            await sendWelcomeEmail(senderEmail, displayName);
            await markWelcomeSent(senderEmail)
        } catch (err) {
            console.error("[inbound] welcome failed", err)
        }
    }

    await saveMessage(conversationKey, "user", userMessage);

    const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
            { role: "system", content: inboundAssistantSystemPrompt },
            { role: "user", content: userMessage }
        ],
        max_tokens: 1024
    });

    const reply = response.choices[0]?.message?.content || "Sorry I can't generate a response right now";

    await sendAssistantReplyEmail({
        to: senderEmail,
        subject: subject.startsWith("Re:") ? subject : `Re: ${subject}`,
        textBody: reply,
        messageId: messageId
    })

    await saveMessage(conversationKey, "assistant", reply);

    console.log(`[inbound] replied to ${senderEmail} | inbound: ${messageId}`)
    console.log(`[outbound] replied with: ${reply}`)

    return NextResponse.json({ status: "ok" })
}