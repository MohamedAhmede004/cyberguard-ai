import type { Metadata } from "next";
import { Bot } from "lucide-react";

import { aiEnabled, aiModelName } from "@/lib/ai/gemini";
import { AssistantPanel } from "@/components/tools/assistant-panel";
import { ToolHeader } from "@/components/tools/tool-header";

export const metadata: Metadata = { title: "AI Security Assistant", robots: { index: false } };

export default function AssistantPage() {
  return (
    <div className="mx-auto max-w-[900px]">
      <ToolHeader
        icon={Bot}
        title="Security assistant"
        description="Ask in English or Arabic about a wrong click, a shared code, a suspicious call or attachment. An AI model writes the answer and refuses anything outside digital safety. · اسأل بالعربي أو الإنجليزي عن لينك غريب أو إيميل أو مكالمة مشبوهة. الإجابة يكتبها موديل ذكاء اصطناعي، وبيرفض أي سؤال برة مجال الأمان الرقمي."
        badge="Live"
      />
      <AssistantPanel aiEnabled={aiEnabled} aiModel={aiEnabled ? aiModelName() : null} />
    </div>
  );
}
