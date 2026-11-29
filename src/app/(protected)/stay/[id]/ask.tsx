import { useLocalSearchParams } from "expo-router";

import { StayQuestionChat } from "@/components/stay-question-chat";

export default function StayQuestionChatRoute() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const id = Array.isArray(params.id) ? params.id[0] ?? "" : params.id ?? "";

  return <StayQuestionChat stayId={id} />;
}
