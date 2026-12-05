import { useCallback, useEffect, useRef, useState } from "react";
import type { ComponentRef } from "react";
import { Alert, Image as NativeImage, Linking, ScrollView, Text, View, Pressable, KeyboardAvoidingView, Platform, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import BBOIcon from "@/components/BBOIcon";
import type { BBOIconName } from "@/components/BBOIcon";
import NativeContactForm from "@/components/NativeContactForm";
import { RESOURCE_PAGES, RESOURCE_IMAGES } from "@/constants/resourceContent";
import type { ResourceBlock, ResourceRun } from "@/constants/resourceContent";
import { styles } from "@/styles/nativeResourceStyles";
import { MOBILE_GUIDE, MOBILE_GUIDE_IMAGES, mobileFaq } from "@/constants/mobileGuideContent";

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
    "favorites.html": "/favorites",
    "login.html": "/sign-in",
    "register.html": "/sign-up",
    "forgot-password.html": "/forgot-password",
} as const;

type LinkHandler = (href: string) => void;

interface PageTheme {
    label: string;
    icon: BBOIconName;
    background: string;
    accent: string;
}
const LEARN: PageTheme = { label: "LEARN & DISCOVER", icon: "lightbulb", background: "#DDF5DF", accent: "#315A29" };
const SUPPORT: PageTheme = { label: "HELP & SUPPORT", icon: "support", background: "#FFE1CC", accent: "#984A15" };
const LEGAL: PageTheme = { label: "ABOUT & LEGAL", icon: "shieldCheck", background: "#EEDBF5", accent: "#70369C" };
const PAGE_THEMES: Record<string, PageTheme> = {
    blog: { ...LEARN, icon: "newspaper" }, nutrition: { ...LEARN, icon: "nutrition" },
    faq: { ...SUPPORT, icon: "question" }, "getting-started": { ...SUPPORT, icon: "compass" }, contact: { ...SUPPORT, icon: "contact" },
    about: { ...LEGAL, icon: "people" }, privacy: { ...LEGAL, icon: "shieldLock" }, terms: { ...LEGAL, icon: "document" },
};

function InlineText({ runs = [], onLink }: { runs?: ResourceRun[]; onLink: LinkHandler }) {
    return <>{runs.map((run, i) => (
        <Text key={i} style={[run.bold && styles.bold, run.italic && styles.italic, !!run.href && styles.link]}
            accessibilityRole={run.href ? "link" : undefined}
            onPress={run.href ? () => onLink(run.href!) : undefined}>{run.text}</Text>
    ))}</>;
}

// Measure the card itself rather than using the image's intrinsic dimensions.
// This also adapts to rotation, tablets and the page's maxWidth.
function ResourceImage({ block }: { block: ResourceBlock }) {
    const [measuredWidth, setMeasuredWidth] = useState(0);
    const { width: windowWidth } = useWindowDimensions();
    const availableWidth = measuredWidth || Math.max(1, Math.min(windowWidth, 760) - 48);
    const source = block.asset ? (MOBILE_GUIDE_IMAGES[block.asset] ?? RESOURCE_IMAGES[block.asset]) : undefined;
    if (!source) return <Text style={styles.caption}>{block.alt}</Text>;

    const dimensions = NativeImage.resolveAssetSource(source);
    const originalWidth = dimensions?.width ?? 0;
    const originalHeight = dimensions?.height ?? 0;
    const aspectRatio = originalWidth > 0 && originalHeight > 0
        ? originalWidth / originalHeight : 1.6;

    // Expo Image accepts a bundled asset ID or a URI source object.
    const imageSource = typeof source === "number"
        ? source
        : dimensions?.uri ? { uri: dimensions.uri } : undefined;
    if (!imageSource) return <Text style={styles.caption}>{block.alt}</Text>;
    const isDiagram = block.asset === "example-nutrition-label.jpg" ||
        !!block.asset?.match(/^(login|register|password|reset-password|homefeature|homepagenav|resource|footernav)\.png$/i);
    const maxHeight = block.asset?.startsWith("mobile-guide-") ? 480 : isDiagram ? 360 : 260;
    const imageHeight = Math.min(maxHeight, availableWidth / aspectRatio);
    const imageWidth = Math.min(availableWidth, imageHeight * aspectRatio);

    return (
        <View style={styles.imageCard}>
            <View style={styles.imageFrame} onLayout={({ nativeEvent }) => {
                const width = nativeEvent.layout.width;
                if (width > 0) setMeasuredWidth(width);
            }}>
                {availableWidth > 0 && (
                    <Image source={imageSource} style={[styles.image, { width: imageWidth, height: imageHeight }]}
                        contentFit="contain" contentPosition="center"
                        accessible accessibilityLabel={block.alt || "Resource illustration"} />
                )}
            </View>
        </View>
    );
}

