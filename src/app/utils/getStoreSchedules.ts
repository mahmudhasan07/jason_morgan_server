export const getStoreSchedules = (dateString: any, storeConfig: any) => {
    const { startDay, endDay, openingHour, closingHour } = storeConfig as { startDay: keyof typeof daysMap, endDay: keyof typeof daysMap, openingHour: string, closingHour: string };
    const date = new Date(dateString);
    const day = date.getDay(); // 0 (Sunday) to 6 (Saturday)

    // Convert day names to numeric values
    const daysMap = {
        "Sunday": 0, "Monday": 1, "Tuesday": 2, "Wednesday": 3,
        "Thursday": 4, "Friday": 5, "Saturday": 6
    };

    const startDayNum = daysMap[startDay];
    const endDayNum = daysMap[endDay];


    let isOpen = false;

    if (startDayNum <= endDayNum) {
        // Example: Monday to Friday (1 to 5)
        isOpen = day >= startDayNum && day <= endDayNum;
    } else {
        // Example: Friday to Wednesday (5 to 3), wraps over the week
        isOpen = day >= startDayNum || day <= endDayNum;
    }

    if (!isOpen) {
        return { isOpen: false, schedules: [] };
    }

    // Function to convert time string to minutes (24-hour format)
    function timeToMinutes(timeStr: any) {
        let [time, period] = timeStr.split(" ");
        let [hours, minutes] = time.split(":").map(Number);

        if (period === "p.m." && hours !== 12) hours += 12;
        if (period === "a.m." && hours === 12) hours = 0;

        return hours * 60 + minutes;
    }

    const openingTime = timeToMinutes(openingHour);
    const closingTime = timeToMinutes(closingHour);
    const interval = 30; // 30-minute intervals
    let schedules = [];

    for (let time = openingTime; time < closingTime; time += interval) {
        let hours = Math.floor(time / 60);
        let minutes = time % 60;
        let period = hours >= 12 ? "p.m." : "a.m.";
        let formattedHours = hours > 12 ? hours - 12 : hours;
        formattedHours = formattedHours === 0 ? 12 : formattedHours; // Handle 12 AM case
        let formattedMinutes = minutes === 0 ? "00" : minutes;

        schedules.push(`${formattedHours}:${formattedMinutes} ${period}`);
    }

    return { isOpen: true, schedules };

}
