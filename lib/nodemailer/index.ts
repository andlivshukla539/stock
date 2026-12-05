import nodemailer from 'nodemailer';
import {WELCOME_EMAIL_TEMPLATE, NEWS_SUMMARY_EMAIL_TEMPLATE} from "@/lib/nodemailer/templates";

export const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.NODEMAILER_EMAIL!,
        pass: process.env.NODEMAILER_PASSWORD!,
    }
})

export const sendWelcomeEmail = async ({ email, name, intro }: WelcomeEmailData) => {
    const htmlTemplate = WELCOME_EMAIL_TEMPLATE
        .replace('{{name}}', name)
        .replace('{{intro}}', intro);

    const mailOptions = {
        from: `"Signalist" <${process.env.NODEMAILER_EMAIL}>`,
        to: email,
        subject: `Welcome to Signalist - your stock market toolkit is ready!`,
        text: 'Thanks for joining Signalist',
        html: htmlTemplate,
    }

    await transporter.sendMail(mailOptions);
}

const shell = (title: string, body: string) => `
<div style="background:#050505;padding:32px 16px;font-family:-apple-system,'Segoe UI',Roboto,sans-serif">
  <div style="max-width:520px;margin:0 auto;background:#141414;border:1px solid #30333A;border-radius:14px;overflow:hidden">
    <div style="padding:24px 28px;border-bottom:1px solid #30333A">
      <span style="color:#FDD458;font-size:13px;font-weight:700;letter-spacing:2px;text-transform:uppercase">Signalist</span>
      <h1 style="color:#F8FAFC;font-size:21px;margin:10px 0 0">${title}</h1>
    </div>
    <div style="padding:24px 28px;color:#CCDADC;font-size:15px;line-height:1.6">${body}</div>
    <div style="padding:16px 28px;border-top:1px solid #30333A;color:#9095A1;font-size:12px">
      Signalist is an educational tool, not investment advice.
    </div>
  </div>
</div>`;

export const sendPasswordResetEmail = async ({
    email,
    name,
    url,
}: {
    email: string;
    name?: string;
    url: string;
}) => {
    const html = shell(
        'Reset your password',
        `<p>Hi ${name || 'there'},</p>
         <p>We received a request to reset the password for your Signalist account. This link expires in one hour.</p>
         <p style="margin:26px 0">
           <a href="${url}" style="background:#E8BA40;color:#0b0b0b;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:8px;display:inline-block">Choose a new password</a>
         </p>
         <p style="color:#9095A1;font-size:13px">If you didn’t ask for this, you can safely ignore the email — your password stays unchanged.</p>`
    );

    await transporter.sendMail({
        from: `"Signalist" <${process.env.NODEMAILER_EMAIL}>`,
        to: email,
        subject: 'Reset your Signalist password',
        text: `Reset your Signalist password: ${url}`,
        html,
    });
};

export const sendPriceAlertEmail = async ({
    email,
    alerts,
}: {
    email: string;
    alerts: Array<{ symbol: string; company: string; condition: 'above' | 'below'; target: number; price: number }>;
}) => {
    const rows = alerts
        .map((alert) => {
            const verb = alert.condition === 'above' ? 'rose above' : 'fell below';
            return `<li style="margin-bottom:10px"><strong style="color:#F8FAFC">${alert.symbol}</strong> ${verb} your target of $${alert.target.toFixed(2)} — now trading at $${alert.price.toFixed(2)} <span style="color:#9095A1">(${alert.company})</span></li>`;
        })
        .join('');

    const html = shell(
        'A price alert was triggered',
        `<p>One of your Signalist alerts just fired:</p><ul style="padding-left:18px">${rows}</ul>
         <p style="color:#9095A1;font-size:13px">Manage your alerts on each stock page.</p>`
    );

    await transporter.sendMail({
        from: `"Signalist Alerts" <${process.env.NODEMAILER_EMAIL}>`,
        to: email,
        subject: `🔔 Price alert: ${alerts.map((alert) => alert.symbol).join(', ')}`,
        text: alerts.map((alert) => `${alert.symbol} is ${alert.condition} ${alert.target} (now ${alert.price})`).join('\n'),
        html,
    });
};

export const sendNewsSummaryEmail = async (
    { email, date, newsContent }: { email: string; date: string; newsContent: string }
): Promise<void> => {
    const htmlTemplate = NEWS_SUMMARY_EMAIL_TEMPLATE
        .replace('{{date}}', date)
        .replace('{{newsContent}}', newsContent);

    const mailOptions = {
        from: `"Signalist News" <${process.env.NODEMAILER_EMAIL}>`,
        to: email,
        subject: `📈 Market News Summary Today - ${date}`,
        text: `Today's market news summary from Signalist`,
        html: htmlTemplate,
    };

    await transporter.sendMail(mailOptions);
};