function ContentBlock({ block, onLink, theme, forcedOpen = false }: { block: ResourceBlock; onLink: LinkHandler; theme: PageTheme; forcedOpen?: boolean }) {
    const [expanded, setExpanded] = useState(forcedOpen);
    useEffect(() => { if (forcedOpen) setExpanded(true); }, [forcedOpen]);
    const inline = <InlineText runs={block.runs} onLink={onLink} />;
    // Give standalone in-page links a full-width touch target without changing their destinations.
    const onlyRun = block.runs?.length === 1 ? block.runs[0] : undefined;
    if ((block.kind === "bullet" || block.kind === "paragraph") && onlyRun?.href?.startsWith("#")) {
        const href = onlyRun.href;
        return (
            <Pressable style={({ pressed }) => [styles.anchorRow, pressed && { opacity: 0.7 }]}
                onPress={() => onLink(href)} accessibilityRole="link" accessibilityLabel={onlyRun.text}>
                <View style={[styles.anchorIcon, { backgroundColor: theme.background }]}>
                    <BBOIcon name="document" size={15} color={theme.accent} />
                </View>
                <Text style={styles.anchorText}>{onlyRun.text}</Text>
                <BBOIcon name="chevronRight" size={15} color={theme.accent} />
            </Pressable>
        );
    }
    switch (block.kind) {
        case "heading":
            if (block.level === 1) return (
                <View style={[styles.hero, { backgroundColor: theme.background }]}>
                    <View style={styles.heroTop}>
                        <BBOIcon name={theme.icon} size={26} color={theme.accent} />
                        <Text style={[styles.heroKicker, { color: theme.accent }]}>{theme.label}</Text>
                    </View>
                    <Text accessibilityRole="header" style={styles.title}>{inline}</Text>
                </View>
            );
            if (block.level === 2) return (
                <View style={[styles.headingRow, { borderLeftColor: theme.accent }]}>
                    <Text accessibilityRole="header" style={styles.heading}>{inline}</Text>
                </View>
            );
            return <Text accessibilityRole="header" style={styles.subheading}>{inline}</Text>;
        case "caption": return <Text style={styles.caption}>{inline}</Text>;
        case "bullet": return <View style={styles.bullet}><Text style={styles.bulletPrefix}>{block.prefix}</Text><Text style={[styles.body, styles.bulletText]}>{inline}</Text></View>;
        case "divider": return <View style={styles.divider} />;
        case "contactForm": return <NativeContactForm />;
        case "tableRow": return <View style={styles.tableRow}>{block.cells?.map((cell, index) => <Text key={index} style={[styles.body, index === 0 && styles.bold]}><InlineText runs={cell} onLink={onLink} /></Text>)}</View>;
        case "image": return <ResourceImage block={block} />;
        case "faq": return (
            <View style={styles.faq}>
                <Pressable style={[styles.faqButton, expanded && { backgroundColor: theme.background }]} onPress={() => setExpanded(value => !value)} accessibilityRole="button" accessibilityState={{ expanded }}>
                    <Text style={styles.faqQuestion}>{inline}</Text>
                    <View style={[styles.faqToggle, { backgroundColor: expanded ? "#FFFFFF" : theme.background, transform: [{ rotate: expanded ? "90deg" : "0deg" }] }]}>
                        <BBOIcon name="chevronRight" size={16} color={theme.accent} />
                    </View>
                </Pressable>
                {expanded && <View style={styles.faqAnswer}>{block.children?.map((child, index) => <View key={index} style={styles.block}><ContentBlock block={child} onLink={onLink} theme={theme} /></View>)}</View>}
            </View>
        );
        default: return <Text style={styles.body}>{inline}</Text>;
    }
}

// About Us has its own editorial layout, but reads the same generated content
// as the other resource pages. No duplicate copy or new network requests.
const ABOUT_SECTIONS = [
    { title: "Our Mission", icon: "pantry", background: "#E8F1E3", iconBackground: "#D1E6C7", accent: "#3D622C" },
    { title: "Our Purpose", icon: "location", background: "#FFF5E7", iconBackground: "#FFE3BC", accent: "#984A15" },
    { title: "Our Story", icon: "graduation", background: "#EAF3F8", iconBackground: "#D4E7F2", accent: "#28648A" },
] as const;

