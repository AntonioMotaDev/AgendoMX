import { redirect } from "next/navigation";

// The photos are edited from the business card at the top of Perfil now. Old links and bookmarks land there.
export default function ImagesPage() {
  redirect("/app/perfil");
}
