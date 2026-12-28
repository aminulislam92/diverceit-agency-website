import { redirect } from "next/navigation";

// Changing the password is part of the profile page now.
export default function Password() {
  redirect("/admin/profile#password-heading");
}
