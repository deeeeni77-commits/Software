import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { listAnalyses, saveAnalysis } from "./db";

const inputSchema = z.object({
  projectName: z.string().trim().min(2).max(160),
  complexity: z.number().int().min(1).max(5),
  teamSize: z.number().int().min(1).max(5),
  repeatability: z.number().int().min(1).max(5),
  qualitySensitivity: z.number().int().min(1).max(5),
  deliveryPressure: z.number().int().min(1).max(5),
});

function calculate(input: z.infer<typeof inputSchema>) {
  const automationShare = Math.round(Math.min(92, Math.max(18,
    24 + input.complexity * 6 + input.repeatability * 7 + input.deliveryPressure * 5 + input.teamSize * 2 - input.qualitySensitivity * 1.5
  )));
  const manualShare = 100 - automationShare;
  const qualityScore = Math.round(Math.min(98, 62 + input.qualitySensitivity * 5 + input.repeatability * 2 + manualShare * 0.08));
  const speedScore = Math.round(Math.min(98, 50 + input.deliveryPressure * 6 + automationShare * 0.28 + input.teamSize * 2));
  const balanceScore = Math.round((qualityScore * 0.55 + speedScore * 0.45));
  const strategy = automationShare >= 70 ? "خودکارمحور" : automationShare <= 38 ? "دستی‌محور" : "ترکیبی هوشمند";
  const confidence = Math.round(Math.min(96, 63 + Math.abs(automationShare - 50) * 0.35 + input.repeatability * 2));
  const rationale = strategy === "خودکارمحور"
    ? `با توجه به تکرارپذیری ${input.repeatability}/۵ و فشار تحویل ${input.deliveryPressure}/۵، اتوماسیون رگرسیون بیشترین اهرم را برای کوتاه‌کردن چرخه تحویل دارد. تست دستی را برای سناریوهای اکتشافی و تجربه کاربری حفظ کنید.`
    : strategy === "دستی‌محور"
      ? `پروژه سیگنال بالایی برای قضاوت انسانی دارد. ابتدا تست دستی اکتشافی، تجربه کاربری و سناریوهای پیچیده را تثبیت کنید و فقط مسیرهای پایدار را خودکار کنید.`
      : `بهترین نقطه شروع، ترکیب دو رویکرد است: مسیرهای پرتکرار و پایدار را خودکار کنید و ظرفیت تست دستی را برای تجربه کاربری، خطاهای پیچیده و پذیرش محصول نگه دارید.`;
  return { qualityScore, speedScore, balanceScore, automationShare, manualShare, strategy, confidence, rationale };
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => { ctx.res.clearCookie(COOKIE_NAME, { ...getSessionCookieOptions(ctx.req), maxAge: -1 }); return { success: true } as const; }),
  }),
  analysis: router({
    run: publicProcedure.input(inputSchema).mutation(async ({ input }) => {
      const result = calculate(input);
      return saveAnalysis({ ...input, ...result });
    }),
    history: publicProcedure.query(() => listAnalyses()),
  }),
});

export type AppRouter = typeof appRouter;
