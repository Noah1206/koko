import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const colors = {
  orange: "#ea5c2a",
  black: "#1e1e1e",
  off: "#fcfaff",
  gray: "#85818b",
  line: "#e6e1e8",
  cream: "#fff5ef",
};

type Message = {
  id: number;
  from: "harin" | "user";
  text: string;
  note?: string;
};

const firstMessages: Message[] = [
  {
    id: 1,
    from: "harin",
    text: "Hey, I’m Harin. 부산 친구라고 생각하면 돼 🙂",
    note: "I’ll keep Korean easy, but real.",
  },
  {
    id: 2,
    from: "harin",
    text: "오늘은 식당에서 주문하는 상황 해보자. 너는 손님, 나는 식당 이모야.",
  },
  {
    id: 3,
    from: "harin",
    text: "Start simple: “돼지국밥 하나 주세요.” Try it!",
  },
];

const quickReplies = ["돼지국밥 하나 주세요.", "How do I say it naturally?", "Show Busan version"];

export default function LocalinguaApp() {
  const [started, setStarted] = useState(false);
  const [messages, setMessages] = useState<Message[]>(firstMessages);
  const [input, setInput] = useState("");
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const enter = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const { width } = Dimensions.get("window");

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 2800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 2800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [enter, pulse]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const nextId = messages.length + 1;
    setMessages((current) => [
      ...current,
      { id: nextId, from: "user", text: trimmed },
      {
        id: nextId + 1,
        from: "harin",
        text:
          trimmed.includes("Busan") || trimmed.includes("version")
            ? "부산에서는 친구끼리 조금 더 편하게 “돼지국밥 하나 주이소”처럼 말할 수 있어. 근데 처음 가는 식당이면 “주세요”가 더 안전해."
            : "좋다. 완전 통했어. 조금 더 자연스럽게는 “돼지국밥 하나 주세요” 이렇게 붙여서 말하면 돼.",
        note: "Feedback only appears when you ask for it.",
      },
    ]);
    setInput("");
    setStarted(true);
    setFeedbackOpen(false);
  };

  const glowX = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [-18, 18],
  });

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.root}>
      <StatusBar style="dark" />
      <View style={[styles.phone, { width: Math.min(width, 430) }]}>
        <Animated.View style={[styles.glow, { transform: [{ translateX: glowX }] }]}>
          <LinearGradient
            colors={["rgba(234,92,42,0)", "rgba(234,92,42,0.16)", "rgba(234,92,42,0.03)"]}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        <SafeAreaView style={styles.safe}>
          <View style={styles.brandRow}>
            <View>
              <Text style={styles.brand}>LOCALINGUA</Text>
              <Text style={styles.tagline}>TALK WITH A REAL KOREAN FRIEND</Text>
            </View>
            <View style={styles.livePill}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>Harin</Text>
            </View>
          </View>

          {!started ? (
            <Animated.View
              style={[
                styles.intro,
                {
                  opacity: enter,
                  transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [-28, 0] }) }],
                },
              ]}
            >
              <FriendCard />
              <Text style={styles.eyebrow}>FIRST FRIEND / BUSAN</Text>
              <Text style={styles.title}>Learn the Korean people actually speak.</Text>
              <Text style={styles.subtitle}>
                No textbook drill. Start one real conversation with Harin, your Busan friend.
              </Text>
              <Pressable style={styles.primaryButton} onPress={() => setStarted(true)}>
                <Text style={styles.primaryText}>Start talking</Text>
                <Text style={styles.primaryArrow}>→</Text>
              </Pressable>
            </Animated.View>
          ) : (
            <View style={styles.chatLayout}>
              <View style={styles.missionCard}>
                <Text style={styles.missionLabel}>TODAY’S SITUATION</Text>
                <Text style={styles.missionTitle}>Order food in Busan</Text>
                <Text style={styles.missionCopy}>Goal: say one useful sentence naturally, then ask for help only if you want it.</Text>
              </View>

              <ScrollView style={styles.chat} contentContainerStyle={styles.chatContent} showsVerticalScrollIndicator={false}>
                {messages.map((message) => (
                  <View key={message.id} style={[styles.bubble, message.from === "user" ? styles.userBubble : styles.harinBubble]}>
                    {message.from === "harin" ? <Text style={styles.speaker}>Harin</Text> : null}
                    <Text style={[styles.bubbleText, message.from === "user" && styles.userText]}>{message.text}</Text>
                    {message.note ? <Text style={styles.note}>{message.note}</Text> : null}
                  </View>
                ))}

                {feedbackOpen ? (
                  <View style={styles.feedbackCard}>
                    <Text style={styles.feedbackLabel}>NATURAL TIP</Text>
                    <Text style={styles.feedbackText}>
                      “하나 주세요” is safe and polite. “주이소” feels more Busan, but use it after you understand the mood.
                    </Text>
                  </View>
                ) : null}
              </ScrollView>

              <View style={styles.actions}>
                <Pressable style={styles.secondaryButton} onPress={() => setFeedbackOpen((value) => !value)}>
                  <Text style={styles.secondaryText}>{feedbackOpen ? "Hide feedback" : "Make it natural"}</Text>
                </Pressable>
                <Pressable style={[styles.secondaryButton, saved && styles.savedButton]} onPress={() => setSaved(true)}>
                  <Text style={[styles.secondaryText, saved && styles.savedText]}>{saved ? "Saved ✓" : "Save phrase"}</Text>
                </Pressable>
              </View>

              <View style={styles.quickRow}>
                {quickReplies.map((reply) => (
                  <Pressable key={reply} style={styles.quickChip} onPress={() => sendMessage(reply)}>
                    <Text style={styles.quickText}>{reply}</Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.inputRow}>
                <Pressable style={styles.voiceButton}>
                  <Text style={styles.voiceText}>🎙</Text>
                </Pressable>
                <TextInput
                  value={input}
                  onChangeText={setInput}
                  placeholder="Reply to Harin..."
                  placeholderTextColor="#aaa5ae"
                  style={styles.input}
                  returnKeyType="send"
                  onSubmitEditing={() => sendMessage(input)}
                />
                <Pressable style={styles.sendButton} onPress={() => sendMessage(input || "돼지국밥 하나 주세요.")}>
                  <Text style={styles.sendText}>Send</Text>
                </Pressable>
              </View>
            </View>
          )}
        </SafeAreaView>
      </View>
    </KeyboardAvoidingView>
  );
}

