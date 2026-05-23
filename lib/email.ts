import { Resend } from "resend";
import type { AssistantReplyEmailParams, BroadcastContact } from "@/lib/types";

let client: Resend | null = null;

export function getResend(): Resend {
    if (!client) {
        const token = process.env.RESEND_API_KEY;
        if (!token) {
            throw new Error("RESEND_API_KEY is not set");
        }
        client = new Resend(token);
    }
    return client;
}

function requireSender(): string {
    const from = process.env.SENDER_EMAIL;
    if (!from) {
        throw new Error("SENDER_EMAIL is not set");
    }
    return from;
}

export async function sendAssistantReplyEmail(args: AssistantReplyEmailParams) {
    await getResend().emails.send({
        from: requireSender(),
        to: args.to,
        subject: args.subject,
        text: args.textBody,
        headers: {
            "In-Reply-To": args.messageId,
            "References": args.messageId
        }
    });
}

export async function sendWelcomeEmail(to: string, displayName: string | null) {
    const name = displayName?.trim() || "there";

    await getResend().emails.send({
        from: requireSender(),
        to: to,
        subject: "Welcome to Email Assistant!",
        text: `Hi ${name},\n\nWelcome to Email Assistant! I'm here to help you with any questions you have.\n\nJust reply to this email anytime!\n\nBest,\nEmail Assistant`
    });
}

export async function sendBroadcastEmails(
    contacts: BroadcastContact[],
    subject: string,
    body: string
): Promise<number> {
    const from = requireSender();
    let sentCount = 0;
    for (const c of contacts) {
        await getResend().emails.send({
            from: from,
            to: c.email,
            subject: subject,
            text: body,
        });
        sentCount++;
    }
    return sentCount;
}