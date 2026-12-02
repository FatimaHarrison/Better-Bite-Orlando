// Convert 24-hour time to 12-hour time

function formatTime(time: string): string {

    const [hours, minutes] = time.split(":").map(Number);

    // Handle midnight at the end of the day

if (hours === 24 && minutes === 0) {
    return "12 AM";
}

    const period = hours >= 12 ? "PM" : "AM";

    const formattedHour = hours % 12 || 12;

    const formattedMinutes = minutes === 0
        ? ""
        : `:${String(minutes).padStart(2, "0")}`;

    return `${formattedHour}${formattedMinutes} ${period}`;

}

// Format opening hours returned by the API

export function formatOpeningHours(
    openingHours: string
): string {

    const days: Record<string, string> = {

        Mo: "Mon",
        Tu: "Tue",
        We: "Wed",
        Th: "Thu",
        Fr: "Fri",
        Sa: "Sat",
        Su: "Sun",

    };

    return openingHours

        .replace(
            /\b(Mo|Tu|We|Th|Fr|Sa|Su)\b/g,
            (day) => days[day]
        )

.replace(
    /\b(?:(?:[01]\d|2[0-3]):[0-5]\d|24:00)\b/g,
    (time) => formatTime(time)
)

        .replace(
            /24\/7/g,
            "Open 24 hours"
        )

        .replace(/;/g, "\n")


.replace(
    /(AM|PM)\s*-\s*(?=\d)/g,
    "$1 - "
)

        .trim();



}