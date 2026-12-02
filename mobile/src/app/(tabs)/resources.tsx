import {
    View,
    Text,
    Pressable,
    ScrollView,
    Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { useRouter } from "expo-router";

import * as WebBrowser from "expo-web-browser";

import BBOIcon, {
    BBOIconName,
} from "@/components/BBOIcon";

import { RESOURCE_URLS } from "@/constants/websiteConfig";

import { styles } from "@/styles/resourcesStyles";


// Resource definitions

type ResourceItem = {
    id: string;
    icon: BBOIconName;
    title: string;
    description: string;
} & (
    | { url: string }
    | { route: "/find-groceries" }
);


interface ResourceSection {

    id: string;
    title: string;
    icon: BBOIconName;
    description: string;
    backgroundColor: string;
    accentColor: string;
    items: ResourceItem[];

}


// Resource sections

const resourceSections: ResourceSection[] = [

    // Learn & Discover

    {
        id: "learn",
        title: "Learn & Discover",
        icon: "lightbulb",

        description:
            "Build your knowledge with research, guides, and practical tips.",

        backgroundColor: "#DDF5DF",
        accentColor: "#55A868",

        items: [

            {
                id: "blog",
                icon: "newspaper",
                title: "Blog & Research",
                description:
                    "Nutrition research, articles, and healthy living tips.",
                url: RESOURCE_URLS.blog,
            },

            {
                id: "nutrition",
                icon: "nutrition",
                title: "Nutrition Basics",
                description:
                    "Learn how to read nutrition labels and make informed choices.",
                url: RESOURCE_URLS.nutrition,
            },

            {
                id: "assistance",
                icon: "cart",
                title: "Food Assistance",
                description:
                    "Discover food pantries and nearby food resources.",
                route: "/find-groceries",
            },

        ],
    },


    // Help & Support

    {
        id: "support",
        title: "Help & Support",
        icon: "support",

        description:
            "Get answers, learn how to use Better Bite, and reach out for help.",

        backgroundColor: "#FFE1CC",
        accentColor: "#FF8A30",

        items: [

            {
                id: "faq",
                icon: "question",
                title: "Frequently Asked Questions",
                description:
                    "Find answers to common questions.",
                url: RESOURCE_URLS.faq,
            },

            {
                id: "getting-started",
                icon: "compass",
                title: "Getting Started",
                description:
                    "Learn how to find food and save favorites.",
                url: RESOURCE_URLS.gettingStarted,
            },

            {
                id: "contact",
                icon: "contact",
                title: "Contact Us",
                description:
                    "Get help, share feedback, or ask a question.",
                url: RESOURCE_URLS.contact,
            },

        ],
    },


    // About & Legal

    {
        id: "legal",
        title: "About & Legal",
        icon: "shieldCheck",

        description:
            "Learn more about Better Bite and review important policies.",

        backgroundColor: "#EEDBF5",
        accentColor: "#A538CF",

        items: [

            {
                id: "about",
                icon: "people",
                title: "About Us",
                description:
                    "Learn about Better Bite Orlando and our mission.",
                url: RESOURCE_URLS.about,
            },

            {
                id: "privacy",
                icon: "shieldLock",
                title: "Privacy Policy",
                description:
                    "Understand how we handle your personal information.",
                url: RESOURCE_URLS.privacy,
            },

            {
                id: "terms",
                icon: "document",
                title: "Terms and Conditions",
                description:
                    "Review the terms and conditions for using Better Bite.",
                url: RESOURCE_URLS.terms,
            },

        ],
    },

];


export default function ResourcesScreen() {

    const router = useRouter();


    // Open a resource

    const handleOpenResource = async (
        resource: ResourceItem
    ) => {

        // Internal mobile navigation

        if ("route" in resource) {

            router.push(resource.route);
            return;

        }


        // Open website in the in-app browser

        try {

            await WebBrowser.openBrowserAsync(
                resource.url
            );

        } catch {

            Alert.alert(
                "Unable to open resource",
                "Please try again later."
            );

        }

    };


    return (

        <SafeAreaView
            style={styles.container}
            edges={["top", "left", "right"]}
        >

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >

                {/* Page header */}

                <View style={styles.pageTitleRow}>

                    <BBOIcon
                        name="recipe"
                        size={30}
                    />

                    <Text style={styles.PageTitle}>
                        Resources
                    </Text>

                </View>

                <Text style={styles.pageDescription}>

                    Explore guides, food assistance
                    information, nutrition tips, and
                    helpful support for a healthier Orlando.

                </Text>


                {/* Resource sections */}

                {resourceSections.map((section) => (

                    <View
                        key={section.id}
                        style={styles.resourceSection}
                    >

                        {/* Section heading */}

                        <View style={styles.sectionHeader}>

                            <View style={[
                                styles.sectionIconContainer,
                                {
                                    backgroundColor:
                                        section.backgroundColor,
                                },
                            ]}>

                                <BBOIcon
                                    name={section.icon}
                                    size={26}
                                />

                            </View>

                            <Text style={styles.sectionTitle}>
                                {section.title}
                            </Text>

                        </View>

                        <Text style={styles.sectionDescription}>
                            {section.description}
                        </Text>


                        {/* Resource cards */}

                        {section.items.map((item) => (

                            <Pressable

                                key={item.id}

                                style={({ pressed }) => [
                                    styles.resourceCard,

                                    {
                                        backgroundColor:
                                            section.backgroundColor,

                                        borderLeftColor:
                                            section.accentColor,
                                    },

                                    pressed && {
                                        opacity: 0.8,
                                    },
                                ]}

                                onPress={() =>
                                    handleOpenResource(item)
                                }

                                accessibilityRole={
                                    "route" in item
                                        ? "button"
                                        : "link"
                                }

                                accessibilityLabel={item.title}

                            >

                                {/* Resource icon */}

                                <View style={styles.cardIconContainer}>

                                    <BBOIcon
                                        name={item.icon}
                                        size={26}
                                    />

                                </View>


                                {/* Resource information */}

                                <View style={styles.cardContent}>

                                    <Text style={styles.cardTitle}>
                                        {item.title}
                                    </Text>

                                    <Text style={styles.cardDescription}>
                                        {item.description}
                                    </Text>

                                </View>


                                {/* Navigation icon */}

                                <BBOIcon
                                    name="chevronRight"
                                    size={18}
                                />

                            </Pressable>

                        ))}

                    </View>

                ))}

            </ScrollView>

        </SafeAreaView>

    );

}