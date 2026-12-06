import { BookingsHub } from "@/components/bookings/BookingsHub";

export const metadata = { title: "Bookings · Road trip" };

export default function BookingsPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-extrabold text-ink-900">Bookings</h1>
        <p className="max-w-xl text-base text-ink-800">
          What has to be booked and by when. Keep confirmation codes in email or the group chat. This page
          is visible to anyone with the link, so it only says where each one is.
        </p>
      </header>
      <BookingsHub />
    </div>
  );
}
