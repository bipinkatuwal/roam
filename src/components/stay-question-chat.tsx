import { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  type ScrollViewInstance,
  View,
} from "react-native";
import { SymbolView } from "expo-symbols";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PressableScale } from "@/components/pressable-scale";
import { ThemedText } from "@/components/themed-text";
import { colors, radius, spacing, type as typography } from "@/theme";

type TopicSample = {
  question: string;
  topic: string;
  answer: string;
  source: string;
};

type ChatMessage =
  | { id: number; kind: "question"; text: string }
  | {
      id: number;
      kind: "answer";
      topic: string;
      text: string;
      source: string;
    };

const topicSamples: TopicSample[] = [
  {
    question: "Are pets allowed?",
    topic: "Pet policy",
    answer: "Sample response: this stay's pet policy will appear here.",
    source: "Demo · pet policy · not verified for this stay",
  },
  {
    question: "What time is check-in?",
    topic: "Check-in",
    answer: "Sample response: this stay's check-in details will appear here.",
    source: "Demo · check-in · not verified for this stay",
  },
  {
    question: "What is the cancellation policy?",
    topic: "Cancellation",
    answer:
      "Sample response: this stay's cancellation terms will appear here.",
    source: "Demo · cancellation · not verified for this stay",
  },
  {
    question: "What amenities are included?",
    topic: "Amenities",
    answer: "Sample response: this stay's amenities will appear here.",
    source: "Demo · listing details · not verified for this stay",
  },
];

const initialMessages: ChatMessage[] = [
  { id: 0, kind: "question", text: "What should I know about this stay?" },
  {
    id: 1,
    kind: "answer",
    topic: "Stay details",
    text: "This sample exchange shows how stay answers will appear when connected.",
    source: "Demo · not verified for this stay",
  },
];

function AnswerCard({
  topic,
  text,
  source,
}: {
  topic: string;
  text: string;
  source: string;
}) {
  return (
    <View
      style={{
        alignSelf: "flex-start",
        width: "100%",
        maxWidth: 560,
        gap: spacing.md,
        padding: spacing.lg,
        borderWidth: 1,
        borderColor: colors.propertyPolicySurface,
        borderRadius: radius.lg,
        borderCurve: "continuous",
        backgroundColor: colors.propertyPolicySurface,
      }}
    >
      <ThemedText variant="button" selectable>
        {topic}
      </ThemedText>
      <ThemedText variant="body" selectable>
        {text}
      </ThemedText>
      <View
        style={{
          gap: spacing.xs,
          paddingTop: spacing.sm,
          borderTopWidth: 1,
          borderTopColor: colors.borderGray,
        }}
      >
        <ThemedText
          variant="caption"
          style={{ color: colors.propertyPolicyAccent }}
        >
          SOURCE
        </ThemedText>
        <ThemedText variant="caption" tone="secondary" selectable>
          {source}
        </ThemedText>
      </View>
    </View>
  );
}

