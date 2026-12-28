import { notFound } from "next/navigation";

// Any address with no page of its own, so that the "not found" page keeps the site's header.
export default function Rest() {
  notFound();
}
