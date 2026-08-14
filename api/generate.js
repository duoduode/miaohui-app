// Vercel Serverless Function
// 部署后访问路径为 /api/generate
// 需要在 Vercel 项目的环境变量里设置 ANTHROPIC_API_KEY

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "只支持 POST 请求" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "服务器未配置 ANTHROPIC_API_KEY，请检查环境变量" });
  }

  const { incoming, relation, goal, tone } = req.body || {};

  if (!incoming || typeof incoming !== "string" || !incoming.trim()) {
    return res.status(400).json({ error: "缺少消息内容" });
  }

  const toneValue = typeof tone === "number" ? tone : 50;
  const toneLabel = toneValue < 33 ? "偏委婉" : toneValue > 66 ? "偏直接" : "适中";
  const safeRelation = (relation || "对方").slice(0, 30);
  const safeGoal = (goal || "").slice(0, 200);
  const safeIncoming = incoming.trim().slice(0, 2000);

  const prompt = `你是一位高情商沟通顾问。有人收到了这样一条消息："${safeIncoming}"

发消息的人是对方的：${safeRelation}
${safeGoal ? `此人希望达到的效果：${safeGoal}` : ""}
语气倾向（0=非常委婉克制，100=非常直接坦率，当前值=${toneValue}，整体偏向${toneLabel}）

请给出4种风格有明显区分度的回复方案（例如温和缓和、幽默化解、坚定清晰、简洁直接等，可根据情境调整命名），每种方案都要贴合上面的语气倾向，并且是真正能直接发出去的完整回复文本，不要加引号、不要有多余解释。

只返回JSON数组，不要任何其他文字，不要markdown代码块标记，不要前后缀。格式严格如下：
[{"strategy":"风格名称，4个字以内","reply":"具体回复内容","reason":"为什么这样回，一句话，20字以内"}]`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-5",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      const msg = data?.error?.message || "调用 Claude API 失败";
      return res.status(response.status).json({ error: msg });
    }

    const text = (data.content || []).map((b) => b.text || "").join("\n");
    const clean = text.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(clean);
    } catch (e) {
      return res.status(502).json({ error: "AI 返回格式异常，请重试" });
    }

    if (!Array.isArray(parsed) || parsed.length === 0) {
      return res.status(502).json({ error: "AI 没有返回有效方案，请重试" });
    }

    return res.status(200).json({ replies: parsed });
  } catch (err) {
    return res.status(500).json({ error: "服务器出错，请稍后重试" });
  }
}
