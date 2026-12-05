import {inngest} from "@/lib/inngest/client";
import {NEWS_SUMMARY_EMAIL_PROMPT, PERSONALIZED_WELCOME_EMAIL_PROMPT} from "@/lib/inngest/prompts";
import { sendNewsSummaryEmail, sendPriceAlertEmail, sendWelcomeEmail} from "@/lib/nodemailer";
import {getAllUsersForNewsEmail} from "@/lib/data/users";
import { getWatchlistSymbolsByEmail } from "@/lib/data/watchlist";
import { getActiveAlerts, markAlertTriggered } from "@/lib/data/alerts";
import { getPreferences } from "@/lib/data/preferences";
import { getNews, getStockSnapshot } from "@/lib/actions/finnhub.actions";
import { getFormattedTodayDate } from "@/lib/utils";

export const sendSignUpEmail = inngest.createFunction(
    { id: 'sign-up-email' },
    { event: 'app/user.created'},
    async ({ event, step }) => {
        const userProfile = `
            - Country: ${event.data.country}
            - Investment goals: ${event.data.investmentGoals}
            - Risk tolerance: ${event.data.riskTolerance}
            - Preferred industry: ${event.data.preferredIndustry}
        `

        const prompt = PERSONALIZED_WELCOME_EMAIL_PROMPT.replace('{{userProfile}}', userProfile)

        const response = await step.ai.infer('generate-welcome-intro', {
            model: step.ai.models.gemini({ model: 'gemini-2.5-flash-lite' }),
            body: {
                contents: [
                    {
                        role: 'user',
                        parts: [
                            { text: prompt }
                        ]
                    }]
            }
        })

        await step.run('send-welcome-email', async () => {
            const part = response.candidates?.[0]?.content?.parts?.[0];
            const introText = (part && 'text' in part ? part.text : null) ||'Thanks for joining Signalist. You now have the tools to track markets and make smarter moves.'

            const { data: { email, name } } = event;

            return await sendWelcomeEmail({ email, name, intro: introText });
        })

        return {
            success: true,
            message: 'Welcome email sent successfully'
        }
    }
)

export const checkPriceAlerts = inngest.createFunction(
    { id: 'check-price-alerts' },
    { cron: '*/15 * * * *' },
    async ({ step }) => {
        const alerts = await step.run('load-active-alerts', getActiveAlerts);

        if (alerts.length === 0) return { success: true, message: 'No active alerts' };

        const symbols = [...new Set(alerts.map((alert) => alert.symbol))];

        const quotes = await step.run('load-quotes', async () => {
            const snapshots = await Promise.all(
                symbols.map(async (symbol) => [symbol, await getStockSnapshot(symbol)] as const)
            );

            const map: Record<string, StockSnapshot> = {};
            for (const [symbol, snapshot] of snapshots) {
                if (snapshot) map[symbol] = snapshot;
            }

            return map;
        });

        const triggered = alerts.filter((alert) => {
            const quote = quotes[alert.symbol];
            if (!quote) return false;

            return alert.condition === 'above' ? quote.price >= alert.target : quote.price <= alert.target;
        });

        if (triggered.length === 0) {
            return { success: true, message: `Checked ${alerts.length} alert(s), none triggered` };
        }

        for (const alert of triggered) {
            await step.run(`mark-alert-${alert.id}`, () => markAlertTriggered(alert.id));
        }

        const grouped = new Map<string, Array<{ symbol: string; company: string; condition: 'above' | 'below'; target: number; price: number }>>();

        for (const alert of triggered) {
            const quote = quotes[alert.symbol];
            if (!quote) continue;

            const list = grouped.get(alert.email) ?? [];
            list.push({
                symbol: alert.symbol,
                company: alert.company,
                condition: alert.condition,
                target: alert.target,
                price: quote.price,
            });
            grouped.set(alert.email, list);
        }

        for (const [email, list] of grouped) {
            await step.run(`send-alert-${email}`, () => sendPriceAlertEmail({ email, alerts: list }));
        }

        return { success: true, message: `Triggered ${triggered.length} alert(s)` };
    }
)

export const sendDailyNewsSummary = inngest.createFunction(
    { id: 'daily-news-summary' },
    [ { event: 'app/send.daily.news' }, { cron: '0 12 * * *' } ],
    async ({ step }) => {
        // Step #1: Get all users for news delivery
        const allUsers = (await step.run('get-all-users', getAllUsersForNewsEmail)) ?? []

        // Respect the per-user digest opt-out from Settings.
        const optedIn = await Promise.all(
            allUsers.map(async (user) => ({ user, preferences: await getPreferences(user.id) }))
        )
        const users = optedIn.filter(({ preferences }) => preferences.digestEnabled).map(({ user }) => user)

        if(users.length === 0) return { success: false, message: 'No users found for news email' };

        // Step #2: One step per user so a single failure retries independently
        // instead of failing the whole batch.
        const prepared: Array<{ user: UserForNewsEmail; articles: MarketNewsArticle[] }> = [];

        for (const user of users) {
            const articles = await step.run(`prepare-news-${user.id}`, async () => {
                const symbols = await getWatchlistSymbolsByEmail(user.email);
                const personalized = (await getNews(symbols)).slice(0, 6);

                if (personalized.length > 0) return personalized;

                return (await getNews()).slice(0, 6);
            });

            prepared.push({ user, articles });
        }

        // Step #3: Summarize each user's news with Gemini
        const userNewsSummaries: Array<{ user: UserForNewsEmail; newsContent: string }> = [];

        for (const { user, articles } of prepared) {
            if (articles.length === 0) continue;

            try {
                const prompt = NEWS_SUMMARY_EMAIL_PROMPT.replace('{{newsData}}', JSON.stringify(articles, null, 2));

                const response = await step.ai.infer(`summarize-news-${user.id}`, {
                    model: step.ai.models.gemini({ model: 'gemini-2.5-flash-lite' }),
                    body: {
                        contents: [{ role: 'user', parts: [{ text: prompt }] }]
                    }
                });

                const part = response.candidates?.[0]?.content?.parts?.[0];
                const newsContent = (part && 'text' in part ? part.text : null) || 'No market news.';

                userNewsSummaries.push({ user, newsContent });
            } catch (error) {
                console.error('Failed to summarize news for:', user.email, error);
            }
        }

        // Step #4: Send the emails, one retryable step per recipient
        for (const { user, newsContent } of userNewsSummaries) {
            await step.run(`send-news-email-${user.id}`, async () => {
                await sendNewsSummaryEmail({
                    email: user.email,
                    date: getFormattedTodayDate(),
                    newsContent,
                });
            });
        }

        return {
            success: true,
            message: `Daily news summary sent to ${userNewsSummaries.length} subscriber(s)`,
        }
    }
)
