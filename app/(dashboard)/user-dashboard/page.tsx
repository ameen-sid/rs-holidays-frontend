import { redirect } from "next/navigation";

export default function UserDashboardIndexPage() {
  redirect("/user-dashboard/bookings");
}
