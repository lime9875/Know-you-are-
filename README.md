# A0M Talents v26 (Dual-Origin: Cloudflare Worker + GitHub Pages)

- يدعم العمل على Cloudflare Worker مباشرة (نفس الدومين).
- يدعم ربط GitHub Pages (مثل `https://me9875.github.io`) بالـ Worker عبر `<meta name="a0m-worker-api" content="https://YOUR-WORKER.workers.dev">` مع CORS مضبوط لـ `OPTIONS` و`POST`.
- يبقي Supabase مخفياً بالكامل في الخلفية (Worker Secrets فقط).
