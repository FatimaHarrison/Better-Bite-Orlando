import { Pressable, ScrollView, Text, View } from "react-native";
import { useRef, useState } from "react";
import type { ComponentRef } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import BBOIcon from "@/components/BBOIcon";
import BotanicalBackground from "@/components/BotanicalBackground";
import type { BBOIconName } from "@/components/BBOIcon";
import { styles as sharedStyles } from "@/styles/nativeResourceStyles";
import { styles } from "@/styles/resourcesStyles";

type ResourceItem = {
    id: string;
    icon: BBOIconName;
    title: string;
    description: string;
    page: string;
};

interface ResourceSection {
    id: string;
    title: string;
    icon: BBOIconName;
    description: string;
    backgroundColor: string;
    accentColor: string;
    items: ResourceItem[];
}

const resourceSections: ResourceSection[] = [
    {
        id: "learn", title: "Learn & Discover", icon: "lightbulb",
        description: "Build your knowledge with research, guides, and practical tips.",
        backgroundColor: "#DDF5DF", accentColor: "#315A29",
        items: [
            { id: "blog", icon: "newspaper", title: "Blog & Research", description: "Nutrition research, articles, and healthy living tips.", page: "blog" },
            { id: "nutrition", icon: "nutrition", title: "Nutrition Basics", description: "Learn how to read nutrition labels and make informed choices.", page: "nutrition" },
        ],
    },
    {
        id: "support", title: "Help & Support", icon: "support",
        description: "Get answers, learn how to use Better Bite, and reach out for help.",
        backgroundColor: "#FFE1CC", accentColor: "#984A15",
        items: [
            { id: "faq", icon: "question", title: "Frequently Asked Questions", description: "Find answers to common questions.", page: "faq" },
            { id: "getting-started", icon: "compass", title: "Getting Started", description: "Learn how to find food and save favorites.", page: "getting-started" },
            { id: "contact", icon: "contact", title: "Contact Us", description: "Get help, share feedback, or ask a question.", page: "contact" },
        ],
    },
    {
        id: "legal", title: "About & Legal", icon: "shieldCheck",
        description: "Learn more about Better Bite and review important policies.",
        backgroundColor: "#EEDBF5", accentColor: "#70369C",
        items: [
            { id: "about", icon: "people", title: "About Us", description: "Learn about Better Bite Orlando and our mission.", page: "about" },
            { id: "privacy", icon: "shieldLock", title: "Privacy Policy", description: "Understand how we handle your personal information.", page: "privacy" },
            { id: "terms", icon: "document", title: "Terms and Conditions", description: "Review the terms and conditions for using Better Bite.", page: "terms" },
        ],
    },
];

export default function ResourcesScreen() {
    const router = useRouter();
    const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
    const [showBackTop, setShowBackTop] = useState(false);
    const handleOpenResource = (resource: ResourceItem) => {
        router.push({ pathname: "/resource/[page]", params: { page: resource.page } });
    };

    return (
        <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
            <BotanicalBackground variant="subtle" />
            <ScrollView ref={scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}
                onScroll={({ nativeEvent }) => setShowBackTop(nativeEvent.contentOffset.y > 320)} scrollEventThrottle={64}>
                <View style={styles.pageTitleRow}>
                    <BBOIcon name="recipe" size={28} />
                    <Text accessibilityRole="header" style={styles.PageTitle}>Resources</Text>
                </View>
                <Text style={styles.pageDescription}>Explore guides, food assistance information, nutrition tips, and helpful support for a healthier Orlando.</Text>
                {resourceSections.map(section => (
                    <View key={section.id} style={[styles.resourceSection, { backgroundColor: section.backgroundColor }]}>
                        <View style={styles.sectionHeader}>
                            <View style={[styles.sectionIconContainer, { backgroundColor: section.backgroundColor }]}>
                                <BBOIcon name={section.icon} size={24} color={section.accentColor} />
                            </View>
                            <View style={styles.sectionCopy}>
                                <Text accessibilityRole="header" style={styles.sectionTitle}>{section.title}</Text>
                                <Text style={styles.sectionDescription}>{section.description}</Text>
                            </View>
                        </View>
                        <View style={styles.cardList}>
                            {section.items.map(item => {
                                return (
                                    <Pressable key={item.id}
                                        style={({ pressed }) => [styles.resourceCard, pressed && styles.pressed]}
                                        onPress={() => handleOpenResource(item)} accessibilityRole="button" accessibilityLabel={item.title} accessibilityHint={item.description}>
                                        <View style={styles.cardRow}>
                                            <View style={[styles.cardIconContainer, { backgroundColor: section.backgroundColor }]}>
                                                <BBOIcon name={item.icon} size={22} color={section.accentColor} />
                                            </View>
                                            <View style={styles.cardContent}>
                                                <Text style={styles.cardTitle}>{item.title}</Text>
                                                <Text style={styles.cardDescription}>{item.description}</Text>
                                            </View>
                                            <BBOIcon name="chevronRight" size={16} color={section.accentColor} />
                                        </View>
                                    </Pressable>
                                );
                            })}
                        </View>
                    </View>
                ))}
            </ScrollView>
            {showBackTop && (
                <Pressable style={({ pressed }) => [sharedStyles.floatingTop, pressed && { opacity: 0.8 }]}
                    accessibilityRole="button" accessibilityLabel="Back to top"
                    onPress={() => scroll.current?.scrollTo({ y: 0, animated: true })}>
                    <View style={{ transform: [{ rotate: "-90deg" }] }}>
                        <BBOIcon name="chevronRight" size={24} color="#FFFFFF" />
                    </View>
                </Pressable>
            )}
        </SafeAreaView>
    );
}