type AboutSectionTheme = typeof ABOUT_SECTIONS[number];

function blockText(block: ResourceBlock) {
    return (block.runs ?? []).map(run => run.text).join("").trim();
}

function splitAboutPage(blocks: ResourceBlock[]) {
    const headings = blocks.flatMap((block, index) =>
        block.kind === "heading" && block.level === 2 ? [index] : []);
    // Fall back to the generic renderer if the generated content changes shape.
    if (headings.length !== 4 || blocks.some(block => block.anchors?.length)) return null;
    if (ABOUT_SECTIONS.some((section, index) => blockText(blocks[headings[index]]) !== section.title)) return null;
    if (blockText(blocks[headings[3]]) !== "Healthy People. Stronger Communities.") return null;
    const intro = blocks.slice(0, headings[0]);
    const sections = ABOUT_SECTIONS.map((section, index) => ({
        theme: section,
        heading: blocks[headings[index]],
        blocks: blocks.slice(headings[index] + 1, headings[index + 1]),
    }));
    // The website puts its skyline above the final dark-green statement.
    const story = sections[2].blocks;
    const last = story[story.length - 1];
    const skyline = last?.kind === "image" && last.asset === "orlando.jpg" ? story.pop() : undefined;
    return { intro, sections, skyline, closing: blocks.slice(headings[3]) };
}

type AboutLayout = NonNullable<ReturnType<typeof splitAboutPage>>;

function AboutIcon({ theme }: { theme: AboutSectionTheme }) {
    return (
        <View style={[styles.aboutIcon, { backgroundColor: theme.iconBackground }]}>
            {theme.icon === "graduation" ? (
                <Image source={require("bootstrap-icons/icons/mortarboard.svg")}
                    style={{ width: 25, height: 25 }} tintColor={theme.accent} contentFit="contain" />
            ) : <BBOIcon name={theme.icon} size={25} color={theme.accent} />}
        </View>
    );
}

// Keep adjacent paragraphs together in a white reading card. Images remain
// in their original positions and use the shared responsive image component.
function AboutBody({ blocks, onLink }: { blocks: ResourceBlock[]; onLink: LinkHandler }) {
    const groups: { text: boolean; blocks: ResourceBlock[] }[] = [];
    for (const block of blocks) {
        const text = block.kind === "paragraph";
        const previous = groups[groups.length - 1];
        if (text && previous?.text) previous.blocks.push(block);
        else groups.push({ text, blocks: [block] });
    }
    return <>{groups.map((group, index) => (
        group.text ? (
            <View key={index} style={styles.aboutTextCard}>
                {group.blocks.map((block, i) => <Text key={i} style={styles.aboutBody}>
                    <InlineText runs={block.runs} onLink={onLink} />
                </Text>)}
            </View>
        ) : (
            <View key={index} style={styles.aboutMedia}>
                <ContentBlock block={group.blocks[0]} onLink={onLink} theme={LEGAL} />
            </View>
        )
    ))}</>;
}