export function StayQuestionChat({ stayId }: { stayId: string }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const nextId = useRef(initialMessages.length);
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace({ pathname: "/stay/[id]", params: { id: stayId } });
  };

  const sendQuestion = (questionText: string, sample?: TopicSample) => {
    const text = questionText.trim();
    if (!text) return;

    const answer = sample
      ? {
          topic: sample.topic,
          text: sample.answer,
          source: sample.source,
        }
      : {
          topic: "Stay details",
          text: "Sample response only. Live stay answers are not connected yet.",
          source: "Demo · not verified for this stay",
        };

    const questionId = nextId.current;
    nextId.current += 2;
    setMessages((current) => [
      ...current,
      { id: questionId, kind: "question", text },
      { id: questionId + 1, kind: "answer", ...answer },
    ]);
    if (!sample) setDraft("");
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.surfaceWhite }}>
      <StatusBar style="dark" />
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.md,
          paddingHorizontal: spacing.xl,
          paddingTop: insets.top + spacing.md,
          paddingBottom: spacing.md,
          borderBottomWidth: 1,
          borderBottomColor: colors.borderGray,
          backgroundColor: colors.surfaceWhite,
        }}
      >
        <PressableScale
          accessibilityLabel="Go back to stay details"
          onPress={goBack}
          style={{
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: radius.full,
            backgroundColor: colors.surfaceGray,
          }}
        >
          <SymbolView
            name={{ ios: "chevron.left", android: "arrow_back", web: "arrow_back" }}
            tintColor={colors.textPrimary}
            size={20}
          />
        </PressableScale>
        <View style={{ flex: 1, gap: spacing.xs }}>
          <ThemedText variant="button">Ask about this stay</ThemedText>
          <ThemedText variant="caption" tone="secondary">
            Sample chat · not connected
          </ThemedText>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          ref={scrollRef}
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={{
            gap: spacing.lg,
            padding: spacing.xl,
            paddingBottom: spacing.lg,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() =>
            scrollRef.current?.scrollToEnd({ animated: true })
          }
        >
          <View
            style={{
              gap: spacing.xs,
              padding: spacing.md,
              borderRadius: radius.md,
              backgroundColor: colors.surfaceGray,
            }}
          >
            <ThemedText
              variant="caption"
              style={{ color: colors.propertyPolicyAccent }}
            >
              DEMO CONVERSATION
            </ThemedText>
            <ThemedText variant="caption" tone="secondary">
              Answers are examples only and are not verified for this stay.
            </ThemedText>
          </View>

          {messages.map((message) =>
            message.kind === "question" ? (
              <View
                key={message.id}
                style={{
                  alignSelf: "flex-end",
                  maxWidth: "86%",
                  paddingHorizontal: spacing.lg,
                  paddingVertical: spacing.md,
                  borderRadius: radius.lg,
                  borderCurve: "continuous",
                  backgroundColor: colors.primaryYellow,
                }}
              >
                <ThemedText variant="body" selectable>
                  {message.text}
                </ThemedText>
              </View>
            ) : (
              <AnswerCard
                key={message.id}
                topic={message.topic}
                text={message.text}
                source={message.source}
              />
            ),
          )}
        </ScrollView>

        <ScrollView
          horizontal
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            gap: spacing.sm,
            paddingHorizontal: spacing.xl,
            paddingVertical: spacing.sm,
          }}
        >
          {topicSamples.map((sample) => (
            <PressableScale
              key={sample.topic}
              accessibilityLabel={`Ask: ${sample.question}`}
              onPress={() => sendQuestion(sample.question, sample)}
              style={{
                minHeight: 40,
                justifyContent: "center",
                paddingHorizontal: spacing.md,
                borderWidth: 1,
                borderColor: colors.borderGray,
                borderRadius: radius.full,
                backgroundColor: colors.surfaceGray,
              }}
            >
              <ThemedText variant="caption">{sample.question}</ThemedText>
            </PressableScale>
          ))}
        </ScrollView>

        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-end",
            gap: spacing.sm,
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.md,
            paddingBottom: insets.bottom + spacing.md,
            borderTopWidth: 1,
            borderTopColor: colors.borderGray,
            backgroundColor: colors.surfaceWhite,
          }}
        >
          <View
            style={{
              minHeight: 52,
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.sm,
              paddingHorizontal: spacing.md,
              borderWidth: 1,
              borderColor: colors.borderGray,
              borderRadius: radius.full,
              backgroundColor: colors.surfaceGray,
            }}
          >
            <SymbolView
              name={{
                ios: "bubble.left",
                android: "chat_bubble_outline",
                web: "chat_bubble_outline",
              }}
              tintColor={colors.textSecondary}
              size={18}
            />
            <TextInput
              accessibilityLabel="Ask a question about this stay"
              placeholder="Ask a question..."
              placeholderTextColor={colors.textTertiary}
              value={draft}
              onChangeText={setDraft}
              onSubmitEditing={() => sendQuestion(draft)}
              returnKeyType="send"
              style={{
                ...typography.body,
                minHeight: 48,
                flex: 1,
                paddingVertical: spacing.sm,
                color: colors.textPrimary,
              }}
            />
          </View>
          <PressableScale
            accessibilityLabel="Send question"
            disabled={!draft.trim()}
            onPress={() => sendQuestion(draft)}
            style={{
              width: 52,
              height: 52,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: radius.full,
              backgroundColor: draft.trim()
                ? colors.primaryYellow
                : colors.searchNeutral,
            }}
          >
            <SymbolView
              name={{
                ios: "arrow.up",
                android: "arrow_upward",
                web: "arrow_upward",
              }}
              tintColor={
                draft.trim() ? colors.textPrimary : colors.textTertiary
              }
              size={20}
            />
          </PressableScale>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