function FriendCard() {
  return (
    <View style={styles.friendWrap}>
      <View style={styles.friendShadow} />
      <View style={styles.friendCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>하</Text>
        </View>
        <View style={styles.friendInfo}>
          <Text style={styles.friendName}>Harin</Text>
          <Text style={styles.friendMeta}>Busan · playful · not a teacher</Text>
        </View>
        <View style={styles.soundWave}>
          {[24, 38, 54, 34, 46].map((height, index) => (
            <View key={`${height}-${index}`} style={[styles.waveBar, { height }]} />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    backgroundColor: colors.off,
  },
  phone: {
    flex: 1,
    maxWidth: 430,
    overflow: "hidden",
    backgroundColor: colors.off,
  },
  glow: {
    position: "absolute",
    left: -100,
    right: -100,
    bottom: -170,
    height: 380,
    borderRadius: 999,
  },
  safe: {
    flex: 1,
    paddingHorizontal: 22,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingTop: 18,
    paddingBottom: 12,
  },
  brand: {
    color: colors.orange,
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: 2.4,
  },
  tagline: {
    color: colors.gray,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.8,
    marginTop: 6,
  },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    borderWidth: 1,
    borderColor: "rgba(30,30,30,0.1)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 99,
    backgroundColor: "#2bd36f",
  },
  liveText: {
    color: colors.black,
    fontSize: 12,
    fontWeight: "900",
  },
  intro: {
    flex: 1,
    justifyContent: "center",
    paddingBottom: 24,
  },
  friendWrap: {
    height: 244,
    justifyContent: "center",
    marginBottom: 28,
  },
  friendShadow: {
    position: "absolute",
    alignSelf: "center",
    width: 285,
    height: 168,
    borderRadius: 34,
    backgroundColor: colors.orange,
    transform: [{ rotate: "8deg" }, { translateY: 18 }],
  },
  friendCard: {
    alignSelf: "center",
    width: 306,
    minHeight: 188,
    borderRadius: 34,
    backgroundColor: "rgba(252,250,255,0.98)",
    borderWidth: 1,
    borderColor: "rgba(30,30,30,0.08)",
    padding: 24,
    shadowColor: "#000",
    shadowOpacity: 0.14,
    shadowOffset: { width: 0, height: 18 },
    shadowRadius: 30,
    transform: [{ rotate: "-5deg" }],
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.black,
    marginBottom: 18,
  },
  avatarText: {
    color: colors.off,
    fontSize: 28,
    fontWeight: "900",
  },
  friendInfo: {
    marginBottom: 18,
  },
  friendName: {
    color: colors.black,
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: -1.5,
  },
  friendMeta: {
    color: colors.gray,
    fontSize: 13,
    fontWeight: "800",
    marginTop: 4,
  },
  soundWave: {
    height: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  waveBar: {
    width: 8,
    borderRadius: 99,
    backgroundColor: colors.orange,
  },
  eyebrow: {
    color: colors.orange,
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 2.4,
    marginBottom: 16,
  },
  title: {
    color: colors.black,
    fontSize: 43,
    fontWeight: "900",
    letterSpacing: -2.2,
    lineHeight: 46,
  },
  subtitle: {
    color: colors.gray,
    fontSize: 18,
    fontWeight: "800",
    lineHeight: 26,
    marginTop: 20,
    marginBottom: 28,
  },
  primaryButton: {
    minHeight: 66,
    borderRadius: 22,
    backgroundColor: colors.orange,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.orange,
    shadowOpacity: 0.22,
    shadowOffset: { width: 0, height: 16 },
    shadowRadius: 28,
  },
  primaryText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "900",
  },
  primaryArrow: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "900",
    marginLeft: 12,
    marginTop: -3,
  },
  chatLayout: {
    flex: 1,
  },
  missionCard: {
    backgroundColor: colors.black,
    borderRadius: 26,
    padding: 20,
    marginTop: 8,
    marginBottom: 14,
  },
  missionLabel: {
    color: colors.orange,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.6,
  },
  missionTitle: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: -0.9,
    marginTop: 8,
  },
  missionCopy: {
    color: "rgba(255,255,255,0.64)",
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
    marginTop: 8,
  },
  chat: {
    flex: 1,
  },
  chatContent: {
    paddingVertical: 6,
    gap: 12,
  },
  bubble: {
    maxWidth: "88%",
    borderRadius: 24,
    padding: 16,
  },
  harinBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.line,
  },
  userBubble: {
    alignSelf: "flex-end",
    backgroundColor: colors.orange,
  },
  speaker: {
    color: colors.orange,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
    marginBottom: 6,
  },
  bubbleText: {
    color: colors.black,
    fontSize: 16,
    fontWeight: "800",
    lineHeight: 23,
  },
  userText: {
    color: "#fff",
  },
  note: {
    color: colors.gray,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 8,
  },
  feedbackCard: {
    alignSelf: "stretch",
    backgroundColor: colors.cream,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(234,92,42,0.18)",
    padding: 18,
  },
  feedbackLabel: {
    color: colors.orange,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  feedbackText: {
    color: colors.black,
    fontSize: 15,
    fontWeight: "800",
    lineHeight: 22,
    marginTop: 8,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    paddingTop: 10,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 16,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryText: {
    color: colors.black,
    fontSize: 13,
    fontWeight: "900",
  },
  savedButton: {
    backgroundColor: colors.black,
    borderColor: colors.black,
  },
  savedText: {
    color: "#fff",
  },
  quickRow: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 10,
  },
  quickChip: {
    flexShrink: 1,
    borderRadius: 999,
    backgroundColor: "rgba(234,92,42,0.08)",
    borderWidth: 1,
    borderColor: "rgba(234,92,42,0.14)",
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  quickText: {
    color: colors.orange,
    fontSize: 11,
    fontWeight: "900",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingBottom: 14,
  },
  voiceButton: {
    width: 48,
    height: 48,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.black,
  },
  voiceText: {
    fontSize: 20,
  },
  input: {
    flex: 1,
    height: 48,
    borderRadius: 18,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    color: colors.black,
    fontSize: 15,
    fontWeight: "800",
  },
  sendButton: {
    height: 48,
    borderRadius: 18,
    backgroundColor: colors.orange,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  sendText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "900",
  },
});