function AboutPage({ layout, onLink }: { layout: AboutLayout; onLink: LinkHandler }) {
    const [closingHeading, ...closingBody] = layout.closing;
    return (
        <View style={styles.aboutLayout}>
            <View style={styles.aboutIntro}>
                {layout.intro.map((block, index) => {
                    if (block.kind === "heading") return <Text key={index} accessibilityRole="header" style={styles.aboutTitle}>
                        <InlineText runs={block.runs} onLink={onLink} />
                    </Text>;
                    if (block.kind === "paragraph") return <Text key={index} style={index === 0 ? styles.aboutKicker : styles.aboutSubtitle}>
                        <InlineText runs={block.runs} onLink={onLink} />
                    </Text>;
                    return <View key={index} style={styles.aboutMedia}><ContentBlock block={block} onLink={onLink} theme={LEGAL} /></View>;
                })}
            </View>
            {layout.sections.map(({ theme, heading, blocks }) => {
                const subtitle = blocks[0]?.kind === "paragraph" ? blocks[0] : undefined;
                return (
                    <View key={theme.title} style={[styles.aboutPanel, { backgroundColor: theme.background }]}>
                        <View style={styles.aboutSectionHeader}>
                            <AboutIcon theme={theme} />
                            <Text accessibilityRole="header" style={styles.aboutSectionTitle}>
                                <InlineText runs={heading.runs} onLink={onLink} />
                            </Text>
                            {subtitle && <Text style={styles.aboutSubtitle}><InlineText runs={subtitle.runs} onLink={onLink} /></Text>}
                        </View>
                        <AboutBody blocks={subtitle ? blocks.slice(1) : blocks} onLink={onLink} />
                    </View>
                );
            })}
            <View style={styles.aboutClosing}>
                {layout.skyline && <ResourceImage block={layout.skyline} />}
                <View style={styles.aboutClosingContent}>
                    <View style={[styles.aboutIcon, { backgroundColor: "#41694A" }]}>
                        <BBOIcon name="people" size={26} color="#FFC06D" />
                    </View>
                    <Text accessibilityRole="header" style={styles.aboutClosingTitle}>
                        {closingHeading.runs?.map((run, index) => <Text key={index} style={index === 1 ? styles.aboutClosingHighlight : undefined}>
                            {index === 1 ? "\n" : ""}{run.text.trim()}
                        </Text>)}
                    </Text>
                    {closingBody.map((block, index) => block.kind === "paragraph" ? (
                        <Text key={index} style={styles.aboutClosingBody}><InlineText runs={block.runs} onLink={onLink} /></Text>
                    ) : <ContentBlock key={index} block={block} onLink={onLink} theme={LEGAL} />)}
                </View>
            </View>
        </View>
    );
}

export default function NativeResourcePage() {
    const router = useRouter();
    const params = useLocalSearchParams<{ page?: string; anchor?: string }>();
    const pageKey = typeof params.page === "string" ? params.page : "";
    const originalResource = Object.prototype.hasOwnProperty.call(RESOURCE_PAGES, pageKey) ? RESOURCE_PAGES[pageKey] : undefined;
    const resource = pageKey === "getting-started" ? MOBILE_GUIDE : pageKey === "faq" && originalResource ? mobileFaq(originalResource) : originalResource;
    const theme = Object.prototype.hasOwnProperty.call(PAGE_THEMES, pageKey) ? PAGE_THEMES[pageKey] : LEARN;
    const aboutLayout = pageKey === "about" && resource ? splitAboutPage(resource.blocks) : null;
    const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
    const offsets = useRef<Record<string, number>>({});
    const pendingAnchor = useRef<string | null>(null);
    const [activeAnchor, setActiveAnchor] = useState<string | null>(null);
    const [showBackTop, setShowBackTop] = useState(false);

    const scrollToTop = () => {
        pendingAnchor.current = null;
        setActiveAnchor(null);
        scroll.current?.scrollTo({ y: 0, animated: true });
    };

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
            <Stack.Screen options={{ title: resource?.title || "Resources", headerShown: true, headerStyle: { backgroundColor: "#FAF6F1" }, headerTintColor: "#315A29", headerTitleStyle: { fontWeight: "700" }, headerShadowVisible: false }} />
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
                <ScrollView ref={scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} onContentSizeChange={finishJump}
                    onScroll={({ nativeEvent }) => setShowBackTop(nativeEvent.contentOffset.y > 320)}
                    scrollEventThrottle={64}>
                    {aboutLayout ? <AboutPage layout={aboutLayout} onLink={openLink} /> : resource ? resource.blocks.map((block, index) => (
                        <View key={`${pageKey}-${index}`} style={styles.block} onLayout={event => {
                            const y = event.nativeEvent.layout.y;
                            block.anchors?.forEach(anchor => { offsets.current[anchor] = y; });
                            finishJump();
                        }}>
                            <ContentBlock block={block} onLink={openLink} theme={theme} forcedOpen={!!activeAnchor && !!block.anchors?.includes(activeAnchor)} />
                        </View>
                    )) : <Text style={styles.body}>This resource could not be found.</Text>}
                </ScrollView>
                {resource && showBackTop && (
                    <Pressable style={({ pressed }) => [styles.floatingTop, pressed && { opacity: 0.8 }]}
                        accessibilityRole="button" accessibilityLabel="Back to top" onPress={scrollToTop}>
                        <View style={{ transform: [{ rotate: "-90deg" }] }}>
                            <BBOIcon name="chevronRight" size={24} color="#FFFFFF" />
                        </View>
                    </Pressable>
                )}
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
