import twilio from "twilio";

class SmsService {
    private client: twilio.Twilio | null = null;
    private twilioPhoneNumber: string | null = null;
    private mockMode: boolean = false;

    constructor() {
        const accountSid = process.env.TWILIO_ACCOUNT_SID;
        const authToken = process.env.TWILIO_AUTH_TOKEN;
        const phoneNumber = process.env.TWILIO_PHONE_NUMBER;

        if (!accountSid || !authToken || !phoneNumber) {
            console.warn("[SmsService] Twilio credentials missing in environment variables. Running in MOCK MODE.");
            this.mockMode = true;
        } else {
            try {
                this.client = twilio(accountSid, authToken);
                this.twilioPhoneNumber = phoneNumber;
                console.log("[SmsService] Twilio client initialized successfully.");
            } catch (error) {
                console.error("[SmsService] Failed to initialize Twilio client. Running in MOCK MODE.");
                this.mockMode = true;
            }
        }
    }

    async sendSms(phoneNumber: string, message: string): Promise<boolean> {
        if (this.mockMode || !this.client) {
            console.log("========== SMS MOCK MODE ==========");
            console.log(`To: ${phoneNumber}`);
            console.log(`Message: ${message}`);
            console.log("===================================");
            return true;
        }

        try {
            await this.client.messages.create({
                body: message,
                from: this.twilioPhoneNumber!,
                to: phoneNumber
            });
            console.log(`[SmsService] Successfully sent SMS to ${phoneNumber}`);
            return true;
        } catch (error: any) {
            // Safely log provider error without exposing secrets
            console.error("[SmsService] Failed to send SMS.");
            console.error(`Error Code: ${error.code}, Message: ${error.message}`);
            return false;
        }
    }
}

export default new SmsService();
