import { useRef, useState } from "react";
import { View, Text, TextInput, Pressable, ActivityIndicator } from "react-native";
import { useAuth } from "@/context/AuthContext";
import { sendContactMessage } from "@/services/contactService";
import { styles } from "@/styles/nativeResourceStyles";

const SUBJECTS = ["General Question", "Feedback or Suggestion", "Report a Problem", "Delete My Data", "Other"];

export default function NativeContactForm() {
    const { user } = useAuth();
    const [name, setName] = useState(user ? `${user.firstName} ${user.lastName}`.trim() : "");
    const [email, setEmail] = useState(user?.email ?? "");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState("");
    const [success, setSuccess] = useState(false);
    const sending = useRef(false);

    const submit = async () => {
        if (sending.current) return;
        setSuccess(false);
        const payload = { name: name.trim(), email: email.trim(), subject, message: message.trim() };
        if (payload.name.length < 2 || payload.name.length > 60) return setStatus("Enter your full name (2–60 characters).");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email) || payload.email.length > 100) return setStatus("Enter a valid email address.");
        if (!SUBJECTS.includes(subject)) return setStatus("Please select a subject.");
        if (payload.message.length < 10 || payload.message.length > 1000) return setStatus("Enter a message of 10–1000 characters.");
        sending.current = true;
        setBusy(true); setStatus("");
        try {
            const result = await sendContactMessage(payload);
            setSuccess(true);
            setStatus(result.message || "Your message has been sent successfully.");
            setMessage(""); setSubject("");
        } catch (error) {
            setStatus(error instanceof Error ? error.message : "Unable to send your message. Please try again.");
        } finally {
            sending.current = false;
            setBusy(false);
        }
    };

    return (
        <View style={styles.form}>
            <Text style={styles.label}>Full Name *</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} maxLength={60}
                placeholder="Enter your name" placeholderTextColor="#777" autoComplete="name" editable={!busy} accessibilityLabel="Full name" />
            <Text style={styles.label}>Email *</Text>
            <TextInput style={styles.input} value={email} onChangeText={setEmail} maxLength={100}
                placeholder="Enter your email" placeholderTextColor="#777" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" editable={!busy} accessibilityLabel="Email" />
            <Text style={styles.label}>Subject *</Text>
            <View style={styles.subjects}>
                {SUBJECTS.map(option => (
                    <Pressable key={option} disabled={busy} onPress={() => setSubject(option)}
                        accessibilityRole="radio" accessibilityState={{ checked: subject === option }}
                        style={[styles.chip, subject === option && styles.chipSelected]}>
                        <Text style={[styles.chipText, subject === option && styles.chipTextSelected]}>{option}</Text>
                    </Pressable>
                ))}
            </View>
            <Text style={styles.label}>Message *</Text>
            <TextInput style={[styles.input, styles.message]} value={message} onChangeText={setMessage} maxLength={1000}
                placeholder="Tell us how we can help..." placeholderTextColor="#777" multiline textAlignVertical="top" editable={!busy} accessibilityLabel="Message" />
            <Text style={styles.counter}>{message.length} / 1000</Text>
            <Pressable accessibilityRole="button" accessibilityState={{ disabled: busy, busy }} disabled={busy} onPress={submit}
                style={[styles.button, busy && { opacity: 0.65 }]}>
                {busy ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>Send Message</Text>}
            </Pressable>
            {!!status && <Text accessibilityLiveRegion="polite" style={[styles.status, success ? styles.success : styles.error]}>{status}</Text>}
        </View>
    );
}
