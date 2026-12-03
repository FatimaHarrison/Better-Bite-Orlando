import { Image } from "expo-image";

const icons = {

    cart: require("bootstrap-icons/icons/cart.svg"),

    basket: require("bootstrap-icons/icons/basket.svg"),

    shop: require("bootstrap-icons/icons/shop.svg"),

    pantry: require("bootstrap-icons/icons/heart-pulse.svg"),

    location: require("bootstrap-icons/icons/geo-alt.svg"),

    clock: require("bootstrap-icons/icons/clock.svg"),

    globe: require("bootstrap-icons/icons/globe.svg"),

    heart: require("bootstrap-icons/icons/heart.svg"),

    heartFill: require("bootstrap-icons/icons/heart-fill.svg"),

    car: require("bootstrap-icons/icons/car-front.svg"),

    bus: require("bootstrap-icons/icons/bus-front.svg"),

    walk: require("bootstrap-icons/icons/person-walking.svg"),

    close: require("bootstrap-icons/icons/x-lg.svg"),

    info: require("bootstrap-icons/icons/info-circle.svg"),

    arrow: require("bootstrap-icons/icons/arrow-up-right.svg"),

    grid: require("bootstrap-icons/icons/grid.svg"),

    flower: require("bootstrap-icons/icons/flower1.svg"),

    people: require("bootstrap-icons/icons/people.svg"),

    // Account management

    profile: require("bootstrap-icons/icons/person-circle.svg"),

    preferences: require("bootstrap-icons/icons/sliders.svg"),

    security: require("bootstrap-icons/icons/shield-lock.svg"),

    logout: require("bootstrap-icons/icons/box-arrow-right.svg"),

    email: require("bootstrap-icons/icons/envelope.svg"),

    calendar: require("bootstrap-icons/icons/calendar-event.svg"),

    vegetarian: require("bootstrap-icons/icons/tree.svg"),

    organic: require("bootstrap-icons/icons/stars.svg"),

    lowCarb: require("bootstrap-icons/icons/graph-down-arrow.svg"),

    highProtein: require("bootstrap-icons/icons/lightning-charge.svg"),


    // Resources

    lightbulb: require("bootstrap-icons/icons/lightbulb.svg"),

    newspaper: require("bootstrap-icons/icons/newspaper.svg"),

    nutrition: require("bootstrap-icons/icons/journal-medical.svg"),

    support: require("bootstrap-icons/icons/life-preserver.svg"),

    question: require("bootstrap-icons/icons/question-circle.svg"),

    compass: require("bootstrap-icons/icons/compass.svg"),

    contact: require("bootstrap-icons/icons/chat-dots.svg"),

    shieldCheck: require("bootstrap-icons/icons/shield-check.svg"),

    shieldLock: require("bootstrap-icons/icons/shield-lock.svg"),

    document: require("bootstrap-icons/icons/file-earmark-text.svg"),

    chevronRight: require("bootstrap-icons/icons/chevron-right.svg"),

    recipe: require("bootstrap-icons/icons/book.svg"),

    // Restaurant discovery

    restaurant: require("bootstrap-icons/icons/fork-knife.svg"),

    search: require("bootstrap-icons/icons/search.svg"),

    sort: require("bootstrap-icons/icons/sort-down.svg"),

};

export type BBOIconName = keyof typeof icons;

interface BBOIconProps {

    name: BBOIconName;
    size?: number;
    color?: string;

}

export default function BBOIcon({

    name,
    size = 24,
    color = "#3D622C",

}: BBOIconProps) {

    return (

        <Image

            source={icons[name]}

            style={{
                width: size,
                height: size,
            }}

            tintColor={color}

            contentFit="contain"

        />

    );

}