import { useCallback, useEffect, useRef, useState } from "react";
import type { ComponentRef } from "react";
import { Alert, Image, Linking, ScrollView, Text, View, Pressable, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import BBOIcon from "@/components/BBOIcon";
import NativeContactForm from "@/components/NativeContactForm";
import { RESOURCE_PAGES, RESOURCE_IMAGES } from "@/constants/resourceContent";
import type { ResourceBlock, ResourceRun } from "@/constants/resourceContent";
import { styles } from "@/styles/nativeResourceStyles";

const PAGE_BY_SOURCE: Record<string, string> = Object.fromEntries(
    Object.entries(RESOURCE_PAGES).map(([key, page]) => [page.source, key])
);
const APP_ROUTES = {
    "index.html": "/",
    "resources.html": "/resources",
    "groceries.html": "/find-groceries",
    "restaurants.html": "/healthy-restaurants",
    "recipes.html": "/recipe",
    "profile.html": "/profile",
    "login.html": "/sign-in",
    "register.html": "/sign-up",
    "forgot-password.html": "/forgot-password",
} as const;

type LinkHandler = (href: string) => void;

function InlineText({ runs = [], onLink }: { runs?: ResourceRun[]; onLink: LinkHandler }) {
    return <>{runs.map((run, i) => (
        <Text key={i} style={[run.bold && styles.bold, run.italic && styles.italic, !!run.href && styles.link]}
            accessibilityRole={run.href ? "link" : undefined}
            onPress={run.href ? () => onLink(run.href!) : undefined}>{run.text}</Text>
    ))}</>;
}

function ContentBlock({ block, onLink, forcedOpen = false }: { block: ResourceBlock; onLink: LinkHandler; forcedOpen?: boolean }) {
    const [expanded, setExpanded] = useState(forcedOpen);
    useEffect(() => { if (forcedOpen) setExpanded(true); }, [forcedOpen]);
    const inline = <InlineText runs={block.runs} onLink={onLink} />;
    switch (block.kind) {
        case "heading":
            return <Text accessibilityRole="header" style={block.level === 1 ? styles.title : block.level === 2 ? styles.heading : styles.subheading}>{inline}</Text>;
        case "caption": return <Text style={styles.caption}>{inline}</Text>;
        case "bullet": return <View style={styles.bullet}><Text style={styles.bulletPrefix}>{block.prefix}</Text><Text style={[styles.body, styles.bulletText]}>{inline}</Text></View>;
        case "divider": return <View style={styles.divider} />;
        case "contactForm": return <NativeContactForm />;
        case "tableRow": return <View style={styles.tableRow}>{block.cells?.map((cell, index) => <Text key={index} style={[styles.body, index === 0 && styles.bold]}><InlineText runs={cell} onLink={onLink} /></Text>)}</View>;
        case "image": {
            const source = block.asset ? RESOURCE_IMAGES[block.asset] : undefined;
            if (!source) return <Text style={styles.caption}>{block.alt}</Text>;
            const dimensions = Image.resolveAssetSource(source);
            const aspectRatio = dimensions?.width && dimensions?.height ? dimensions.width / dimensions.height : 1.6;
            const picture = <Image source={source} style={[styles.image, { aspectRatio }]} resizeMode="contain" accessible accessibilityLabel={block.alt} />;
            return block.href ? <Pressable onPress={() => onLink(block.href!)} accessibilityRole="link" accessibilityLabel={block.alt || "View full-size image"}>{picture}</Pressable> : picture;
        }
        case "faq": return (
            <View style={styles.faq}>
                <Pressable style={styles.faqButton} onPress={() => setExpanded(value => !value)} accessibilityRole="button" accessibilityState={{ expanded }}>
                    <Text style={styles.faqQuestion}>{inline}</Text>
                    <BBOIcon name="chevronRight" size={18} />
                </Pressable>
                {expanded && <View style={styles.faqAnswer}>{block.children?.map((child, index) => <View key={index} style={styles.block}><ContentBlock block={child} onLink={onLink} /></View>)}</View>}
            </View>
        );
        default: return <Text style={styles.body}>{inline}</Text>;
    }
}

export default function NativeResourcePage() {
    const router = useRouter();
    const params = useLocalSearchParams<{ page?: string; anchor?: string }>();
    const pageKey = typeof params.page === "string" ? params.page : "";
    const resource = Object.prototype.hasOwnProperty.call(RESOURCE_PAGES, pageKey) ? RESOURCE_PAGES[pageKey] : undefined;
    const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
    const offsets = useRef<Record<string, number>>({});
    const pendingAnchor = useRef<string | null>(null);
    const [activeAnchor, setActiveAnchor] = useState<string | null>(null);

    const finishJump = useCallback(() => {
        const anchor = pendingAnchor.current;
        if (!anchor) return;
        const y = offsets.current[anchor];
        if (y === undefined) return;
        pendingAnchor.current = null;
        requestAnimationFrame(() => scroll.current?.scrollTo({ y: Math.max(0, y - 12), animated: true }));
    }, []);

    const jumpTo = useCallback((anchor: string) => {
        setActiveAnchor(anchor);
        pendingAnchor.current = anchor;
        finishJump();
    }, [finishJump]);

    useEffect(() => {
        if (typeof params.anchor === "string" && params.anchor) jumpTo(params.anchor);
    }, [params.anchor, jumpTo]);

    const openLink: LinkHandler = (href) => {
        if (href.startsWith("#")) {
            jumpTo(href.slice(1));
            return;
        }
        if (/^(https?:\/\/|mailto:)/i.test(href)) {
            void Linking.openURL(href).catch(() => Alert.alert("Unable to open link", "Please try again later."));
            return;
        }
        const [file, anchor] = href.split("#");
        const source = file.split("/").pop() || "";
        const next = Object.prototype.hasOwnProperty.call(PAGE_BY_SOURCE, source) ? PAGE_BY_SOURCE[source] : undefined;
        if (next) {
            if (next === pageKey && anchor) jumpTo(anchor);
            else router.push({ pathname: "/resource/[page]", params: { page: next, ...(anchor ? { anchor } : {}) } });
            return;
        }
        if (Object.prototype.hasOwnProperty.call(APP_ROUTES, source)) {
            router.navigate(APP_ROUTES[source as keyof typeof APP_ROUTES]);
            return;
        }
        Alert.alert("Link unavailable", "This resource link has not been connected to the mobile application yet.");
    };

    return (
        <SafeAreaView edges={["left", "right", "bottom"]} style={styles.screen}>
            <Stack.Screen options={{ title: resource?.title || "Resources", headerShown: true, headerStyle: { backgroundColor: "#FAF6F1" }, headerTintColor: "#315A29", headerTitleStyle: { fontWeight: "700" } }} />
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
                <ScrollView ref={scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" onContentSizeChange={finishJump}>
                    {pageKey === "getting-started" && <Text style={styles.note}>This is the original website user guide. On mobile, use the bottom navigation tabs and My Account. Website screenshots and instructions may differ from the app.</Text>}
                    {pageKey === "faq" && <Text style={styles.note}>These answers are from the website. Some mobile features may still be under development.</Text>}
                    {resource ? resource.blocks.map((block, index) => (
                        <View key={`${pageKey}-${index}`} style={styles.block} onLayout={event => {
                            const y = event.nativeEvent.layout.y;
                            block.anchors?.forEach(anchor => { offsets.current[anchor] = y; });
                            finishJump();
                        }}>
                            <ContentBlock block={block} onLink={openLink} forcedOpen={!!activeAnchor && !!block.anchors?.includes(activeAnchor)} />
                        </View>
                    )) : <Text style={styles.body}>This resource could not be found.</Text>}
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
