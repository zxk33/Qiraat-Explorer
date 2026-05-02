import { redirect } from "next/navigation";

/** Entry point from header — lands on Al-Fātiḥah in translation view with Compare on. */
export default function ComparePage() {
  redirect("/read/1?view=translation&compare=1");
}
