import { homeMarkup } from "@/content/home-markup";
import { ClientScript } from "@/components/client-script";
import { Bitcat3DController } from "@/components/bitcat-3d-controller";

export default function HomePage() {
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: homeMarkup }} />
      <ClientScript src="/scripts/home.js" />
      <ClientScript src="/scripts/community.js" />
      <Bitcat3DController />
    </>
  );
}
